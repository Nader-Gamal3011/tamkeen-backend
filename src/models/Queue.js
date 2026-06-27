import mongoose from 'mongoose';

const queueSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    entries: [
      {
        patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
        appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
        queueNumber: { type: Number },
        status: {
          type: String,
          enum: ['waiting', 'withDoctor', 'completed', 'skipped'],
          default: 'waiting',
        },
      },
    ],
  },
  { timestamps: true }
);

queueSchema.index({ date: 1, doctorId: 1 }, { unique: true });

const Queue = mongoose.model('Queue', queueSchema);
export default Queue;
