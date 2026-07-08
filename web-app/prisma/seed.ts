// 




import { PrismaClient, DocumentType, ContributorType } from '@prisma/client'
import bcrypt from 'bcrypt'
import { faker } from '@faker-js/faker/locale/id_ID' // Menggunakan bahasa Indonesia

const prisma = new PrismaClient()

async function main() {
  console.log('Memulai proses seeding data master...')

  // ==========================================
  // 1. DATA MASTER (Role, Menu, Admin)
  // ==========================================
  const adminRole = await prisma.role.upsert({
    where: { name: 'Super Admin' },
    update: {},
    create: { name: 'Super Admin' },
  })

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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

  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  await prisma.user.upsert({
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
  console.log('✅ Data Master (Admin & Role) berhasil dibuat.')

  // ==========================================
  // 2. DATA DUMMY (Dokumen & Penulis)
  // ==========================================
  console.log('Memulai pembuatan data dummy dokumen...')

  // Buat 20 Penulis acak
  const contributors = []
  for (let i = 0; i < 20; i++) {
    const contributor = await prisma.contributor.create({
      data: {
        name: faker.person.fullName(),
      },
    })
    contributors.push(contributor)
  }

  // Enum Tipe Dokumen untuk diacak
  const docTypes = [DocumentType.SKRIPSI, DocumentType.JURNAL, DocumentType.BUKU]

  // Buat 30 Dokumen acak
  for (let i = 0; i < 30; i++) {
    const randomType = docTypes[Math.floor(Math.random() * docTypes.length)]
    
    // Simpan dokumen
    const doc = await prisma.document.create({
      data: {
        title: faker.lorem.sentence({ min: 5, max: 12 }),
        abstract: faker.lorem.paragraphs(2, '\n\n'),
        keywords: faker.lorem.words(4).split(' ').join(', '),
        publicationYear: faker.number.int({ min: 2018, max: 2026 }),
        pdfUrl: `/storage/dummy-${faker.string.uuid()}.pdf`, // Simulasi path lokal
        type: randomType,
      },
    })

    // Ambil 1-3 penulis secara acak untuk dokumen ini
    const numAuthors = faker.number.int({ min: 1, max: 3 })
    const shuffledContributors = [...contributors].sort(() => 0.5 - Math.random())
    const selectedAuthors = shuffledContributors.slice(0, numAuthors)

    // Hubungkan Penulis dengan Dokumen
    for (const author of selectedAuthors) {
      await prisma.documentContributor.create({
        data: {
          documentId: doc.id,
          contributorId: author.id,
          type: ContributorType.AUTHOR,
        },
      })
    }
  }

  console.log('✅ 30 Data Dokumen Dummy berhasil disuntikkan ke Supabase!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })