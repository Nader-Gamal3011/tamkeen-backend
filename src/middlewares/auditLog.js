import ActivityLog from '../models/ActivityLog.js';
import Patient from '../models/Patient.js';

export const logActivity = async ({ performedBy, role, action, targetModel, targetId, changes }) => {
  try {
    await ActivityLog.create({ performedBy, role, action, targetModel, targetId, changes });

    if (targetModel === 'Patient') {
      await Patient.findByIdAndUpdate(targetId, {
        $push: {
          activityLog: {
            action,
            performedBy,
            role,
            timestamp: new Date(),
          },
        },
      });
    }
  } catch (error) {
    console.error('Audit log error:', error.message);
  }
};
