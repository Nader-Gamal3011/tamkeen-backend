import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    floor: { type: String, trim: true },
    headOfDepartment: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    about: { type: String, trim: true },
    treatments: [
      {
        title: { type: String },
        description: { type: String },
      },
    ],
    photo: { type: String },
    totalStaff: { type: Number, default: 0 },
    doctors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' }],
    nurses: { type: Number, default: 0 },
    specialists: { type: Number, default: 0 },
    supportStaff: { type: Number, default: 0 },
    performance: {
      score: { type: Number, default: 0 },
      patientSatisfaction: { type: Number, default: 0 },
      appointmentEfficiency: { type: Number, default: 0 },
      treatmentOutcomes: { type: Number, default: 0 },
      staffPerformance: { type: Number, default: 0 },
    },
    appointmentTrends: [
      {
        day: { type: String },
        count: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

const Department = mongoose.model('Department', departmentSchema);
export default Department;
