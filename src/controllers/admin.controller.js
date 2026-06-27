import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import Department from '../models/Department.js';
import Invoice from '../models/Invoice.js';
import ActivityLog from '../models/ActivityLog.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { generateDoctorId } from '../utils/generateId.js';
import { logActivity } from '../middlewares/auditLog.js';

export const getPendingAccounts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [accounts, total] = await Promise.all([
      User.find({ isApprovedByAdmin: false, status: 'pending' }).skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments({ isApprovedByAdmin: false, status: 'pending' }),
    ]);

    sendSuccess(res, accounts, 'Pending accounts retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

export const approveAccount = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return sendError(res, 'User not found.', 404);
    if (user.isApprovedByAdmin) return sendError(res, 'Account already approved.', 400);

    user.status = 'active';
    user.isApprovedByAdmin = true;
    await user.save({ validateModifiedOnly: true });

    await logActivity({ performedBy: req.user._id, role: 'admin', action: `Admin approved account: ${user.email}`, targetModel: 'User', targetId: user._id });

    sendSuccess(res, user, 'Account approved.');
  } catch (error) { next(error); }
};

export const rejectAccount = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return sendError(res, 'User not found.', 404);

    if (user.role === 'patient') await Patient.findOneAndDelete({ userId: user._id });
    await User.findByIdAndDelete(user._id);

    await logActivity({ performedBy: req.user._id, role: 'admin', action: `Admin rejected account: ${user.email}`, targetModel: 'User', targetId: user._id });

    sendSuccess(res, null, 'Account rejected and deleted.');
  } catch (error) { next(error); }
};


export const createDoctor = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, gender, dateOfBirth, address, specialty, department, experience, about, roomNumber, workType, salary, employmentStartDate, emergencyContact, medicalLicenseNumber, licenseExpiryDate, schedule, maxAppointmentsPerDay } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return sendError(res, 'Email already registered.', 409);

    const user = await User.create({ fullName, email, password, phone, gender, dateOfBirth, address, role: 'doctor', status: 'active', isApprovedByAdmin: true });
    const doctorId = await generateDoctorId();
    const doctor = await Doctor.create({ userId: user._id, doctorId, specialty, department, experience, about, roomNumber, workType, salary, employmentStartDate, emergencyContact, medicalLicenseNumber, licenseExpiryDate, schedule, maxAppointmentsPerDay });

    if (department) {
      await Department.findByIdAndUpdate(department, { $addToSet: { doctors: doctor._id } });
    }

    await logActivity({ performedBy: req.user._id, role: 'admin', action: `Admin created doctor account: ${email}`, targetModel: 'Doctor', targetId: doctor._id });

    sendSuccess(res, { user, doctor }, 'Doctor account created.', 201);
  } catch (error) { next(error); }
};

export const createReceptionist = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, gender, dateOfBirth, address } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return sendError(res, 'Email already registered.', 409);

    const user = await User.create({ fullName, email, password, phone, gender, dateOfBirth, address, role: 'receptionist', status: 'active', isApprovedByAdmin: true });

    await logActivity({ performedBy: req.user._id, role: 'admin', action: `Admin created receptionist account: ${email}`, targetModel: 'User', targetId: user._id });

    sendSuccess(res, user, 'Receptionist account created.', 201);
  } catch (error) { next(error); }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { role, status, search } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) filter.fullName = { $regex: search, $options: 'i' };

    const [users, total] = await Promise.all([
      User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      User.countDocuments(filter),
    ]);

    sendSuccess(res, users, 'Users retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};


export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!user) return sendError(res, 'User not found.', 404);

    await logActivity({ performedBy: req.user._id, role: 'admin', action: `Admin updated user: ${user.email}`, targetModel: 'User', targetId: user._id, changes: req.body });

    sendSuccess(res, user, 'User updated.');
  } catch (error) { next(error); }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return sendError(res, 'User not found.', 404);

    user.status = 'suspended';
    await user.save({ validateModifiedOnly: true });

    await logActivity({ performedBy: req.user._id, role: 'admin', action: `Admin suspended account: ${user.email}`, targetModel: 'User', targetId: user._id });

    sendSuccess(res, null, 'Account suspended.');
  } catch (error) { next(error); }
};

export const getStatsOverview = async (req, res, next) => {
  try {
    const [totalPatients, totalDoctors, totalAppointments, totalRevenue] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments(),
      Appointment.countDocuments(),
      Invoice.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    ]);

    sendSuccess(res, {
      totalPatients, totalDoctors, totalAppointments,
      totalRevenue: totalRevenue[0]?.total || 0,
    }, 'Overview stats retrieved.');
  } catch (error) { next(error); }
};

export const getPatientsByAge = async (req, res, next) => {
  try {
    const patients = await Patient.find().populate('userId', 'dateOfBirth');
    const now = new Date();
    const groups = { children: 0, teens: 0, adults: 0 };

    patients.forEach((p) => {
      const dob = p.userId?.dateOfBirth;
      if (!dob) return;
      const age = Math.floor((now - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000));
      if (age <= 12) groups.children++;
      else if (age <= 17) groups.teens++;
      else groups.adults++;
    });

    sendSuccess(res, groups, 'Patients by age retrieved.');
  } catch (error) { next(error); }
};


