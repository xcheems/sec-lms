const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const fs = require('fs')
const path = require('path')

// Load .env.local
const envPath = path.join(__dirname, '..', '.env.local')
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf-8').split('\n').forEach(line => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex === -1) return
    process.env[trimmed.substring(0, eqIndex).trim()] = trimmed.substring(eqIndex + 1).trim()
  })
  console.log('✓ Loaded .env.local')
}

const MONGODB_URI = process.env.MONGODB_URI
if (!MONGODB_URI) {
  console.error('❌ Không tìm thấy MONGODB_URI')
  process.exit(1)
}

console.log('🔗 Kết nối Atlas...')

async function seed() {
  await mongoose.connect(MONGODB_URI, {
    dbName: 'sec_lms',
    ssl: true,
    tls: true,
    tlsAllowInvalidCertificates: true,
    serverSelectionTimeoutMS: 10000,
  })
  console.log('✅ Kết nối thành công!\n')

  // ── MODELS ──────────────────────────────────────────
  const UserSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: String,
    phone: String,
    address: String,
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
  })
  const User = mongoose.models.User || mongoose.model('User', UserSchema)

  const CourseSchema = new mongoose.Schema({
    name: String,
    code: { type: String, unique: true },
    description: String,
    level: String,
    duration: Number,
    resources: Array,
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
  })
  const Course = mongoose.models.Course || mongoose.model('Course', CourseSchema)

  const ClassSchema = new mongoose.Schema({
    name: String,
    code: { type: String, unique: true },
    course: mongoose.Schema.Types.ObjectId,
    lecturer: mongoose.Schema.Types.ObjectId,
    students: [mongoose.Schema.Types.ObjectId],
    startDate: Date,
    endDate: Date,
    maxStudents: Number,
    status: String,
    assignments: Array,
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
  })
  const Class = mongoose.models.Class || mongoose.model('Class', ClassSchema)

  const CompanySchema = new mongoose.Schema({
    name: String,
    tagline: String,
    address: String,
    phone: String,
    email: String,
    website: String,
    foundedDate: Date,
    description: String,
    updatedAt: { type: Date, default: Date.now }
  })
  const Company = mongoose.models.Company || mongoose.model('Company', CompanySchema)

  // ── CLEAR OLD DATA ───────────────────────────────────
  console.log('🗑️  Xóa data cũ...')
  await User.deleteMany({})
  await Course.deleteMany({})
  await Class.deleteMany({})
  await Company.deleteMany({})
  console.log('   ✓ Đã xóa\n')

  // ── USERS ────────────────────────────────────────────
  console.log('👤 Tạo users...')
  const usersData = [
    { name: 'Admin SEC',       email: 'admin@sec.edu.vn',      password: 'admin123', role: 'Admin', phone: '0912345678' },
    { name: 'Nguyen Thi Sale', email: 'sale@sec.edu.vn',       password: 'sale123',  role: 'SALE',  phone: '0923456789' },
    { name: 'Tran Van CAA',    email: 'caa@sec.edu.vn',        password: 'caa123',   role: 'CAA',   phone: '0934567890' },
    { name: 'Ms. Linh Anh',   email: 'linhanh@sec.edu.vn',    password: 'lect123',  role: 'LECT',  phone: '0945678901' },
    { name: 'Mr. Hoang Nam',  email: 'hoangnam@sec.edu.vn',   password: 'lect123',  role: 'LECT',  phone: '0956789012' },
    { name: 'Pham Thi Mai',   email: 'mai.pham@gmail.com',    password: 'stu123',   role: 'STU',   phone: '0967890123' },
    { name: 'Le Quoc Hung',   email: 'hung.le@gmail.com',     password: 'stu123',   role: 'STU',   phone: '0978901234' },
    { name: 'Vu Thi Hoa',     email: 'hoa.vu@gmail.com',      password: 'stu123',   role: 'STU',   phone: '0989012345' },
    { name: 'Dang Minh Tuan', email: 'tuan.dang@gmail.com',   password: 'stu123',   role: 'STU',   phone: '0990123456' },
    { name: 'Ngo Thi Lan',    email: 'lan.ngo@gmail.com',     password: 'stu123',   role: 'STU',   phone: '0901234567' },
  ]

  const createdUsers = []
  for (const u of usersData) {
    const hash = await bcrypt.hash(u.password, 12)
    const user = await User.create({ ...u, password: hash })
    createdUsers.push(user)
    console.log(`   ✓ ${u.name} (${u.role}) - password: ${u.password}`)
  }

  const lect1    = createdUsers.find(u => u.email === 'linhanh@sec.edu.vn')
  const lect2    = createdUsers.find(u => u.email === 'hoangnam@sec.edu.vn')
  const students = createdUsers.filter(u => u.role === 'STU')

  // ── COURSES ──────────────────────────────────────────
  console.log('\n📚 Tạo courses...')
  const courses = await Course.insertMany([
    {
      name: 'Tieng Anh Co Ban', code: 'ENG-101', level: 'Beginner', duration: 12,
      description: 'Khoa hoc danh cho nguoi moi bat dau, tu vung va ngu phap co ban',
      resources: [
        { title: 'Giao trinh Unit 1-5',      type: 'document', url: '' },
        { title: 'Video phat am co ban',      type: 'video',    url: '' },
        { title: 'Bai tap ngu phap Level 1',  type: 'exercise', url: '' },
      ]
    },
    {
      name: 'Tieng Anh Giao Tiep', code: 'ENG-201', level: 'Intermediate', duration: 16,
      description: 'Luyen ky nang nghe noi trong cac tinh huong thuc te',
      resources: [
        { title: 'Listening Practice Set 1', type: 'document',  url: '' },
        { title: 'Speaking Topics',          type: 'reference', url: '' },
      ]
    },
    {
      name: 'Luyen Thi IELTS', code: 'IELTS-301', level: 'Advanced', duration: 20,
      description: 'On luyen 4 ky nang IELTS, muc tieu 6.5+',
      resources: [
        { title: 'Cambridge IELTS 16',         type: 'document', url: '' },
        { title: 'Writing Task 2 Templates',   type: 'document', url: '' },
      ]
    },
  ])
  courses.forEach(c => console.log(`   ✓ ${c.name} (${c.code})`))

  // ── CLASSES ──────────────────────────────────────────
  console.log('\n🏫 Tạo classes...')
  const classes = await Class.insertMany([
    {
      name: 'Lop Co Ban A1', code: 'CB-A1-001',
      course: courses[0]._id, lecturer: lect1._id,
      students: students.slice(0, 3).map(s => s._id),
      startDate: new Date('2024-09-01'), endDate: new Date('2024-12-01'),
      maxStudents: 20, status: 'active',
      assignments: [
        { title: 'Bai tap Unit 1',   description: 'Hoan thanh bai tap trang 10-15', dueDate: new Date('2024-09-15'), maxScore: 10 },
        { title: 'Kiem tra giua ky', description: 'Grammar + Vocabulary test',       dueDate: new Date('2024-10-15'), maxScore: 10 },
      ]
    },
    {
      name: 'Lop Giao Tiep B1', code: 'GT-B1-001',
      course: courses[1]._id, lecturer: lect2._id,
      students: students.slice(1, 4).map(s => s._id),
      startDate: new Date('2024-10-01'), endDate: new Date('2025-02-01'),
      maxStudents: 15, status: 'active',
      assignments: [
        { title: 'Speaking Practice 1', description: 'Record yourself talking about daily routine', dueDate: new Date('2024-10-20'), maxScore: 10 },
      ]
    },
    {
      name: 'Lop IELTS T12', code: 'IELTS-001',
      course: courses[2]._id, lecturer: lect1._id,
      students: students.slice(3).map(s => s._id),
      startDate: new Date('2024-12-01'), endDate: new Date('2025-04-01'),
      maxStudents: 10, status: 'upcoming',
      assignments: []
    },
  ])
  classes.forEach(c => console.log(`   ✓ ${c.name} (${c.code})`))

  // ── COMPANY ──────────────────────────────────────────
  console.log('\n🏢 Tạo company...')
  await Company.create({
    name: 'SEC - Simple English Center',
    tagline: 'Tieng Anh Don Gian',
    address: 'Ha Noi, Viet Nam',
    phone: '024-xxxx-xxxx',
    email: 'info@sec.edu.vn',
    website: 'https://sec.edu.vn',
    foundedDate: new Date('2017-03-23'),
    description: 'Trung tam Tieng Anh SEC ra doi vao ngay 23/03/2017',
  })
  console.log('   ✓ SEC Company')

  // ── DONE ─────────────────────────────────────────────
  console.log('\n✅ SEED HOÀN TẤT!')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📋 Tài khoản đăng nhập:')
  console.log('   Admin : admin@sec.edu.vn      / admin123')
  console.log('   Sale  : sale@sec.edu.vn       / sale123')
  console.log('   CAA   : caa@sec.edu.vn        / caa123')
  console.log('   LECT  : linhanh@sec.edu.vn    / lect123')
  console.log('   STU   : mai.pham@gmail.com    / stu123')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

  await mongoose.disconnect()
  console.log('🔌 Đã ngắt kết nối')
}

seed().catch(err => {
  console.error('❌ Lỗi:', err.message)
  process.exit(1)
})
