import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import { getDepartments, getDepartmentById } from '../controllers/department.controller.js';

const router = Router();
router.use(verifyToken);

router.get('/', getDepartments);
router.get('/:id', getDepartmentById);

export default router;
