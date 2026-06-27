import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import Invoice from '../models/Invoice.js';
import Queue from '../models/Queue.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';
import { generatePatientId, generateAppointmentId, generateInvoiceId } from '../utils/generateId.js';
import { logActivity } from '../middlewares/auditLog.js';

const getTodayRange = () => {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const end = new Date(); end.setHours(23, 59, 59, 999);
  return { start, end };
};

export const getStats = async (req, res, next) => {
  try {
    const { start, end } = getTodayRange();
    const [todayAppts, completed, totalPatients] = await Promise.all([
      Appointment.countDocuments({ date: { $gte: start, $lte: end } }),
      Appointment.countDocuments({ date: { $gte: start, $lte: end }, status: 'completed' }),
      Patient.countDocuments(),
    ]);
    const inQueue = await Appointment.countDocuments({
      date: { $gte: start, $lte: end },
      status: { $in: ['waiting', 'withDoctor'] },
    });

    sendSuccess(res, { todayAppointments: todayAppts, completed, inQueue, totalPatients }, 'Stats retrieved.');
  } catch (error) { next(error); }
};

export const getPatients = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { search, status, bloodType, gender, type } = req.query;

    const filter = {};
    if (status) filter.currentStatus = status.charAt(0).toLowerCase() + status.slice(1); // ✅ يحول أول حرف lowercase
    if (bloodType) filter.bloodType = bloodType;
    if (type) filter.patientType = type;

    // ✅ بناء فلتر الـ User (gender + search) بشكل منفصل
    const userFilter = { role: 'patient' };
    if (gender) userFilter.gender = gender;
    if (search) userFilter.fullName = { $regex: search, $options: 'i' };

    if (gender || search) {
      const matchedUsers = await User.find(userFilter).select('_id');
      filter.userId = { $in: matchedUsers.map((u) => u._id) };
    }

    const [data, total] = await Promise.all([
      Patient.find(filter)
        .populate('userId', '-password')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Patient.countDocuments(filter),
    ]);

    sendSuccess(res, data, 'Patients retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};


export const createPatient = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, gender, dateOfBirth, address, bloodType, occupation, insuranceProvider, insuranceClass, emergencyContact, patientType } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return sendError(res, 'Email already registered.', 409);

    const user = await User.create({ fullName, email, password, phone, gender, dateOfBirth, address, role: 'patient', status: 'active', isApprovedByAdmin: true });
    const patientId = await generatePatientId();
    const patient = await Patient.create({ userId: user._id, patientId, bloodType, occupation, insuranceProvider, insuranceClass, emergencyContact, patientType });

    await logActivity({
      performedBy: req.user._id, role: 'receptionist',
      action: `Receptionist created patient record: ${patientId}`,
      targetModel: 'Patient', targetId: patient._id,
    });

    sendSuccess(res, { user, patient }, 'Patient created.', 201);
  } catch (error) { next(error); }
};

export const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('userId', '-password');
    if (!patient) return sendError(res, 'Patient not found.', 404);
    sendSuccess(res, patient, 'Patient retrieved.');
  } catch (error) { next(error); }
};

