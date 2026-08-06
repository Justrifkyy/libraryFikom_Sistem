import { NextResponse } from "next/server";
import { PrismaClient, DocumentType, ContributorType } from "@prisma/client";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

// ==========================================
// 1. GET: MENGAMBIL 1 DOKUMEN (UNTUK EDIT)
// ==========================================
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        contributors: { include: { contributor: true } },
      },
    });
    
    if (!document) return NextResponse.json({ error: "Dokumen tidak ditemukan" }, { status: 404 });
    return NextResponse.json({ success: true, data: document });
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
    return NextResponse.json({ success: true, message: "Dokumen berhasil dihapus" });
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
    const formData = await request.formData();
    
    // Menerapkan tipe data yang benar, bukan any
    const title = formData.get('title') as string;
    const abstract = formData.get('abstract') as string;
    const keywords = formData.get('keywords') as string;
    const type = formData.get('type') as DocumentType; 
    const authors = formData.get('authors') as string;
    
    const file = formData.get('file') as File | null;
    const publicationYearStr = (formData.get('publicationYear') || formData.get('year')) as string;

    // 🛡️ PERBAIKAN: Membuat Interface khusus agar TypeScript bahagia (tanpa any)
    interface UpdateDocumentData {
      title?: string;
      abstract?: string;
      keywords?: string;
      type?: DocumentType;
      publicationYear?: number;
      pdfUrl?: string;
    }

    const updateData: UpdateDocumentData = {
      title: title || undefined,
      abstract: abstract || undefined,
      keywords: keywords || undefined,
      type: type || undefined,
    };

    if (publicationYearStr && publicationYearStr.trim() !== "") {
      const parsedYear = parseInt(publicationYearStr, 10);
      if (!isNaN(parsedYear)) {
        updateData.publicationYear = parsedYear;
      }
    }

    console.log("\n=== 🕵️‍♂️ DEBUG UPDATE DOKUMEN ===");
    console.log("ID Dokumen:", id);
    console.log("Tahun Diterima:", publicationYearStr);
    console.log("Data Final:", updateData);
    console.log("=================================\n");

    // Menggunakan fungsi fs dan path yang diimpor dari atas
    if (file && file.size > 0) {
      const storageDir = path.join(process.cwd(), 'public', 'storage');
      await mkdir(storageDir, { recursive: true });

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const cleanFileName = file.name.replace(/[^a-zA-Z0-9.\-]/g, '_');
      const fileName = `${Date.now()}-${cleanFileName}`;
      const filePath = path.join(storageDir, fileName);
      
      await writeFile(filePath, buffer);
      updateData.pdfUrl = `/storage/${fileName}`;
    }

    const updatedDoc = await prisma.document.update({
      where: { id },
      data: updateData
    });

    // Update Vektor AI jika diperlukan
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

    // Update Penulis (Authors)
    if (authors) {
      await prisma.documentContributor.deleteMany({ where: { documentId: id } });
      const authorNames = authors.split(',').map((n: string) => n.trim()).filter(Boolean);
      
      for (const name of authorNames) {
        let contributor = await prisma.contributor.findFirst({ where: { name } });
        if (!contributor) contributor = await prisma.contributor.create({ data: { name } });
        
        await prisma.documentContributor.create({
          // Menggunakan ContributorType dari Prisma agar sesuai standar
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