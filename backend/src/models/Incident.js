import mongoose from 'mongoose'

export const INCIDENT_SEVERITIES = ['Low', 'Medium', 'High', 'Critical']
export const INCIDENT_STATUSES = ['Open', 'In Progress', 'Resolved']

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title must be 120 characters or fewer'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description must be 2000 characters or fewer'],
    },
    severity: {
      type: String,
      enum: INCIDENT_SEVERITIES,
      required: [true, 'Severity is required'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: INCIDENT_STATUSES,
      required: [true, 'Status is required'],
      default: 'Open',
    },
  },
  { timestamps: true },
)

export default mongoose.models.Incident ||
  mongoose.model('Incident', incidentSchema)
