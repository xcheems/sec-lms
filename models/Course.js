import mongoose from 'mongoose'

const ResourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['document', 'video', 'exercise', 'reference'], required: true },
  url: { type: String },
  description: { type: String },
  uploadedAt: { type: Date, default: Date.now }
})

const CourseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  description: { type: String },
  level: { type: String, enum: ['Beginner', 'Elementary', 'Intermediate', 'Upper-Intermediate', 'Advanced'] },
  duration: { type: Number }, // in weeks
  resources: [ResourceSchema],
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
})

export default mongoose.models.Course || mongoose.model('Course', CourseSchema)
