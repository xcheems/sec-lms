import connectDB from '../../../lib/mongodb'
import Grade from '../../../models/Grade'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()

  if (req.method === 'GET') {
    const { classId, studentId, assignmentId } = req.query
    const query = {}
    if (classId) query.class = classId
    if (studentId) query.student = studentId
    if (assignmentId) query.assignment = assignmentId

    if (session.user.role === 'STU') query.student = session.user.id

    const grades = await Grade.find(query)
      .populate('student', 'name email')
      .populate('gradedBy', 'name')
    return res.status(200).json(grades)
  }

  if (req.method === 'POST') {
    if (!['Admin', 'LECT'].includes(session.user.role)) return res.status(403).json({ message: 'Forbidden' })

    const { student, classId, assignmentId, score, maxScore, feedback } = req.body
    const existing = await Grade.findOne({ student, class: classId, assignment: assignmentId })

    if (existing) {
      existing.score = score
      existing.feedback = feedback
      existing.gradedBy = session.user.id
      existing.gradedAt = new Date()
      await existing.save()
      return res.status(200).json(existing)
    }

    const grade = await Grade.create({
      student, class: classId, assignment: assignmentId,
      score, maxScore, feedback,
      gradedBy: session.user.id, gradedAt: new Date()
    })
    return res.status(201).json(grade)
  }

  res.status(405).json({ message: 'Method not allowed' })
}
