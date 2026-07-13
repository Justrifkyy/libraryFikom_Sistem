import { PrismaClient, DocumentType, ContributorType } from '@prisma/client'
import bcrypt from 'bcrypt'
import { faker } from '@faker-js/faker/locale/id_ID' // Bahasa Indonesia

const prisma = new PrismaClient()

async function main() {
  console.log('⏳ Memulai proses seeding data master & menarik API...')

  // ==========================================
  // 1. DATA MASTER (Role, Menu)
  // ==========================================
  const adminRole = await prisma.role.upsert({
    where: { name: 'Super Admin' },
    update: {},
    create: { name: 'Super Admin' },
  })

  const userRole = await prisma.role.upsert({
    where: { name: 'Mahasiswa' },
    update: {},
    create: { name: 'Mahasiswa' },
  })

  const dashboardMenu = await prisma.menu.upsert({
    where: { url: '/admin/dashboard' },
    update: {},
    create: { name: 'Dashboard', url: '/admin/dashboard' },
  })

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const documentMenu = await prisma.menu.upsert({
    where: { url: '/admin/documents' },
    update: {},
    create: { name: 'Kelola Dokumen', url: '/admin/documents' },
  })

  await prisma.roleMenu.upsert({
    where: { roleId_menuId: { roleId: adminRole.id, menuId: dashboardMenu.id } },
    update: {},
    create: { roleId: adminRole.id, menuId: dashboardMenu.id },
  })

  // ==========================================
  // 2. DATA PENGGUNA (Admin & Mahasiswa)
  // ==========================================
  // Password default untuk semua akun adalah: password123
  const hashedPassword = await bcrypt.hash('password123', 10)
  
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      name: 'Administrator Utama',
      username: 'admin',
      email: 'admin@libraryos.com',
      password: hashedPassword,
      roleId: adminRole.id,
    },
  })
  
  console.log('✅ Data Role dan Akun Admin berhasil dibuat.')

  const users = [admin]
  for (let i = 1; i <= 5; i++) {
    const student = await prisma.user.upsert({
      where: { username: `mahasiswa${i}` },
      update: {},
      create: {
        name: faker.person.fullName(),
        username: `mahasiswa${i}`,
        email: `mahasiswa${i}@fikom.umi.ac.id`,
        password: hashedPassword,
        roleId: userRole.id,
      },
    })
    users.push(student)
  }
  console.log('✅ 5 Akun Mahasiswa berhasil dibuat (Password: password123).')


  // ==========================================
  // 3. FETCH API GOOGLE BOOKS (Buku Indonesia)
  // ==========================================
  console.log('📡 Menarik data publikasi berbahasa Indonesia dari Google Books API...')
  
  // Kata kunci khusus Ilmu Komputer
  const queries = ['ilmu komputer', 'kecerdasan buatan', 'sistem informasi', 'jaringan komputer', 'skripsi informatika', 'pemrograman web']
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let apiItems: any[] = []

  try {
    for (const query of queries) {
      if (apiItems.length >= 50) break
      // Ambil buku berbahasa Indonesia (langRestrict=id)
      const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&langRestrict=id&maxResults=10`)
      if (res.ok) {
        const data = await res.json()
        if (data.items) {
          apiItems = [...apiItems, ...data.items]
        }
      }
    }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (err) {
    console.warn('⚠️ Gagal menghubungi API, akan menggunakan data Faker sebagai cadangan.')
  }

  // Filter duplikat dari API
  const uniqueItems = Array.from(new Set(apiItems.map(a => a.id)))
    .map(id => apiItems.find(a => a.id === id))
    .slice(0, 50)

  // ==========================================
  // 4. MEMASUKKAN 50 DATA DOKUMEN & PENULIS
  // ==========================================
  console.log(`📝 Mempersiapkan 50 dokumen...`)
  const docTypes = [DocumentType.SKRIPSI, DocumentType.JURNAL, DocumentType.BUKU]

  for (let i = 0; i < 50; i++) {
    const item = uniqueItems[i]?.volumeInfo || null
    
    // Fallback jika API kehabisan data
    const title = item?.title || faker.lorem.sentence({ min: 4, max: 8 })
    const abstract = item?.description || faker.lorem.paragraphs(2, '\n\n')
    let pubYear = faker.number.int({ min: 2018, max: 2026 })
    
    // Coba ekstrak tahun dari API
    if (item?.publishedDate) {
      const yearMatch = item.publishedDate.match(/\d{4}/)
      if (yearMatch) pubYear = parseInt(yearMatch[0])
    }
    
    const randomType = docTypes[Math.floor(Math.random() * docTypes.length)]
    
    // Pilih Uploader Acak dari daftar (Admin / Mahasiswa1 - Mahasiswa5)
    const randomUploader = users[Math.floor(Math.random() * users.length)]

    // Simpan dokumen
    const doc = await prisma.document.create({
      data: {
        title: title,
        abstract: abstract,
        keywords: item?.categories ? item.categories.join(', ') : faker.lorem.words(4).split(' ').join(', '),
        publicationYear: pubYear,
        pdfUrl: `/storage/dummy-${faker.string.uuid()}.pdf`, 
        type: randomType,
        uploaderId: randomUploader.id, // Menyambungkan relasi uploader!
      },
    })

    // Daftar Penulis (Dari API, atau generate nama acak bahasa Indonesia)
    const authorsToCreate = item?.authors || [faker.person.fullName(), faker.person.fullName()]
    
    for (const authorName of authorsToCreate) {
      let contributor = await prisma.contributor.findFirst({ where: { name: authorName } })
      if (!contributor) {
        contributor = await prisma.contributor.create({ data: { name: authorName } })
      }

      await prisma.documentContributor.create({
        data: {
          documentId: doc.id,
          contributorId: contributor.id,
          type: ContributorType.AUTHOR,
        },
      })
    }
  }

  console.log('✅ 50 Data Dokumen nyata berhasil disuntikkan ke Supabase!')
  console.log('🎉 PROSES SEEDING SELESAI!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })