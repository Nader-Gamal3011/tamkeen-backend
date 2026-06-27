import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    patientId: { type: String, unique: true },
    age: { type: Number },
    bloodType: { type: String, trim: true },
    occupation: { type: String, trim: true },
    insuranceProvider: { type: String, trim: true },
    insuranceClass: { type: String, trim: true },
    emergencyContact: {
      name: { type: String },
      phone: { type: String },
      relation: { type: String },
    },
    patientType: { type: String, enum: ['inpatient', 'outpatient'], default: 'outpatient' },
    admissionDate: { type: Date },
    roomLocation: { type: String, trim: true },
    currentStatus: {
      type: String,
      enum: ['admitted', 'inTreatment', 'discharged'],
      default: 'discharged',
    },
    medicalInfo: {
      conditions: [{ name: { type: String }, detail: { type: String } }],
      allergies: [{ type: String }],
    },
    vitals: {
      bloodSugar: { type: Number },
      bodyWeight: { type: Number },
      temperature: { type: Number },
      bloodPressure: [
        {
          date: { type: Date },
          heartRate: { type: Number },
          bp: { type: String },
        },
      ],
    },
    medications: [
      {
        name: { type: String },
        form: { type: String },
        dosage: { type: String },
        frequency: { type: String },
        startDate: { type: Date },
        endDate: { type: Date },
        status: { type: String, enum: ['active', 'completed', 'discontinued'], default: 'active' },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    healthReports: [
      {
        title: { type: String },
        fileUrl: { type: String },
        size: { type: String },
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    patientNotes: [
      {
        doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
        doctorName: { type: String },
        note: { type: String },
        createdAt: { type: Date, default: Date.now },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        updatedAt: { type: Date },
      },
    ],
    activityLog: [
      {
        action: { type: String },
        performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const Patient = mongoose.model('Patient', patientSchema);
export default Patient;
