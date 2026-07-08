# 🌐 Web App - Repository FIKOM UMI

Aplikasi ini merupakan **Frontend** sekaligus **Backend API** dari Sistem Repositori Cerdas FIKOM UMI. Dibangun menggunakan **Next.js App Router**, aplikasi ini menangani tampilan publik, dashboard administrator, autentikasi, manajemen data skripsi, upload dokumen PDF, serta komunikasi dengan **AI Engine (FastAPI)** untuk melakukan Semantic Search.

---

# ✨ Fitur

- 🔍 Semantic Search
- 📄 Manajemen Dokumen Skripsi (CRUD)
- 👨‍💼 Dashboard Administrator
- 🔐 Login Admin (NextAuth)
- 📤 Upload File PDF
- 📊 Statistik Dashboard
- ⚡ REST API
- 📱 Responsive Design

---

# 🛠️ Teknologi

| Teknologi | Keterangan |
|-----------|------------|
| Next.js 15 | Framework React |
| TypeScript | Bahasa Pemrograman |
| Tailwind CSS v4 | Styling |
| Prisma ORM | Database ORM |
| PostgreSQL | Database |
| NextAuth.js | Authentication |
| Heroicons | Icons |

---

# 📁 Struktur Direktori

```text
web-app/
│
├── app/
│   ├── admin/
│   │   ├── dashboard/
│   │   ├── documents/
│   │   └── ...
│   │
│   ├── api/
│   │   ├── auth/
│   │   ├── documents/
│   │   ├── search/
│   │   ├── stats/
│   │   └── ...
│   │
│   ├── auth/
│   │
│   ├── components/
│   │
│   ├── documents/
│   │   └── [id]/
│   │
│   ├── layout.tsx
│   └── page.tsx
│
├── prisma/
│   └── schema.prisma
│
├── public/
│   ├── storage/
│   ├── images/
│   └── logo/
│
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

---

# ⚙️ Environment Variables

Buat file `.env` pada root folder **web-app**.

```env
# PostgreSQL (Supabase Pooling)

DATABASE_URL="postgres://[USER]:[PASSWORD]@[HOST]:6543/postgres?pgbouncer=true&connection_limit=1"

# PostgreSQL Direct Connection

DIRECT_URL="postgres://[USER]:[PASSWORD]@[HOST]:5432/postgres"

# NextAuth

NEXTAUTH_URL="http://localhost:3000"

NEXTAUTH_SECRET="ganti_dengan_string_random"

# AI Engine

AI_ENGINE_URL="http://127.0.0.1:8000"
```

---

# 📦 Instalasi

Install seluruh dependency.

```bash
npm install
```

Generate Prisma Client.

```bash
npx prisma generate
```

Sinkronisasi schema ke database.

```bash
npx prisma db push
```

---

# 🚀 Menjalankan Project

## Development

```bash
npm run dev
```

Aplikasi akan berjalan di:

```
http://localhost:3000
```

---

## Production Build

Membangun aplikasi.

```bash
npm run build
```

Menjalankan hasil build.

```bash
npm run start
```

---

# 📜 NPM Scripts

| Script | Fungsi |
|---------|--------|
| `npm run dev` | Menjalankan development server |
| `npm run build` | Build aplikasi production |
| `npm run start` | Menjalankan production server |
| `npm run lint` | Menjalankan ESLint |
| `npx prisma generate` | Generate Prisma Client |
| `npx prisma db push` | Sinkronisasi schema database |

---

# 🔄 Alur Semantic Search

```text
User
 │
 ▼
Form Pencarian
 │
 ▼
API Route (/api/search)
 │
 ▼
FastAPI AI Engine
 │
 ▼
Sentence Transformer
 │
 ▼
Embedding
 │
 ▼
Cosine Similarity
 │
 ▼
Ranking Dokumen
 │
 ▼
Hasil Ditampilkan
```

---

# 🔐 Authentication

Aplikasi menggunakan **NextAuth.js** dengan **Credentials Provider**.

Halaman login administrator:

```
/auth/login
```

Seluruh halaman administrator berada di:

```
/admin/*
```

dan hanya dapat diakses apabila sesi login valid.

---

# 📄 Penyimpanan File PDF

Seluruh file PDF skripsi disimpan secara lokal pada direktori:

```text
public/storage/
```

Struktur:

```text
public/
└── storage/
    ├── skripsi-001.pdf
    ├── skripsi-002.pdf
    └── ...
```

> **Catatan:** Penyimpanan lokal hanya cocok untuk proses pengembangan (development). Untuk lingkungan produksi, disarankan menggunakan layanan penyimpanan cloud seperti **Supabase Storage**, **AWS S3**, **Cloudinary**, atau layanan serupa agar file tetap tersedia secara permanen.

---

# 🌐 API Routes

Beberapa endpoint utama yang tersedia:

| Endpoint | Fungsi |
|----------|--------|
| `/api/auth/*` | Authentication |
| `/api/documents` | CRUD Dokumen |
| `/api/search` | Semantic Search |
| `/api/stats` | Statistik Dashboard |

---

# 📌 Catatan Pengembangan

- Pastikan **AI Engine** berjalan sebelum menggunakan fitur Semantic Search.
- Jalankan `npx prisma generate` setiap kali mengubah `schema.prisma`.
- Jalankan `npx prisma db push` apabila terdapat perubahan struktur database.
- Pastikan variabel `.env` telah dikonfigurasi dengan benar sebelum menjalankan aplikasi.

---

# 👨‍💻 Developer

**Sistem Repositori Cerdas FIKOM UMI**  
Fakultas Ilmu Komputer  
Universitas Muslim Indonesia