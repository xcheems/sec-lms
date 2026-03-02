import connectDB from '../../../lib/mongodb'
import Course from '../../../models/Course'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()

  if (req.method === 'GET') {
    const courses = await Course.find({ isActive: true }).populate('createdBy', 'name email').sort({ createdAt: -1 })
    return res.status(200).json(courses)
  }

  if (req.method === 'POST') {
    if (session.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' })
    const { name, code, description, level, duration } = req.body
    const course = await Course.create({ name, code, description, level, duration, createdBy: session.user.id })
    return res.status(201).json(course)
  }

  res.status(405).json({ message: 'Method not allowed' })
}
