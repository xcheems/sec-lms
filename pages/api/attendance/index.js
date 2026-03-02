import connectDB from '../../../lib/mongodb'
import Attendance from '../../../models/Attendance'
import Class from '../../../models/Class'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()

  if (req.method === 'GET') {
    const { classId, studentId } = req.query
    const query = {}
    if (classId) query.class = classId
    if (studentId) {
      const records = await Attendance.find(query)
      const filtered = records.map(att => ({
        ...att.toObject(),
        records: att.records.filter(r => r.student.toString() === studentId)
      })).filter(att => att.records.length > 0)
      return res.status(200).json(filtered)
    }
    const attendances = await Attendance.find(query)
      .populate('markedBy', 'name')
      .sort({ date: -1 })
    return res.status(200).json(attendances)
  }

  if (req.method === 'POST') {
    if (!['Admin', 'CAA', 'LECT'].includes(session.user.role)) return res.status(403).json({ message: 'Forbidden' })

    const { classId, date, records } = req.body

    // Check if attendance already exists for this date
    const existing = await Attendance.findOne({ class: classId, date: new Date(date) })
    if (existing) {
      existing.records = records
      existing.markedBy = session.user.id
      await existing.save()
      return res.status(200).json(existing)
    }

    const attendance = await Attendance.create({
      class: classId,
      date: new Date(date),
      records,
      markedBy: session.user.id
    })
    return res.status(201).json(attendance)
  }

  res.status(405).json({ message: 'Method not allowed' })
}
