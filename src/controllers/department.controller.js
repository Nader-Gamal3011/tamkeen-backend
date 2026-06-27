import Department from '../models/Department.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';

export const getDepartments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { search } = req.query;

    const filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };

    const [departments, total] = await Promise.all([
      Department.find(filter)
        .populate({ path: 'headOfDepartment', populate: { path: 'userId', select: 'fullName' } })
        .populate({ path: 'doctors', populate: { path: 'userId', select: 'fullName profilePhoto' } })
        .skip(skip).limit(limit).sort({ name: 1 }),
      Department.countDocuments(filter),
    ]);

    sendSuccess(res, departments, 'Departments retrieved.', 200, { total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
};

export const getDepartmentById = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate({ path: 'headOfDepartment', populate: { path: 'userId', select: 'fullName' } })
      .populate({ path: 'doctors', populate: { path: 'userId', select: 'fullName profilePhoto specialty' } });
    if (!department) return sendError(res, 'Department not found.', 404);
    sendSuccess(res, department, 'Department retrieved.');
  } catch (error) { next(error); }
};
