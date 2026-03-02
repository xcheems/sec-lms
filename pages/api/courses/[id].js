import connectDB from '../../../lib/mongodb'
import Course from '../../../models/Course'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()
  const { id } = req.query

  if (req.method === 'GET') {
    const course = await Course.findById(id).populate('createdBy', 'name email')
    if (!course) return res.status(404).json({ message: 'Course not found' })
    return res.status(200).json(course)
  }

  if (req.method === 'PUT') {
    if (session.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' })
    const course = await Course.findByIdAndUpdate(id, { ...req.body, updatedAt: new Date() }, { new: true })
    return res.status(200).json(course)
  }

  if (req.method === 'DELETE') {
    if (session.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' })
    await Course.findByIdAndUpdate(id, { isActive: false })
    return res.status(200).json({ message: 'Course deleted' })
  }

  res.status(405).json({ message: 'Method not allowed' })
}
