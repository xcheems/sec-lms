import connectDB from '../../../lib/mongodb'
import Class from '../../../models/Class'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()
  const { id } = req.query

  if (req.method === 'GET') {
    const cls = await Class.findById(id)
      .populate('course', 'name code level resources')
      .populate('lecturer', 'name email phone')
      .populate('students', 'name email phone')
    if (!cls) return res.status(404).json({ message: 'Class not found' })
    return res.status(200).json(cls)
  }

  if (req.method === 'PUT') {
    if (!['Admin', 'CAA'].includes(session.user.role)) return res.status(403).json({ message: 'Forbidden' })
    const cls = await Class.findByIdAndUpdate(id, { ...req.body, updatedAt: new Date() }, { new: true })
      .populate('course', 'name code')
      .populate('lecturer', 'name email')
    return res.status(200).json(cls)
  }

  if (req.method === 'DELETE') {
    if (!['Admin', 'CAA'].includes(session.user.role)) return res.status(403).json({ message: 'Forbidden' })
    await Class.findByIdAndUpdate(id, { isActive: false })
    return res.status(200).json({ message: 'Class deleted' })
  }

  res.status(405).json({ message: 'Method not allowed' })
}
