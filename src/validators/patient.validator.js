import Joi from 'joi';

export const updatePatientProfileSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100),
  phone: Joi.string().allow(''),
  address: Joi.string().allow(''),
  profilePhoto: Joi.string().allow(''),
}).min(1);
