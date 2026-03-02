import connectDB from '../../../lib/mongodb'
import User from '../../../models/User'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()
  const { id } = req.query

  if (req.method === 'GET') {
    // Users can view their own profile; Admin/CAA can view any
    if (session.user.id !== id && !['Admin', 'CAA'].includes(session.user.role)) {
      return res.status(403).json({ message: 'Forbidden' })
    }
    const user = await User.findById(id).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    return res.status(200).json(user)
  }

  if (req.method === 'PUT') {
    const isOwnProfile = session.user.id === id
    const isAdmin = session.user.role === 'Admin'

    if (!isOwnProfile && !isAdmin) return res.status(403).json({ message: 'Forbidden' })

    const { name, phone, address, password, role, isActive } = req.body
    const updateData = { name, phone, address, updatedAt: new Date() }

    if (isAdmin) {
      if (role) updateData.role = role
      if (typeof isActive === 'boolean') updateData.isActive = isActive
    }

    if (password) {
      const bcrypt = await import('bcryptjs')
      updateData.password = await bcrypt.hash(password, 12)
    }

    const user = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password')
    return res.status(200).json(user)
  }

  if (req.method === 'DELETE') {
    if (session.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' })
    await User.findByIdAndUpdate(id, { isActive: false })
    return res.status(200).json({ message: 'User deactivated' })
  }

  res.status(405).json({ message: 'Method not allowed' })
}
