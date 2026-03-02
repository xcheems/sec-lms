import connectDB from '../../../lib/mongodb'
import User from '../../../models/User'
import Class from '../../../models/Class'
import Course from '../../../models/Course'
import Attendance from '../../../models/Attendance'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()

  if (req.method === 'GET') {
    const [totalStudents, totalLecturers, totalClasses, totalCourses, activeClasses] = await Promise.all([
      User.countDocuments({ role: 'STU', isActive: true }),
      User.countDocuments({ role: 'LECT', isActive: true }),
      Class.countDocuments({ isActive: true }),
      Course.countDocuments({ isActive: true }),
      Class.countDocuments({ status: 'active', isActive: true }),
    ])

    // Monthly enrollment trend (last 6 months)
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
    const monthlyStudents = await User.aggregate([
      { $match: { role: 'STU', createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ])

    // Class status distribution
    const classStatus = await Class.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ])

    return res.status(200).json({
      totalStudents, totalLecturers, totalClasses, totalCourses, activeClasses,
      monthlyStudents, classStatus
    })
  }

  res.status(405).json({ message: 'Method not allowed' })
}
