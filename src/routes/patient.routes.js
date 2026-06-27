import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { updatePatientProfileSchema } from '../validators/patient.validator.js';
import {
  getMyProfile, updateMyProfile, getMyVitals, getMyMedications,
  getMyMedicalInfo, getMyNotes, getMyHealthReports,
  getMyAppointments, getMyAppointmentById,requestBooking, 
} from '../controllers/patient.controller.js';


const router = Router();
router.use(verifyToken, authorize('patient'));

router.get('/me', getMyProfile);
router.put('/me', validate(updatePatientProfileSchema), updateMyProfile);
router.get('/me/vitals', getMyVitals);
router.get('/me/medications', getMyMedications);
router.get('/me/medical-info', getMyMedicalInfo);
router.get('/me/notes', getMyNotes);
router.get('/me/health-reports', getMyHealthReports);
router.get('/me/appointments', getMyAppointments);
router.get('/me/appointments/:id', getMyAppointmentById);
router.post('/me/appointments', requestBooking);
router.get('/me/appointments', getMyAppointments);
export default router;
