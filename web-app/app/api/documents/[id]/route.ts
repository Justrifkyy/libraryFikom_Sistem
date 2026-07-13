import { NextResponse } from "next/server";
import { PrismaClient, DocumentType, ContributorType } from "@prisma/client";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

// ==========================================
// 1. GET: MENGAMBIL 1 DOKUMEN
// ==========================================
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const doc = await prisma.document.findUnique({
      where: { id },
      include: {
        contributors: { include: { contributor: true } }
      }
    });

    if (!doc) return NextResponse.json({ error: "Dokumen tidak ditemukan" }, { status: 404 });
    return NextResponse.json({ success: true, data: doc });
  } catch {
    return NextResponse.json({ error: "Gagal mengambil dokumen" }, { status: 500 });
  }
}

// ==========================================
// 2. DELETE: MENGHAPUS DOKUMEN
// ==========================================
export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await prisma.document.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Dokumen dihapus" });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus dokumen" }, { status: 500 });
  }
}

// ==========================================
// 3. PUT: MENGEDIT DOKUMEN & FILE PDF
// ==========================================
export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    
    // [DIPERBAIKI]: Menangkap data sebagai FormData untuk mendukung File Upload
    const formData = await request.formData();
    const title = formData.get('title') as string;
    const abstract = formData.get('abstract') as string;
    const keywords = formData.get('keywords') as string;
    const publicationYear = formData.get('publicationYear') as string;
    const type = formData.get('type') as DocumentType;
    const authors = formData.get('authors') as string;
    
    // Menangkap file (Bisa null jika user tidak upload ulang)
    const file = formData.get('file') as File | null;

    // Siapkan wadah untuk data yang akan diupdate
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = {
      title,
      abstract,
      keywords,
      publicationYear: parseInt(publicationYear),
      type,
    };

    // Jika user MENGUNGGAH FILE BARU, proses penyimpanan file lokal
    if (file && file.size > 0) {
      const storageDir = path.join(process.cwd(), 'public', 'storage');
      await mkdir(storageDir, { recursive: true });

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
      const filePath = path.join(storageDir, fileName);
      
      await writeFile(filePath, buffer);
      
      // Tambahkan URL pdf yang baru ke perintah update database
      updateData.pdfUrl = `/storage/${fileName}`;
    }

    const updatedDoc = await prisma.document.update({
      where: { id },
      data: updateData
    });

    try {
      const aiRes = await fetch("http://localhost:8000/embed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: abstract }),
      });
      if (aiRes.ok) {
        const aiData = await aiRes.json();
        const vectorString = `[${aiData.embedding.join(',')}]`;
        await prisma.$executeRawUnsafe(
          `UPDATE documents SET embedding = $1::vector WHERE id = $2`,
          vectorString, updatedDoc.id
        );
      }
    } catch {
      console.warn("AI Engine gagal dihubungi saat update.");
    }

    await prisma.documentContributor.deleteMany({ where: { documentId: id } });
    
    if (authors) {
      const authorNames = authors.split(',').map((n: string) => n.trim()).filter(Boolean);
      for (const name of authorNames) {
        let contributor = await prisma.contributor.findFirst({ where: { name } });
        if (!contributor) contributor = await prisma.contributor.create({ data: { name } });
        
        await prisma.documentContributor.create({
          data: { documentId: id, contributorId: contributor.id, type: ContributorType.AUTHOR }
        });
      }
    }

    return NextResponse.json({ success: true, message: "Dokumen diperbarui" });
  } catch (error) {
    console.error("Update error:", error);
    return NextResponse.json({ error: "Gagal memperbarui dokumen" }, { status: 500 });
  }
}