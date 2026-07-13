# 🧠 AI Engine - Repository FIKOM UMI

AI Engine merupakan layanan **Artificial Intelligence (AI) Microservice** yang berfungsi sebagai mesin pencarian semantik (*Semantic Search*) pada Sistem Repositori Cerdas FIKOM UMI.

Layanan ini dibangun menggunakan **FastAPI** dan **Sentence Transformers** dari Hugging Face untuk mengubah teks menjadi **Vector Embeddings**, kemudian menghitung tingkat kemiripan (*Semantic Similarity*) antara kueri pengguna dengan data skripsi yang tersimpan.

---

# ✨ Fitur

- 🤖 Semantic Search
- 🧠 Text Embedding
- 📊 Similarity Score
- ⚡ REST API berbasis FastAPI
- 📄 Dokumentasi API otomatis (Swagger & ReDoc)
- 🚀 Performa tinggi menggunakan Uvicorn

---

# 🛠️ Teknologi

| Teknologi | Keterangan |
|-----------|------------|
| Python 3.9+ | Bahasa Pemrograman |
| FastAPI | Web Framework |
| Uvicorn | ASGI Server |
| Sentence Transformers | NLP Model |
| Hugging Face | Model Repository |
| Pydantic | Validasi Data |

---

# 📁 Struktur Direktori

```text
ai-engine/
│
├── venv/
│
├── main.py
│
├── requirements.txt
│
└── README.md
```

Keterangan:

| File | Fungsi |
|------|--------|
| `main.py` | Entry point FastAPI dan pemuatan model AI |
| `requirements.txt` | Daftar dependency Python |
| `venv/` | Virtual Environment Python (tidak disimpan di Git) |
| `README.md` | Dokumentasi AI Engine |

---

# ⚙️ Persiapan Lingkungan

Disarankan menjalankan AI Engine menggunakan **Virtual Environment** agar dependency Python tidak bertabrakan dengan proyek lain.

---

## Membuat Virtual Environment

### Windows

```bash
python -m venv venv
```

### Linux / macOS

```bash
python3 -m venv venv
```

---

## Mengaktifkan Virtual Environment

### Windows

```bash
.\venv\Scripts\activate
```

### Linux / macOS

```bash
source venv/bin/activate
```

Jika berhasil, terminal akan berubah menjadi:

```text
(venv)
```

---

# 📦 Instalasi Dependency

Install seluruh library yang dibutuhkan.

```bash
pip install fastapi uvicorn sentence-transformers pydantic
```

Atau jika tersedia file `requirements.txt`:

```bash
pip install -r requirements.txt
```

---


### Opsi 2 — Install Manual Satu per Satu

Jika ingin menginstal dependency secara manual, jalankan perintah berikut:

```bash
pip install fastapi
pip install uvicorn
pip install sentence-transformers
pip install torch
pip install numpy
pip install pandas
pip install scikit-learn
pip install psycopg2-binary
pip install pgvector
pip install python-dotenv
pip install pydantic
```




# 🚀 Menjalankan AI Engine

Pastikan Virtual Environment masih aktif.

Jalankan:

```bash
uvicorn main:app --reload --port 8000
```

Jika berhasil, server akan berjalan di:

```text
http://127.0.0.1:8000
```

---

# 🔄 Cara Kerja AI Engine

```text
Judul Skripsi
        │
Abstrak Skripsi
        │
        ▼
Sentence Transformer
        │
        ▼
Vector Embedding
        │
        ▼
Disimpan oleh Web App
        │
───────────────────────────────
        │
User Melakukan Pencarian
        │
        ▼
Sentence Transformer
        │
        ▼
Embedding Query
        │
        ▼
Cosine Similarity
        │
        ▼
Ranking Dokumen
        │
        ▼
Hasil Dikirim ke Web App
```

---

# ⚠️ Startup Pertama

Saat pertama kali dijalankan, AI Engine akan mengunduh model **Sentence Transformers** dari **Hugging Face**.

Hal yang perlu diperhatikan:

- Pastikan koneksi internet stabil.
- Proses download hanya terjadi pada startup pertama.
- Ukuran model cukup besar sehingga membutuhkan waktu beberapa menit.
- Setelah model selesai diunduh, startup berikutnya akan jauh lebih cepat.

Apabila muncul pesan seperti berikut:

```text
You are sending unauthenticated requests to the HF Hub...
```

pesan tersebut dapat diabaikan karena hanya merupakan notifikasi bahwa model diunduh tanpa menggunakan Hugging Face API Token.

Startup dianggap berhasil apabila muncul pesan:

```text
Application startup complete.

Model berhasil dimuat.
```

---

# 📡 Dokumentasi API

FastAPI menyediakan dokumentasi API secara otomatis.

## Swagger UI

```text
http://127.0.0.1:8000/docs
```

Melalui halaman ini Anda dapat:

- Menguji endpoint
- Mengirim request
- Melihat response
- Melihat struktur data API

---

## ReDoc

```text
http://127.0.0.1:8000/redoc
```

ReDoc menyediakan dokumentasi API dalam format yang lebih ringkas dan mudah dibaca.

---

# 🔗 Integrasi dengan Web App

Web App akan mengakses AI Engine melalui variabel environment berikut:

```env
AI_ENGINE_URL="http://127.0.0.1:8000"
```

Contoh alur komunikasi:

```text
Next.js
    │
POST /api/search
    │
    ▼
FastAPI
    │
Generate Embedding
    │
Hitung Similarity
    │
    ▼
JSON Response
    │
    ▼
Next.js Menampilkan Hasil
```

---

# 📌 Catatan Pengembangan

- Jalankan AI Engine sebelum menjalankan Web App agar fitur Semantic Search dapat digunakan.
- Pastikan Virtual Environment aktif sebelum menginstal dependency atau menjalankan server.
- Gunakan `requirements.txt` untuk menjaga konsistensi dependency antar lingkungan pengembangan.
- Model NLP akan disimpan di cache lokal setelah proses unduhan pertama sehingga tidak perlu diunduh ulang setiap kali aplikasi dijalankan.

---

**AI Engine**  
Sistem Repositori Cerdas FIKOM UMI  
Fakultas Ilmu Komputer  
Universitas Muslim Indonesia