import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    doctorId: { type: String, unique: true },
    specialty: { type: String, trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    experience: { type: Number, default: 0 },
    about: { type: String, trim: true },
    roomNumber: { type: String, trim: true },
    workType: { type: String, enum: ['fullTime', 'partTime'], default: 'fullTime' },
    salary: { type: Number },
    employmentStartDate: { type: Date },
    emergencyContact: {
      name: { type: String },
      phone: { type: String },
    },
    medicalLicenseNumber: { type: String, trim: true },
    licenseExpiryDate: { type: Date },
    certificationFiles: [{ type: String }],
    schedule: [
      {
        day: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
        startTime: { type: String },
        endTime: { type: String },
      },
    ],
    maxAppointmentsPerDay: {
      min: { type: Number, default: 1 },
      max: { type: Number, default: 20 },
    },
    status: { type: String, enum: ['available', 'unavailable'], default: 'available' },
    totalAppointments: { type: Number, default: 0 },
    totalPatients: { type: Number, default: 0 },
    performanceScore: { type: Number, default: 0 },
    patientSatisfaction: { type: Number, default: 0 },
    appointmentEfficiency: { type: Number, default: 0 },
    treatmentOutcomes: { type: Number, default: 0 },
    staffPerformance: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Doctor = mongoose.model('Doctor', doctorSchema);
export default Doctor;
