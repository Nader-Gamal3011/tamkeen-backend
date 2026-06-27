import { Router } from 'express';
import {
    register, login, refreshToken, logout, getMe, updateMe, changePassword, forgotPassword,
    verifyOTP,
    resetPassword
} from '../controllers/auth.controller.js';
import { verifyToken } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { registerSchema, loginSchema, updateProfileSchema, changePasswordSchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh-token', refreshToken);
router.post('/logout', verifyToken, logout);
router.get('/me', verifyToken, getMe);
router.put('/me', verifyToken, validate(updateProfileSchema), updateMe);
router.put('/change-password', verifyToken, validate(changePasswordSchema), changePassword);
router.post(
    "/forgot-password",
    forgotPassword
);

router.post(
    "/verify-otp",
    verifyOTP
);

router.put(
    "/reset-password",
    resetPassword
);

export default router;
