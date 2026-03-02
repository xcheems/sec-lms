import connectDB from '../../../lib/mongodb'
import Company from '../../../models/Company'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  await connectDB()

  if (req.method === 'GET') {
    let company = await Company.findOne()
    if (!company) {
      company = await Company.create({
        name: 'SEC - Simple English Center',
        tagline: 'Tiếng Anh Đơn Giản',
        address: 'Hà Nội, Việt Nam',
        phone: '024-xxxx-xxxx',
        email: 'info@sec.edu.vn',
        foundedDate: new Date('2017-03-23'),
        description: 'Trung tâm Tiếng Anh SEC ra đời vào ngày 23/03/2017'
      })
    }
    return res.status(200).json(company)
  }

  if (req.method === 'PUT') {
    if (session.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' })
    let company = await Company.findOne()
    if (!company) company = new Company()
    Object.assign(company, req.body, { updatedAt: new Date() })
    await company.save()
    return res.status(200).json(company)
  }

  res.status(405).json({ message: 'Method not allowed' })
}
