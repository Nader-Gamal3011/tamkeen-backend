import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { getAppointments, getAppointmentById } from '../controllers/appointment.controller.js';

const router = Router();
router.use(verifyToken);

router.get('/', getAppointments);
router.get('/:id', getAppointmentById);

export default router;
