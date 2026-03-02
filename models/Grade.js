import mongoose from 'mongoose'

const GradeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  assignment: { type: mongoose.Schema.Types.ObjectId, required: true },
  score: { type: Number },
  maxScore: { type: Number, default: 10 },
  feedback: String,
  submittedAt: Date,
  gradedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  gradedAt: Date,
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.models.Grade || mongoose.model('Grade', GradeSchema)
