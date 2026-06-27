import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { uploadHealthReport as uploadMiddleware } from '../middlewares/upload.js';
import {
  updateDoctorProfileSchema, updateScheduleSchema,
  addMedicationSchema, updateMedicationSchema,
  addNoteSchema, updateVitalsSchema,
} from '../validators/doctor.validator.js';
import {
  getMyProfile, updateMyProfile, getMySchedule, updateMySchedule,
  getMyStats, getMyActivity,
  getTodayAppointments, getMyAppointments, getAppointmentById,
  getQueue, updateQueueStatus,
  getPatientById, getPatientAppointments,
  addMedication, updateMedication,
  addNote, updateNote, updateVitals, uploadHealthReport,
  listDoctors, getDoctorPublicProfile,
} from '../controllers/doctor.controller.js';

const router = Router();

router.get('/', verifyToken, listDoctors);

router.get('/me', verifyToken, authorize('doctor'), getMyProfile);
router.put('/me', verifyToken, authorize('doctor'), validate(updateDoctorProfileSchema), updateMyProfile);
router.get('/me/schedule', verifyToken, authorize('doctor'), getMySchedule);
router.put('/me/schedule', verifyToken, authorize('doctor'), validate(updateScheduleSchema), updateMySchedule);
router.get('/me/stats', verifyToken, authorize('doctor'), getMyStats);
router.get('/me/activity', verifyToken, authorize('doctor'), getMyActivity);

router.get('/appointments/today', verifyToken, authorize('doctor'), getTodayAppointments);
router.get('/appointments', verifyToken, authorize('doctor'), getMyAppointments);
router.get('/appointments/:id', verifyToken, authorize('doctor'), getAppointmentById);

router.get('/queue', verifyToken, authorize('doctor'), getQueue);
router.patch('/queue/:appointmentId/status', verifyToken, authorize('doctor'), updateQueueStatus);

router.get('/patients/:id', verifyToken, authorize('doctor'), getPatientById);
router.get('/patients/:id/appointments', verifyToken, authorize('doctor'), getPatientAppointments);
router.post('/patients/:id/medications', verifyToken, authorize('doctor'), validate(addMedicationSchema), addMedication);
router.put('/patients/:id/medications/:medId', verifyToken, authorize('doctor'), validate(updateMedicationSchema), updateMedication);
router.post('/patients/:id/notes', verifyToken, authorize('doctor'), validate(addNoteSchema), addNote);
router.put('/patients/:id/notes/:noteId', verifyToken, authorize('doctor'), validate(addNoteSchema), updateNote);
router.put('/patients/:id/vitals', verifyToken, authorize('doctor'), validate(updateVitalsSchema), updateVitals);
router.post('/patients/:id/health-reports', verifyToken, authorize('doctor'), uploadMiddleware, uploadHealthReport);

router.get('/:id', verifyToken, getDoctorPublicProfile);

export default router;
