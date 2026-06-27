import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { createDoctorSchema, createReceptionistSchema, updateUserSchema } from '../validators/admin.validator.js';
import {
  getPendingAccounts, approveAccount, rejectAccount,
  createDoctor, createReceptionist, getAllUsers, updateUser, deleteUser,
  getStatsOverview, getPatientsByAge, getPatientsByDept, getRevenueStats,
  getAppointmentStats, getDoctorsScheduleStats, getDoctorsSchedule,
  getReports, getActivity,
  getPatientById, getDoctorById, getReceptionistById,
  updatePatient, updateDoctor, getAllAppointments,getAllPatients,
} from '../controllers/admin.controller.js';

const router = Router();
router.use(verifyToken, authorize('admin'));

router.get('/pending-accounts', getPendingAccounts);
router.patch('/accounts/:id/approve', approveAccount);
router.patch('/accounts/:id/reject', rejectAccount);

router.post('/doctors', validate(createDoctorSchema), createDoctor);
router.post('/receptionists', validate(createReceptionistSchema), createReceptionist);
router.get('/users', getAllUsers);
router.put('/users/:id', validate(updateUserSchema), updateUser);
router.delete('/users/:id', deleteUser);

router.get('/stats/overview', getStatsOverview);
router.get('/stats/patients-by-age', getPatientsByAge);
router.get('/stats/patients-by-dept', getPatientsByDept);
router.get('/stats/revenue', getRevenueStats);
router.get('/stats/appointments', getAppointmentStats);
router.get('/stats/doctors-schedule', getDoctorsScheduleStats);

router.get('/doctors/schedule', getDoctorsSchedule);
router.get('/reports', getReports);
router.get('/activity', getActivity);
router.get('/patients/:id', getPatientById);
router.get('/doctors/:id', getDoctorById);
router.get('/receptionists/:id', getReceptionistById);
router.put('/patients/:id', updatePatient);
router.put('/doctors/:id', updateDoctor);
router.get('/appointments', getAllAppointments);
router.get('/patients', getAllPatients);

export default router;