export const getAppointments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, date, doctorId } = req.query;

    const filter = {
      status: { $nin: ['pending_approval', 'rejected'] },
    };

    if (status) filter.status = status; // لو حدد status معين بيعمل override
    if (date) filter.date = new Date(date);
    if (doctorId) filter.doctorId = doctorId;

    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName' } })
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'fullName' } })
        .skip(skip).limit(limit).sort({ date: -1, startTime: 1 }),
      Appointment.countDocuments(filter),
    ]);

    sendSuccess(res, appointments, 'Appointments retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

export const receptionistUpdateQueueStatus = async (req, res, next) => {
  try {
    const { start, end } = getTodayRange();

    const queue = await Queue.findOne({
      'entries.appointmentId': req.params.appointmentId,
      date: { $gte: start, $lte: end },
    });
    if (!queue) return sendError(res, 'No queue entry found for today.', 404);

    const entry = queue.entries.find(
      (e) => e.appointmentId.toString() === req.params.appointmentId
    );
    if (!entry) return sendError(res, 'Appointment not found in queue.', 404);

    const transitions = { waiting: 'withDoctor', withDoctor: 'completed' };
    const nextStatus = transitions[entry.status];
    if (!nextStatus) return sendError(res, `Cannot transition from ${entry.status}.`, 400);

    entry.status = nextStatus;
    await queue.save();

    await Appointment.findByIdAndUpdate(entry.appointmentId, {
      status: nextStatus,
      lastModifiedBy: req.user._id,
    });

    await logActivity({
      performedBy: req.user._id, role: 'receptionist',
      action: `Receptionist moved appointment to ${nextStatus}`,
      targetModel: 'Appointment', targetId: entry.appointmentId,
    });

    sendSuccess(res, entry, `Patient moved to ${nextStatus}.`);
  } catch (error) { next(error); }
};
export const bookAppointment = async (req, res, next) => {
  try {
    const { patientId, doctorId, appointmentType, date, startTime, endTime, notes } = req.body;

    const patient = await Patient.findById(patientId);
    if (!patient) return sendError(res, 'Patient not found.', 404);
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return sendError(res, 'Doctor not found.', 404);

    const appointmentId = await generateAppointmentId();
    const appointment = await Appointment.create({
      appointmentId, patientId, doctorId,
      receptionistId: req.user._id,
      appointmentType, date, startTime, endTime, notes,
      status: 'scheduled',
    });

    const appointmentDate = new Date(date);
    appointmentDate.setHours(0, 0, 0, 0);

    let queue = await Queue.findOne({ doctorId, date: appointmentDate });
    if (!queue) {
      queue = await Queue.create({ doctorId, date: appointmentDate, entries: [] });
    }
    const queueNumber = queue.entries.length + 1;
    queue.entries.push({ patientId, appointmentId: appointment._id, queueNumber, status: 'waiting' });
    await queue.save();

    appointment.queueNumber = queueNumber;
    await appointment.save();

    await logActivity({
      performedBy: req.user._id, role: 'receptionist',
      action: `Receptionist booked appointment ${appointmentId} for ${new Date(date).toLocaleDateString()}`,
      targetModel: 'Appointment', targetId: appointment._id,
    });

    sendSuccess(res, appointment, 'Appointment booked.', 201);
  } catch (error) { next(error); }
};

export const updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastModifiedBy: req.user._id },
      { new: true, runValidators: true }
    );
    if (!appointment) return sendError(res, 'Appointment not found.', 404);
    sendSuccess(res, appointment, 'Appointment updated.');
  } catch (error) { next(error); }
};

export const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'canceled', lastModifiedBy: req.user._id },
      { new: true }
    );
    if (!appointment) return sendError(res, 'Appointment not found.', 404);
    sendSuccess(res, appointment, 'Appointment canceled.');
  } catch (error) { next(error); }
};


export const getQueueAll = async (req, res, next) => {
  try {
    const { start, end } = getTodayRange();
    const queues = await Queue.find({ date: { $gte: start, $lte: end } })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'fullName' } })
      .populate({ path: 'entries.patientId', populate: { path: 'userId', select: 'fullName' } })
      .populate('entries.appointmentId');
    sendSuccess(res, queues, 'Queue retrieved.');
  } catch (error) { next(error); }
};

export const getQueueByDoctor = async (req, res, next) => {
  try {
    const { start, end } = getTodayRange();
    const queue = await Queue.findOne({ doctorId: req.params.doctorId, date: { $gte: start, $lte: end } })
      .populate({ path: 'entries.patientId', populate: { path: 'userId', select: 'fullName' } })
      .populate('entries.appointmentId');
    sendSuccess(res, queue?.entries || [], 'Queue retrieved.');
  } catch (error) { next(error); }
};

export const checkinPatient = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.appointmentId);
    if (!appointment) return sendError(res, 'Appointment not found.', 404);
    if (appointment.status !== 'scheduled') return sendError(res, 'Appointment is not in scheduled status.', 400);

    appointment.status = 'waiting';
    appointment.lastModifiedBy = req.user._id;
    await appointment.save();

    const appointmentDate = new Date(appointment.date);
    appointmentDate.setHours(0, 0, 0, 0);
    const endOfDay = new Date(appointmentDate);
    endOfDay.setHours(23, 59, 59, 999);

    const queue = await Queue.findOne({ doctorId: appointment.doctorId, date: { $gte: appointmentDate, $lte: endOfDay } });
    if (queue) {
      const entry = queue.entries.find((e) => e.appointmentId.toString() === appointment._id.toString());
      if (entry) { entry.status = 'waiting'; await queue.save(); }
    }

    await logActivity({
      performedBy: req.user._id, role: 'receptionist',
      action: `Patient checked in by Reception for appointment ${appointment.appointmentId}`,
      targetModel: 'Appointment', targetId: appointment._id,
    });

    sendSuccess(res, appointment, 'Patient checked in.');
  } catch (error) { next(error); }
};


