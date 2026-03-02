import mongoose from 'mongoose'

const AttendanceRecordSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['present', 'absent', 'late', 'excused'], default: 'absent' },
  note: String
})

const AttendanceSchema = new mongoose.Schema({
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  date: { type: Date, required: true },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  records: [AttendanceRecordSchema],
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.Attendance || mongoose.model('Attendance', AttendanceSchema)
