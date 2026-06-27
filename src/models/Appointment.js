import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    appointmentId: { type: String, unique: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    receptionistId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    appointmentType: {
      type: String,
      enum: ['consultation', 'followUp', 'surgery', 'telemedicine'],
      default: 'consultation',
    },
    date: { type: Date, required: true },
    startTime: { type: String }, 
    endTime: { type: String },
    notes: { type: String, trim: true },
    status: {
      type: String,
      enum: ['pending_approval', 'scheduled', 'waiting', 'withDoctor', 'completed', 'canceled', 'rejected'], // ✅
      default: 'scheduled',
    },
    rejectionReason: { type: String, trim: true }, 
    queueNumber: { type: Number },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
    lastModifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;