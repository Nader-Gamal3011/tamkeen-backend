import Joi from 'joi';

export const createPatientSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().allow(''),
  gender: Joi.string().valid('male', 'female', 'other'),
  dateOfBirth: Joi.date(),
  address: Joi.string().allow(''),
  bloodType: Joi.string().allow(''),
  occupation: Joi.string().allow(''),
  insuranceProvider: Joi.string().allow(''),
  insuranceClass: Joi.string().allow(''),
  emergencyContact: Joi.object({
    name: Joi.string(),
    phone: Joi.string(),
    relation: Joi.string(),
  }),
  patientType: Joi.string().valid('inpatient', 'outpatient'),
});

export const bookAppointmentSchema = Joi.object({
  patientId: Joi.string().required(),
  doctorId: Joi.string().required(),
  appointmentType: Joi.string().valid('consultation', 'followUp', 'surgery', 'telemedicine').required(),
  date: Joi.date().required(),
  startTime: Joi.string().required(),
  endTime: Joi.string().allow(''),
  notes: Joi.string().allow(''),
});

export const updateAppointmentSchema = Joi.object({
  date: Joi.date(),
  startTime: Joi.string(),
  endTime: Joi.string().allow(''),
  appointmentType: Joi.string().valid('consultation', 'followUp', 'surgery', 'telemedicine'),
  notes: Joi.string().allow(''),
}).min(1);

export const createInvoiceSchema = Joi.object({
  patientId: Joi.string().required(),
  appointmentId: Joi.string().allow(''),
  items: Joi.array().items(
    Joi.object({
      description: Joi.string().required(),
      amount: Joi.number().min(0).required(),
    })
  ).min(1).required(),
});

export const updateInvoiceStatusSchema = Joi.object({
  status: Joi.string().valid('paid', 'canceled').required(),
});
