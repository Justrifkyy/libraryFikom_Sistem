# 🎓 Sistem Repositori Cerdas FIKOM UMI

Selamat datang di repositori resmi **Sistem Repositori Publikasi Penelitian Ilmu Komputer** Fakultas Ilmu Komputer, Universitas Muslim Indonesia (FIKOM UMI).

Sistem ini merupakan platform repositori skripsi modern yang dilengkapi dengan **Semantic Search (Pencarian Semantik)** menggunakan **Artificial Intelligence (AI)**. Berbeda dengan pencarian berbasis kata kunci biasa, sistem ini memahami makna dari kalimat pencarian pengguna menggunakan teknologi **Natural Language Processing (NLP)** sehingga mampu memberikan hasil yang lebih relevan berdasarkan judul maupun abstrak penelitian.

---

## ✨ Fitur Utama

- 🔍 **Semantic Search** menggunakan Sentence Transformers
- 📚 Manajemen data skripsi (CRUD)
- 📄 Upload dan penyimpanan file PDF
- 👨‍💼 Dashboard Admin
- 🔐 Autentikasi Admin
- ⚡ REST API menggunakan Next.js
- 🤖 AI Microservice berbasis FastAPI
- 🎨 Responsive UI menggunakan Tailwind CSS
- 🗄️ Database PostgreSQL (Supabase)

---

# 🏗️ Arsitektur Sistem

Repositori ini menggunakan konsep **Monorepo** yang terdiri dari dua aplikasi utama.

```
repository/
│
├── web-app/          # Next.js Application
│
├── ai-engine/        # FastAPI AI Service
│
└── README.md
```

## 1. web-app

Aplikasi utama yang menangani:

- Frontend Website
- Dashboard Admin
- REST API
- Prisma ORM
- Upload File
- Authentication
- Koneksi Database PostgreSQL

Teknologi:

- Next.js 15
- React
- TypeScript
- Tailwind CSS v4
- Prisma ORM
- NextAuth

---

## 2. ai-engine

Microservice AI yang bertugas untuk:

- Mengubah judul dan abstrak menjadi Vector Embedding
- Menghitung Similarity Score
- Menyediakan API Semantic Search

Teknologi:

- Python
- FastAPI
- Sentence Transformers
- HuggingFace Transformers
- PyTorch

---

# ⚙️ Persyaratan Sistem

Pastikan perangkat telah terpasang:

| Software | Versi |
|----------|--------|
| Node.js | 18 atau lebih baru |
| Python | 3.9 atau lebih baru |
| Git | Terbaru |
| PostgreSQL | Melalui Supabase |
| npm | bawaan Node.js |

---

# 🚀 Instalasi

## 1. Clone Repository

```bash
git clone https://github.com/username/repository.git

cd repository
```

---

# 🗄️ Konfigurasi Database (Supabase)

## 1. Buat Project

Masuk ke:

https://supabase.com

Kemudian:

- Create New Project
- Tentukan password database
- Tunggu hingga project selesai dibuat

---

## 2. Ambil Connection String

Masuk ke:

```
Project Settings
    ↓
Database
    ↓
Connection String
```

Pilih:

```
URI
```

Contoh:

```text
postgres://postgres.xxxxxxxxx:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
```

Ganti:

```
[PASSWORD]
```

dengan password database Anda.

---

# 🌐 Setup Web App

Masuk ke folder:

```bash
cd web-app
```

Buat file:

```
.env
```

Isi dengan:

```env
# Connect to Postgres via the shared transaction-mode pooler (IPv4-only)
DATABASE_URL="postgresql://postgres.rdfcilioemmmpemcqpyl:wKqLFrDn0wOGq23A@aws-1-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.rdfcilioemmmpemcqpyl:wKqLFrDn0wOGq23A@aws-1-ap-south-1.pooler.supabase.com:5432/postgres"

NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="Fikomumi2026."

AI_ENGINE_URL="http://127.0.0.1:8000"
```

---

## Install Dependency

```bash
npm install
```

---

## Generate Prisma Client

```bash
npx prisma generate
```

---

## Sinkronisasi Database

```bash
npx prisma db push
```

---

# 🤖 Setup AI Engine

Masuk ke folder:

```bash
cd ai-engine
```

---

## Membuat Virtual Environment

### Windows

```bash
python -m venv venv

.\venv\Scripts\activate
```

### Linux / Mac

```bash
python3 -m venv venv

source venv/bin/activate
```

---

## Install Dependency

```bash
pip install fastapi uvicorn sentence-transformers pydantic
```

> **Catatan:** Saat pertama kali dijalankan, model AI akan diunduh dari Hugging Face sehingga membutuhkan koneksi internet yang stabil.

---

# 💻 Menjalankan Aplikasi

Karena menggunakan arsitektur Microservice, jalankan **dua terminal** secara bersamaan.

---

## Terminal 1

Masuk ke:

```bash
cd ai-engine
```

Aktifkan virtual environment apabila belum aktif.

Kemudian jalankan:

```bash
uvicorn main:app --reload --port 8000
```

Tunggu hingga muncul pesan:

```
Model berhasil dimuat
```

---

## Terminal 2

Masuk ke:

```bash
cd web-app
```

Jalankan:

```bash
npm run dev
```

---

# 🌍 Akses Aplikasi

Website:

```
http://localhost:3000
```

Halaman Login Admin:

```
http://localhost:3000/auth/login
```

---

# 🔄 Alur Kerja Semantic Search

```
Pengguna
      │
      ▼
Menulis Kalimat Pencarian
      │
      ▼
Next.js API
      │
      ▼
FastAPI AI Engine
      │
      ▼
Sentence Transformer
      │
      ▼
Embedding Vector
      │
      ▼
Cosine Similarity
      │
      ▼
Ranking Hasil
      │
      ▼
Ditampilkan ke Website
```

---

# 🛠️ Fitur yang Telah Diimplementasikan

- ✅ Semantic Search berbasis AI
- ✅ Similarity Score Ranking
- ✅ CRUD Data Skripsi
- ✅ Upload File PDF
- ✅ Penyimpanan File Lokal
- ✅ Dashboard Admin
- ✅ Authentication
- ✅ Responsive UI
- ✅ PostgreSQL Database
- ✅ Prisma ORM
- ✅ FastAPI Microservice
- ✅ REST API

---

# 📦 Tech Stack

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

## Backend

- Next.js API Routes
- Prisma ORM
- PostgreSQL

## AI

- Python
- FastAPI
- Sentence Transformers
- HuggingFace
- PyTorch

## Database

- PostgreSQL (Supabase)

---

# 📌 Catatan

Saat pertama kali menjalankan AI Engine, proses startup akan memerlukan waktu beberapa menit karena model Sentence Transformer harus diunduh terlebih dahulu dari Hugging Face.

Setelah model berhasil tersimpan secara lokal, proses startup berikutnya akan menjadi jauh lebih cepat.

---

# 👨‍💻 Developer

Sistem Repositori Cerdas FIKOM UMI  
Fakultas Ilmu Komputer  
Universitas Muslim Indonesia