import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['admin', 'doctor', 'receptionist'], required: true },
  action: { type: String, required: true },
  targetModel: { type: String, enum: ['Patient', 'Doctor', 'Appointment', 'Invoice', 'User', 'Department'] },
  targetId: { type: mongoose.Schema.Types.ObjectId },
  changes: { type: mongoose.Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now },
});

activityLogSchema.index({ performedBy: 1 });
activityLogSchema.index({ timestamp: -1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