export const getInvoices = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const [invoices, total] = await Promise.all([
      Invoice.find(filter)
        .populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName' } })
        .populate('createdBy', 'fullName')
        .skip(skip).limit(limit).sort({ createdAt: -1 }),
      Invoice.countDocuments(filter),
    ]);

    sendSuccess(res, invoices, 'Invoices retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

export const createInvoice = async (req, res, next) => {
  try {
    const { patientId, appointmentId, items } = req.body;

    const patient = await Patient.findById(patientId);
    if (!patient) return sendError(res, 'Patient not found.', 404);

    const invoiceId = await generateInvoiceId();
    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

    const invoice = await Invoice.create({
      invoiceId, patientId, appointmentId: appointmentId || undefined,
      createdBy: req.user._id, items, totalAmount,
    });

    if (appointmentId) {
      await Appointment.findByIdAndUpdate(appointmentId, { invoiceId: invoice._id });
    }

    await logActivity({
      performedBy: req.user._id, role: 'receptionist',
      action: `Invoice ${invoiceId} created for ${patient.patientId}`,
      targetModel: 'Invoice', targetId: invoice._id,
    });

    sendSuccess(res, invoice, 'Invoice created.', 201);
  } catch (error) { next(error); }
};

export const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName' } })
      .populate('createdBy', 'fullName')
      .populate('appointmentId');
    if (!invoice) return sendError(res, 'Invoice not found.', 404);
    sendSuccess(res, invoice, 'Invoice retrieved.');
  } catch (error) { next(error); }
};

export const updateInvoiceStatus = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!invoice) return sendError(res, 'Invoice not found.', 404);
    sendSuccess(res, invoice, `Invoice marked as ${req.body.status}.`);
  } catch (error) { next(error); }
};

export const getTodaySummary = async (req, res, next) => {
  try {
    const { start, end } = getTodayRange();
    const appointments = await Appointment.find({ date: { $gte: start, $lte: end } })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'fullName' } })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName' } })
      .sort({ startTime: 1 });

    const grouped = {};
    appointments.forEach((appt) => {
      const doctorName = appt.doctorId?.userId?.fullName || 'Unknown';
      if (!grouped[doctorName]) grouped[doctorName] = [];
      grouped[doctorName].push(appt);
    });

    sendSuccess(res, grouped, "Today's summary retrieved.");
  } catch (error) { next(error); }
};



export const getBookingRequests = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [requests, total] = await Promise.all([
      Appointment.find({ status: 'pending_approval' })
        .populate({ path: 'patientId', populate: { path: 'userId', select: 'fullName phone' } })
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'fullName' } })
        .skip(skip).limit(limit).sort({ createdAt: -1 }),
      Appointment.countDocuments({ status: 'pending_approval' }),
    ]);

    sendSuccess(res, requests, 'Booking requests retrieved.', 200, {
      total, page, totalPages: Math.ceil(total / limit),
    });
  } catch (error) { next(error); }
};

// PATCH /api/receptionist/booking-requests/:id/approve — موافقة
export const approveBookingRequest = async (req, res, next) => {
  try {
    const { startTime, endTime } = req.body;

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return sendError(res, 'Appointment not found.', 404);
    if (appointment.status !== 'pending_approval')
      return sendError(res, 'This request is not pending approval.', 400);

    appointment.status = 'scheduled';
    appointment.receptionistId = req.user._id;
    appointment.lastModifiedBy = req.user._id;
    if (startTime) appointment.startTime = startTime;
    if (endTime) appointment.endTime = endTime;
    await appointment.save();

    // أضفه في الـ Queue
    const Queue = (await import('../models/Queue.js')).default;
    const appointmentDate = new Date(appointment.date);
    appointmentDate.setHours(0, 0, 0, 0);

    let queue = await Queue.findOne({ doctorId: appointment.doctorId, date: appointmentDate });
    if (!queue) {
      queue = await Queue.create({ doctorId: appointment.doctorId, date: appointmentDate, entries: [] });
    }
    const queueNumber = queue.entries.length + 1;
    queue.entries.push({
      patientId: appointment.patientId,
      appointmentId: appointment._id,
      queueNumber,
      status: 'waiting',
    });
    await queue.save();

    appointment.queueNumber = queueNumber;
    await appointment.save();

    await logActivity({
      performedBy: req.user._id, role: 'receptionist',
      action: `Receptionist approved booking request ${appointment.appointmentId}`,
      targetModel: 'Appointment', targetId: appointment._id,
    });

    sendSuccess(res, appointment, 'Booking request approved.');
  } catch (error) { next(error); }
};

// PATCH /api/receptionist/booking-requests/:id/reject — رفض
export const rejectBookingRequest = async (req, res, next) => {
  try {
    const { reason } = req.body;

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return sendError(res, 'Appointment not found.', 404);
    if (appointment.status !== 'pending_approval')
      return sendError(res, 'This request is not pending approval.', 400);

    appointment.status = 'rejected';
    appointment.rejectionReason = reason || '';
    appointment.lastModifiedBy = req.user._id;
    await appointment.save();

    await logActivity({
      performedBy: req.user._id, role: 'receptionist',
      action: `Receptionist rejected booking request ${appointment.appointmentId}`,
      targetModel: 'Appointment', targetId: appointment._id,
    });

    sendSuccess(res, appointment, 'Booking request rejected.');
  } catch (error) { next(error); }
};