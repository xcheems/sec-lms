import connectDB from '../../../lib/mongodb'
import Class from '../../../models/Class'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()

  if (req.method === 'GET') {
    let query = { isActive: true }

    // Filter by role
    if (session.user.role === 'LECT') {
      query.lecturer = session.user.id
    } else if (session.user.role === 'STU') {
      query.students = session.user.id
    }

    const classes = await Class.find(query)
      .populate('course', 'name code level')
      .populate('lecturer', 'name email')
      .populate('students', 'name email')
      .sort({ createdAt: -1 })

    return res.status(200).json(classes)
  }

  if (req.method === 'POST') {
    if (!['Admin', 'CAA'].includes(session.user.role)) return res.status(403).json({ message: 'Forbidden' })
    const cls = await Class.create(req.body)
    return res.status(201).json(cls)
  }

  res.status(405).json({ message: 'Method not allowed' })
}
