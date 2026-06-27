import Joi from 'joi';

export const createDoctorSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().allow(''),
  gender: Joi.string().valid('male', 'female', 'other'),
  dateOfBirth: Joi.date(),
  address: Joi.string().allow(''),
  specialty: Joi.string().required(),
  department: Joi.string().required(),
  experience: Joi.number().min(0),
  about: Joi.string().allow(''),
  roomNumber: Joi.string().allow(''),
  workType: Joi.string().valid('fullTime', 'partTime'),
  salary: Joi.number().min(0),
  employmentStartDate: Joi.date(),
  emergencyContact: Joi.object({ name: Joi.string(), phone: Joi.string() }),
  medicalLicenseNumber: Joi.string().allow(''),
  licenseExpiryDate: Joi.date(),
  schedule: Joi.array().items(
    Joi.object({
      day: Joi.string().valid('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'),
      startTime: Joi.string(),
      endTime: Joi.string(),
    })
  ),
  maxAppointmentsPerDay: Joi.object({ min: Joi.number(), max: Joi.number() }),
});

export const createReceptionistSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().allow(''),
  gender: Joi.string().valid('male', 'female', 'other'),
  dateOfBirth: Joi.date(),
  address: Joi.string().allow(''),
});

export const updateUserSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100),
  email: Joi.string().email(),
  phone: Joi.string().allow(''),
  gender: Joi.string().valid('male', 'female', 'other'),
  dateOfBirth: Joi.date(),
  address: Joi.string().allow(''),
  status: Joi.string().valid('pending', 'active', 'suspended'),
  role: Joi.string().valid('admin', 'doctor', 'receptionist', 'patient'),
}).min(1);
