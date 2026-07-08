import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { query } = await req.json();

    // JIKA KOLOM PENCARIAN KOSONG: Tampilkan 5 dokumen terbaru secara otomatis
    if (!query || query.trim() === "") {
      const defaultDocs = await prisma.$queryRawUnsafe(`
        SELECT id, title, abstract, type, "publicationYear", "pdfUrl", 1.0 as similarity 
        FROM documents 
        ORDER BY "createdAt" DESC 
        LIMIT 5;
      `);
      return NextResponse.json({ success: true, results: defaultDocs });
    }

    // 1. Dapatkan vektor dari AI Engine (FastAPI)
    let embeddingArray = null;
    try {
      const aiResponse = await fetch("http://localhost:8000/embed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: query }),
      });
      
      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        embeddingArray = aiData.embedding;
      }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) {
      console.warn("AI Engine offline, beralih ke pencarian teks biasa biasa");
    }

    const searchPattern = `%${query}%`;
    let results;

    // 2. Eksekusi Hybrid Query (Vektor + Pencarian Kata Kunci)
    if (embeddingArray) {
      const vectorString = `[${embeddingArray.join(',')}]`;
      
      results = await prisma.$queryRawUnsafe(`
        SELECT 
          id, 
          title, 
          abstract, 
          type, 
          "publicationYear", 
          "pdfUrl",
          CASE 
            WHEN embedding IS NOT NULL THEN (1 - (embedding <=> $1::vector))
            ELSE 0.65 -- Skor standar jika cocok lewat teks kata kunci (untuk data dummy)
          END as similarity
        FROM documents 
        WHERE 
          (embedding IS NOT NULL AND 1 - (embedding <=> $1::vector) > 0.15)
          OR title ILIKE $2
          OR abstract ILIKE $2
        ORDER BY 
          CASE WHEN embedding IS NOT NULL THEN (1 - (embedding <=> $1::vector)) ELSE 0.60 END DESC
        LIMIT 10;
      `, vectorString, searchPattern);
    } else {
      // Fallback jika AI Engine mati total
      results = await prisma.$queryRawUnsafe(`
        SELECT id, title, abstract, type, "publicationYear", "pdfUrl", 0.50 as similarity
        FROM documents 
        WHERE title ILIKE $1 OR abstract ILIKE $1
        ORDER BY id DESC 
        LIMIT 10;
      `, searchPattern);
    }

    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error("Error pencarian:", error);
    return NextResponse.json({ error: "Terjadi kesalahan sistem" }, { status: 500 });
  }
}