import { NextResponse } from 'next/server';
import { PrismaClient, DocumentType, ContributorType } from '@prisma/client';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;
    const abstract = formData.get('abstract') as string;
    const keywords = formData.get('keywords') as string;
    const year = parseInt(formData.get('year') as string);
    const type = formData.get('type') as DocumentType;
    const authorsStr = formData.get('authors') as string;

    if (!file) {
      return NextResponse.json({ error: "File PDF wajib diunggah" }, { status: 400 });
    }

    // 1. Minta Vektor ke AI Engine (FastAPI)
    let embeddingArray = null;
    try {
      const aiResponse = await fetch("http://localhost:8000/embed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: abstract }),
      });
      
      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        embeddingArray = aiData.embedding; // Mengambil array berisi 384 angka
      } else {
        console.warn("Gagal mendapatkan vektor dari AI Engine");
      }
    } catch (e) {
      console.error("AI Engine mati atau tidak bisa dihubungi:", e);
    }

    // 2. Simpan File PDF ke Local Storage
    const storageDir = path.join(process.cwd(), 'public', 'storage');
    await mkdir(storageDir, { recursive: true });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
    const filePath = path.join(storageDir, fileName);
    
    await writeFile(filePath, buffer);
    const pdfUrl = `/storage/${fileName}`;

    // 3. Simpan Data ke Database Supabase
    const doc = await prisma.document.create({
      data: {
        title,
        abstract,
        keywords,
        publicationYear: year,
        type,
        pdfUrl,
      }
    });

    // 3.1 Masukkan data vektor menggunakan Raw SQL (Karena tipe datanya Unsupported di Prisma)
    if (embeddingArray) {
      const vectorString = `[${embeddingArray.join(',')}]`;
      await prisma.$executeRawUnsafe(
        `UPDATE documents SET embedding = $1::vector WHERE id = $2`,
        vectorString,
        doc.id
      );
    }

    // 4. Kelola Relasi Penulis
    const authorNames = authorsStr.split(',').map(name => name.trim()).filter(name => name !== '');
    
    for (const name of authorNames) {
      let contributor = await prisma.contributor.findFirst({ where: { name } });
      if (!contributor) {
        contributor = await prisma.contributor.create({ data: { name } });
      }
      
      await prisma.documentContributor.create({
        data: {
          documentId: doc.id,
          contributorId: contributor.id,
          type: ContributorType.AUTHOR
        }
      });
    }

    return NextResponse.json({ success: true, document: doc });
  } catch (error) {
    console.error("Error upload:", error);
    return NextResponse.json({ error: "Terjadi kesalahan saat menyimpan dokumen" }, { status: 500 });
  }
}