export const getPatientsByDept = async (req, res, next) => {
  try {
    const departments = await Department.find().lean();
    const result = await Promise.all(
      departments.map(async (dept) => {
        const doctorIds = dept.doctors || [];
        const count = await Appointment.countDocuments({ doctorId: { $in: doctorIds } });
        return { department: dept.name, patientCount: count };
      })
    );
    const total = result.reduce((sum, r) => sum + r.patientCount, 0);
    const data = result.map((r) => ({ ...r, percentage: total ? ((r.patientCount / total) * 100).toFixed(1) : 0 }));

    sendSuccess(res, data, 'Patients by department retrieved.');
  } catch (error) { next(error); }
};

export const getRevenueStats = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const revenue = await Invoice.aggregate([
      { $match: { status: 'paid', createdAt: { $gte: new Date(`${year}-01-01`), $lt: new Date(`${year + 1}-01-01`) } } },
      { $group: { _id: { $month: '$createdAt' }, income: { $sum: '$totalAmount' } } },
      { $sort: { _id: 1 } },
    ]);

    const months = Array.from({ length: 12 }, (_, i) => {
      const found = revenue.find((r) => r._id === i + 1);
      return { month: i + 1, income: found?.income || 0 };
    });

    sendSuccess(res, months, 'Revenue stats retrieved.');
  } catch (error) { next(error); }
};

export const getAppointmentStats = async (req, res, next) => {
  try {
    const [byType, byDay] = await Promise.all([
      Appointment.aggregate([{ $group: { _id: '$appointmentType', count: { $sum: 1 } } }]),
      Appointment.aggregate([
        { $group: { _id: { $dayOfWeek: '$date' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    sendSuccess(res, { byType, byDay }, 'Appointment stats retrieved.');
  } catch (error) { next(error); }
};

export const getDoctorsScheduleStats = async (req, res, next) => {
  try {
    const [total, available, unavailable] = await Promise.all([
      Doctor.countDocuments(),
      Doctor.countDocuments({ status: 'available' }),
      Doctor.countDocuments({ status: 'unavailable' }),
    ]);

    sendSuccess(res, { total, available, unavailable }, 'Doctors schedule stats retrieved.');
  } catch (error) { next(error); }
};


export const getDoctorsSchedule = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().populate('userId', 'fullName email profilePhoto').populate('department', 'name');
    const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];

    const data = doctors.map((doc) => {
      const todaySchedule = doc.schedule.find((s) => s.day === today);
      return {
        _id: doc._id,
        doctorId: doc.doctorId,
        fullName: doc.userId?.fullName,
        profilePhoto: doc.userId?.profilePhoto,
        department: doc.department?.name,
        specialty: doc.specialty,
        status: doc.status,
        todaySchedule: todaySchedule || null,
      };
    });

    sendSuccess(res, data, 'Doctors schedule retrieved.');
  } catch (error) { next(error); }
};

export const getReports = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      ActivityLog.find().populate('performedBy', 'fullName role').sort({ timestamp: -1 }).skip(skip).limit(limit),
      ActivityLog.countDocuments(),
    ]);

    sendSuccess(res, logs, 'Reports retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

export const getActivity = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      ActivityLog.find().populate('performedBy', 'fullName role').sort({ timestamp: -1 }).skip(skip).limit(limit),
      ActivityLog.countDocuments(),
    ]);

    sendSuccess(res, logs, 'Activity log retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};


export const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('userId', '-password').populate('medications.addedBy', 'fullName').populate('healthReports.uploadedBy', 'fullName').populate('patientNotes.doctorId');
    if (!patient) return sendError(res, 'Patient not found.', 404);
    sendSuccess(res, patient, 'Patient retrieved.');
  } catch (error) { next(error); }
};

export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('userId', '-password').populate('department', 'name');
    if (!doctor) return sendError(res, 'Doctor not found.', 404);
    sendSuccess(res, doctor, 'Doctor retrieved.');
  } catch (error) { next(error); }
};

export const getReceptionistById = async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'receptionist' });
    if (!user) return sendError(res, 'Receptionist not found.', 404);
    sendSuccess(res, user, 'Receptionist retrieved.');
  } catch (error) { next(error); }
};

export const updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!patient) return sendError(res, 'Patient not found.', 404);

    await logActivity({ performedBy: req.user._id, role: 'admin', action: `Admin updated patient ${patient.patientId}`, targetModel: 'Patient', targetId: patient._id, changes: req.body });

    sendSuccess(res, patient, 'Patient updated.');
  } catch (error) { next(error); }
};

export const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doctor) return sendError(res, 'Doctor not found.', 404);

    await logActivity({ performedBy: req.user._id, role: 'admin', action: `Admin updated doctor ${doctor.doctorId}`, targetModel: 'Doctor', targetId: doctor._id, changes: req.body });

    sendSuccess(res, doctor, 'Doctor updated.');
  } catch (error) { next(error); }
};

export const getAllAppointments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, date, doctorId } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (date) filter.date = new Date(date);
    if (doctorId) filter.doctorId = doctorId;

    const [appointments, total] = await Promise.all([
      Appointment.find(filter).populate('patientId', 'patientId').populate('doctorId', 'doctorId').populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName' } }).populate({ path: 'doctorId', populate: { path: 'userId', select: 'fullName' } }).skip(skip).limit(limit).sort({ date: -1 }),
      Appointment.countDocuments(filter),
    ]);

    sendSuccess(res, appointments, 'Appointments retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};


export const getAllPatients = async (req, res, next) => {
  try {
    const patients = await Patient.find()
      .populate('userId', '-password')
      .sort({ createdAt: -1 });

    sendSuccess(res, patients, 'Patients retrieved.');
  } catch (error) {
    next(error);
  }
};