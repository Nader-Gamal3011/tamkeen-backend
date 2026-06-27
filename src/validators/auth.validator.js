import Joi from 'joi';

export const registerSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().allow(''),
  gender: Joi.string().valid('male', 'female', 'other'),
  dateOfBirth: Joi.date(),
  address: Joi.string().allow(''),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const updateProfileSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100),
  phone: Joi.string().allow(''),
  address: Joi.string().allow(''),
  profilePhoto: Joi.string().allow(''),
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});



export const forgotPasswordSchema =
  Joi.object({
    email: Joi.string()
      .email()
      .required(),
  });

export const verifyOtpSchema =
  Joi.object({
    email: Joi.string()
      .email()
      .required(),

    otp: Joi.string()
      .length(6)
      .required(),
  });

export const resetPasswordSchema =
  Joi.object({
    email: Joi.string()
      .email()
      .required(),

    otp: Joi.string()
      .length(6)
      .required(),

    newPassword: Joi.string()
      .min(8)
      .required(),
  });