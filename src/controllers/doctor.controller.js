import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import Queue from '../models/Queue.js';
import ActivityLog from '../models/ActivityLog.js';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { logActivity } from '../middlewares/auditLog.js';

const getTodayRange = () => {
  const now = new Date();

  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );

  const end = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );

  return { start, end };
};

export const getMyProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id }).populate('userId', '-password').populate('department', 'name');
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);
    sendSuccess(res, doctor, 'Profile retrieved.');
  } catch (error) { next(error); }
};

export const updateMyProfile = async (req, res, next) => {
  try {
    const { about, phone, profilePhoto } = req.body;
    if (phone !== undefined || profilePhoto !== undefined) {
      await User.findByIdAndUpdate(req.user._id, { ...(phone !== undefined && { phone }), ...(profilePhoto !== undefined && { profilePhoto }) });
    }
    const doctor = await Doctor.findOneAndUpdate({ userId: req.user._id }, { ...(about !== undefined && { about }) }, { new: true }).populate('userId', '-password');
    sendSuccess(res, doctor, 'Profile updated.');
  } catch (error) { next(error); }
};

export const getMySchedule = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id }).select('schedule');
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);
    sendSuccess(res, doctor.schedule, 'Schedule retrieved.');
  } catch (error) { next(error); }
};

export const updateMySchedule = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOneAndUpdate({ userId: req.user._id }, { schedule: req.body.schedule }, { new: true }).select('schedule');
    sendSuccess(res, doctor.schedule, 'Schedule updated.');
  } catch (error) { next(error); }
};


export const getMyStats = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id }).select('totalAppointments totalPatients performanceScore');
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);
    sendSuccess(res, doctor, 'Stats retrieved.');
  } catch (error) { next(error); }
};

export const getMyActivity = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      ActivityLog.find({ performedBy: req.user._id }).sort({ timestamp: -1 }).skip(skip).limit(limit),
      ActivityLog.countDocuments({ performedBy: req.user._id }),
    ]);

    sendSuccess(res, logs, 'Activity log retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

export const getTodayAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);

    const { start, end } = getTodayRange();
    const appointments = await Appointment.find({ doctorId: doctor._id, date: { $gte: start, $lte: end } })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName profilePhoto' } })
      .sort({ startTime: 1 });

    const counts = { total: appointments.length, completed: 0, withDoctor: 0, waiting: 0, scheduled: 0 };
    appointments.forEach((a) => { if (counts[a.status] !== undefined) counts[a.status]++; });

    sendSuccess(res, { appointments, ...counts }, "Today's appointments retrieved.");
  } catch (error) { next(error); }
};

export const getMyAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, date } = req.query;

    const filter = { doctorId: doctor._id };
    if (status) filter.status = status;
    if (date) filter.date = new Date(date);

    const [appointments, total] = await Promise.all([
      Appointment.find(filter).populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName' } }).skip(skip).limit(limit).sort({ date: -1 }),
      Appointment.countDocuments(filter),
    ]);

    sendSuccess(res, appointments, 'Appointments retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};


export const getAppointmentById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    const appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName' } });
    if (!appointment) return sendError(res, 'Appointment not found.', 404);
    if (appointment.doctorId.toString() !== doctor._id.toString()) return sendError(res, 'Access denied.', 403);
    sendSuccess(res, appointment, 'Appointment retrieved.');
  } catch (error) { next(error); }
};

export const getQueue = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);

    const { start, end } = getTodayRange();
    const queue = await Queue.findOne({ doctorId: doctor._id, date: { $gte: start, $lte: end } })
      .populate({ path: 'entries.patientId', populate: { path: 'userId', select: 'fullName profilePhoto' } })
      .populate('entries.appointmentId');

    sendSuccess(res, queue?.entries || [], 'Queue retrieved.');
  } catch (error) { next(error); }
};

export const updateQueueStatus = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);

    const { start, end } = getTodayRange();
    const queue = await Queue.findOne({ doctorId: doctor._id, date: { $gte: start, $lte: end } });
    if (!queue) return sendError(res, 'No queue found for today.', 404);

    const entry = queue.entries.find((e) => e.appointmentId.toString() === req.params.appointmentId);
    if (!entry) return sendError(res, 'Appointment not found in queue.', 404);

    const transitions = { waiting: 'withDoctor', withDoctor: 'completed' };
    const nextStatus = transitions[entry.status];
    if (!nextStatus) return sendError(res, `Cannot transition from ${entry.status}.`, 400);

    entry.status = nextStatus;
    await queue.save();

    await Appointment.findByIdAndUpdate(entry.appointmentId, { status: nextStatus, lastModifiedBy: req.user._id });

    sendSuccess(res, entry, `Patient moved to ${nextStatus}.`);
  } catch (error) { next(error); }
};


export const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('userId', '-password')
      .populate('medications.addedBy', 'fullName')
      .populate('healthReports.uploadedBy', 'fullName');
    if (!patient) return sendError(res, 'Patient not found.', 404);
    sendSuccess(res, patient, 'Patient retrieved.');
  } catch (error) { next(error); }
};

export const getPatientAppointments = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);

    const appointments = await Appointment.find({ patientId: req.params.id, doctorId: doctor._id })
      .sort({ date: -1 });
    sendSuccess(res, appointments, 'Patient appointments retrieved.');
  } catch (error) { next(error); }
};

