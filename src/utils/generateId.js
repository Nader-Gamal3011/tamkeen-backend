import Counter from '../models/Counter.js';

const generateId = async (prefix, padLength = 4) => {
  const counter = await Counter.findByIdAndUpdate(
    prefix,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${prefix}-${String(counter.seq).padStart(padLength, '0')}`;
};

export const generateDoctorId = () => generateId('DR');
export const generatePatientId = () => generateId('PT', 4);
export const generateAppointmentId = () => generateId('APT', 4);
export const generateInvoiceId = () => generateId('INV', 4);
