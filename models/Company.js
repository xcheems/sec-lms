import mongoose from 'mongoose'

const CompanySchema = new mongoose.Schema({
  name: { type: String, required: true, default: 'SEC - Simple English Center' },
  tagline: String,
  address: String,
  phone: String,
  email: String,
  website: String,
  foundedDate: Date,
  logo: String,
  description: String,
  updatedAt: { type: Date, default: Date.now }
})

export default mongoose.models.Company || mongoose.model('Company', CompanySchema)
