import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';

export const getAppointments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, date } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (date) filter.date = new Date(date);

    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: req.user._id });
      if (!doctor) return sendError(res, 'Doctor profile not found.', 404);
      filter.doctorId = doctor._id;
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ userId: req.user._id });
      if (!patient) return sendError(res, 'Patient profile not found.', 404);
      filter.patientId = patient._id;
    }

    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName' } })
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'fullName' } })
        .skip(skip).limit(limit).sort({ date: -1 }),
      Appointment.countDocuments(filter),
    ]);

    sendSuccess(res, appointments, 'Appointments retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName' } })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'fullName' } });
    if (!appointment) return sendError(res, 'Appointment not found.', 404);

    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: req.user._id });
      if (appointment.doctorId._id.toString() !== doctor._id.toString()) {
        return sendError(res, 'Access denied.', 403);
      }
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ userId: req.user._id });
      if (appointment.patientId._id.toString() !== patient._id.toString()) {
        return sendError(res, 'Access denied.', 403);
      }
    }

    sendSuccess(res, appointment, 'Appointment retrieved.');
  } catch (error) { next(error); }
};
