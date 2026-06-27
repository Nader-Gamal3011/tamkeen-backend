import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  createPatientSchema, bookAppointmentSchema, updateAppointmentSchema,
  createInvoiceSchema, updateInvoiceStatusSchema,
} from '../validators/receptionist.validator.js';
import {
  getStats, getPatients, createPatient, getPatientById,
  getAppointments, bookAppointment, updateAppointment, cancelAppointment,
  getQueueAll, getQueueByDoctor, checkinPatient,
  getInvoices, createInvoice, getInvoiceById, updateInvoiceStatus,
  getTodaySummary,
  receptionistUpdateQueueStatus, getBookingRequests,
  approveBookingRequest,
  rejectBookingRequest,
} from '../controllers/receptionist.controller.js';


const router = Router();
router.use(verifyToken, authorize('receptionist'));

router.get('/stats', getStats);
router.get('/patients', getPatients);
router.post('/patients', validate(createPatientSchema), createPatient);
router.get('/patients/:id', getPatientById);

router.get('/appointments', getAppointments);
router.post('/appointments', validate(bookAppointmentSchema), bookAppointment);
router.put('/appointments/:id', validate(updateAppointmentSchema), updateAppointment);
router.patch('/appointments/:id/cancel', cancelAppointment);

router.get('/queue', getQueueAll);
router.get('/queue/:doctorId', getQueueByDoctor);
router.patch('/queue/:appointmentId/checkin', checkinPatient);
router.patch('/queue/:appointmentId/status', receptionistUpdateQueueStatus);
router.get('/invoices', getInvoices);
router.post('/invoices', validate(createInvoiceSchema), createInvoice);
router.get('/invoices/:id', getInvoiceById);
router.patch('/invoices/:id/status', validate(updateInvoiceStatusSchema), updateInvoiceStatus);

router.get('/booking-requests', getBookingRequests);
router.patch('/booking-requests/:id/approve', approveBookingRequest);
router.patch('/booking-requests/:id/reject', rejectBookingRequest);

router.get('/today', getTodaySummary);

export default router;
