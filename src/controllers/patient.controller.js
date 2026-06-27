import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { generateAppointmentId } from '../utils/generateId.js';
import { logActivity } from '../middlewares/auditLog.js';

export const getMyProfile = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id }).populate('userId', '-password');
    if (!patient) return sendError(res, 'Patient profile not found.', 404);
    sendSuccess(res, patient, 'Profile retrieved.');
  } catch (error) { next(error); }
};

export const updateMyProfile = async (req, res, next) => {
  try {
    const { fullName, phone, address, profilePhoto } = req.body;
    await User.findByIdAndUpdate(req.user._id, {
      ...(fullName && { fullName }),
      ...(phone !== undefined && { phone }),
      ...(address !== undefined && { address }),
      ...(profilePhoto !== undefined && { profilePhoto }),
    });
    const patient = await Patient.findOne({ userId: req.user._id }).populate('userId', '-password');
    sendSuccess(res, patient, 'Profile updated.');
  } catch (error) { next(error); }
};

export const getMyVitals = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id }).select('vitals');
    if (!patient) return sendError(res, 'Patient profile not found.', 404);
    sendSuccess(res, patient.vitals, 'Vitals retrieved.');
  } catch (error) { next(error); }
};

export const getMyMedications = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id })
      .select('medications').populate('medications.addedBy', 'fullName');
    if (!patient) return sendError(res, 'Patient profile not found.', 404);
    sendSuccess(res, patient.medications, 'Medications retrieved.');
  } catch (error) { next(error); }
};


export const getMyMedicalInfo = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id }).select('medicalInfo');
    if (!patient) return sendError(res, 'Patient profile not found.', 404);
    sendSuccess(res, patient.medicalInfo, 'Medical info retrieved.');
  } catch (error) { next(error); }
};

export const getMyNotes = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id }).select('patientNotes');
    if (!patient) return sendError(res, 'Patient profile not found.', 404);
    sendSuccess(res, patient.patientNotes, 'Notes retrieved.');
  } catch (error) { next(error); }
};

export const getMyHealthReports = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id })
      .select('healthReports').populate('healthReports.uploadedBy', 'fullName');
    if (!patient) return sendError(res, 'Patient profile not found.', 404);
    sendSuccess(res, patient.healthReports, 'Health reports retrieved.');
  } catch (error) { next(error); }
};

export const getMyAppointments = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return sendError(res, 'Patient profile not found.', 404);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [appointments, total] = await Promise.all([
      Appointment.find({ patientId: patient._id })
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'fullName profilePhoto' } })
        .skip(skip).limit(limit).sort({ date: -1 }),
      Appointment.countDocuments({ patientId: patient._id }),
    ]);

    sendSuccess(res, appointments, 'Appointments retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

export const getMyAppointmentById = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return sendError(res, 'Patient profile not found.', 404);

    const appointment = await Appointment.findOne({ _id: req.params.id, patientId: patient._id })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'fullName' } });
    if (!appointment) return sendError(res, 'Appointment not found.', 404);

    sendSuccess(res, appointment, 'Appointment retrieved.');
  } catch (error) { next(error); }
};




export const requestBooking = async (req, res, next) => {
  try {
    const { doctorId, appointmentType, preferredDate, preferredTime, notes } = req.body;

    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return sendError(res, 'Patient profile not found.', 404);

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return sendError(res, 'Doctor not found.', 404);

    const appointmentId = await generateAppointmentId();

    const appointment = await Appointment.create({
      appointmentId,
      patientId: patient._id,
      doctorId,
      appointmentType: appointmentType || 'consultation',
      date: new Date(preferredDate),
      startTime: preferredTime,
      endTime: '',          // الـ receptionist هتحدده وقت الموافقة
      notes,
      status: 'pending_approval',  // ✅ بيستنى موافقة
    });

    await logActivity({
      performedBy: req.user._id, role: 'patient',
      action: `Patient ${patient.patientId} requested appointment with doctor ${doctor.doctorId}`,
      targetModel: 'Appointment', targetId: appointment._id,
    });

    sendSuccess(res, appointment, 'Booking request submitted. Awaiting receptionist approval.', 201);
  } catch (error) { next(error); }
};

