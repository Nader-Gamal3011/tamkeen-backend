import Joi from 'joi';

export const updateDoctorProfileSchema = Joi.object({
  about: Joi.string().allow(''),
  phone: Joi.string().allow(''),
  profilePhoto: Joi.string().allow(''),
});

export const updateScheduleSchema = Joi.object({
  schedule: Joi.array().items(
    Joi.object({
      day: Joi.string().valid('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun').required(),
      startTime: Joi.string().required(),
      endTime: Joi.string().required(),
    })
  ).required(),
});

export const addMedicationSchema = Joi.object({
  name: Joi.string().required(),
  form: Joi.string().allow(''),
  dosage: Joi.string().required(),
  frequency: Joi.string().required(),
  startDate: Joi.date(),
  endDate: Joi.date(),
});

export const updateMedicationSchema = Joi.object({
  status: Joi.string().valid('active', 'completed', 'discontinued').required(),
});

export const addNoteSchema = Joi.object({
  note: Joi.string().required(),
});

export const updateVitalsSchema = Joi.object({
  bloodSugar: Joi.number(),
  bodyWeight: Joi.number(),
  temperature: Joi.number(),
  bloodPressure: Joi.object({
    heartRate: Joi.number(),
    bp: Joi.string(),
  }),
});
