import connectDB from '../../../lib/mongodb'
import User from '../../../models/User'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()

  if (req.method === 'GET') {
    // Admin can get all users; SALE can get STU; others limited
    const { role, page = 1, limit = 20, search } = req.query
    const query = {}

    if (session.user.role === 'SALE') {
      query.role = 'STU'
    } else if (!['Admin', 'CAA'].includes(session.user.role)) {
      return res.status(403).json({ message: 'Forbidden' })
    }

    if (role) query.role = role
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }

    const skip = (parseInt(page) - 1) * parseInt(limit)
    const [users, total] = await Promise.all([
      User.find(query).select('-password').skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      User.countDocuments(query)
    ])

    return res.status(200).json({ users, total, page: parseInt(page), limit: parseInt(limit) })
  }

  if (req.method === 'POST') {
    if (session.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' })

    const { name, email, password, role, phone, address } = req.body
    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'Email already exists' })

    const user = await User.create({ name, email, password, role, phone, address })
    const { password: _, ...userObj } = user.toObject()
    return res.status(201).json(userObj)
  }

  res.status(405).json({ message: 'Method not allowed' })
}
