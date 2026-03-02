import mongoose from 'mongoose'

const ScheduleSchema = new mongoose.Schema({
  dayOfWeek: { type: Number, min: 0, max: 6 }, // 0=Sun, 1=Mon...
  startTime: String,
  endTime: String,
  room: String
})

const AssignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  dueDate: Date,
  maxScore: { type: Number, default: 10 },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
})

const ClassSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  lecturer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  schedule: [ScheduleSchema],
  startDate: Date,
  endDate: Date,
  maxStudents: { type: Number, default: 30 },
  status: { type: String, enum: ['upcoming', 'active', 'completed'], default: 'upcoming' },
  assignments: [AssignmentSchema],
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

export default mongoose.models.Class || mongoose.model('Class', ClassSchema)