export const addMedication = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return sendError(res, 'Patient not found.', 404);

    const medication = { ...req.body, addedBy: req.user._id, status: 'active' };
    patient.medications.push(medication);
    await patient.save();

    await logActivity({
      performedBy: req.user._id, role: 'doctor',
      action: `Dr. ${req.user.fullName} added medication: ${req.body.name} ${req.body.dosage} to ${patient.patientId}`,
      targetModel: 'Patient', targetId: patient._id,
    });

    sendSuccess(res, patient.medications, 'Medication added.', 201);
  } catch (error) { next(error); }
};

export const updateMedication = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return sendError(res, 'Patient not found.', 404);

    const med = patient.medications.id(req.params.medId);
    if (!med) return sendError(res, 'Medication not found.', 404);

    med.status = req.body.status;
    await patient.save();

    await logActivity({
      performedBy: req.user._id, role: 'doctor',
      action: `Dr. ${req.user.fullName} updated medication status to ${req.body.status} for ${patient.patientId}`,
      targetModel: 'Patient', targetId: patient._id,
    });

    sendSuccess(res, med, 'Medication updated.');
  } catch (error) { next(error); }
};

export const addNote = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);

    const patient = await Patient.findById(req.params.id);
    if (!patient) return sendError(res, 'Patient not found.', 404);

    patient.patientNotes.push({
      doctorId: doctor._id,
      doctorName: req.user.fullName,
      note: req.body.note,
    });
    await patient.save();

    await logActivity({
      performedBy: req.user._id, role: 'doctor',
      action: `Dr. ${req.user.fullName} added note to ${patient.patientId}`,
      targetModel: 'Patient', targetId: patient._id,
    });

    sendSuccess(res, patient.patientNotes, 'Note added.', 201);
  } catch (error) { next(error); }
};

export const updateNote = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return sendError(res, 'Doctor profile not found.', 404);

    const patient = await Patient.findById(req.params.id);
    if (!patient) return sendError(res, 'Patient not found.', 404);

    const note = patient.patientNotes.id(req.params.noteId);
    if (!note) return sendError(res, 'Note not found.', 404);
    if (note.doctorId.toString() !== doctor._id.toString()) {
      return sendError(res, 'You can only edit your own notes.', 403);
    }

    note.note = req.body.note;
    note.updatedBy = req.user._id;
    note.updatedAt = new Date();
    await patient.save();

    sendSuccess(res, note, 'Note updated.');
  } catch (error) { next(error); }
};

export const updateVitals = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return sendError(res, 'Patient not found.', 404);

    const { bloodSugar, bodyWeight, temperature, bloodPressure } = req.body;
    if (bloodSugar !== undefined) patient.vitals.bloodSugar = bloodSugar;
    if (bodyWeight !== undefined) patient.vitals.bodyWeight = bodyWeight;
    if (temperature !== undefined) patient.vitals.temperature = temperature;
    if (bloodPressure) {
      patient.vitals.bloodPressure.push({ date: new Date(), ...bloodPressure });
    }
    await patient.save();

    await logActivity({
      performedBy: req.user._id, role: 'doctor',
      action: `Dr. ${req.user.fullName} updated vitals for ${patient.patientId}`,
      targetModel: 'Patient', targetId: patient._id,
    });

    sendSuccess(res, patient.vitals, 'Vitals updated.');
  } catch (error) { next(error); }
};

export const uploadHealthReport = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return sendError(res, 'Patient not found.', 404);

    if (!req.file) return sendError(res, 'No file uploaded.', 400);

    patient.healthReports.push({
      title: req.body.title || req.file.originalname,
      fileUrl: req.file.path,
      size: req.file.size ? `${(req.file.size / 1024).toFixed(1)} KB` : 'N/A',
      uploadedBy: req.user._id,
    });
    await patient.save();

    await logActivity({
      performedBy: req.user._id, role: 'doctor',
      action: `Dr. ${req.user.fullName} uploaded health report for ${patient.patientId}`,
      targetModel: 'Patient', targetId: patient._id,
    });

    sendSuccess(res, patient.healthReports, 'Health report uploaded.', 201);
  } catch (error) { next(error); }
};

export const listDoctors = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { specialty, status, search } = req.query;

    const filter = {};
    if (specialty) filter.specialty = { $regex: specialty, $options: 'i' };
    if (status) filter.status = status;

    if (search) {
      const userIds = await User.find({ fullName: { $regex: search, $options: 'i' }, role: 'doctor' }).select('_id');
      filter.userId = { $in: userIds.map((u) => u._id) };
    }

    const [doctors, total] = await Promise.all([
      Doctor.find(filter).populate('userId', 'fullName email profilePhoto phone').populate('department', 'name').skip(skip).limit(limit),
      Doctor.countDocuments(filter),
    ]);

    sendSuccess(res, doctors, 'Doctors retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

export const getDoctorPublicProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('userId', 'fullName email profilePhoto phone')
      .populate('department', 'name');
    if (!doctor) return sendError(res, 'Doctor not found.', 404);
    sendSuccess(res, doctor, 'Doctor profile retrieved.');
  } catch (error) { next(error); }
};