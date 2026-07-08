import { NextResponse } from "next/server";
import { PrismaClient, DocumentType } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

// 1. GET: Mengambil data lama untuk dimasukkan ke form Edit
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const doc = await prisma.document.findUnique({
      where: { id: params.id },
      include: {
        contributors: { include: { contributor: true } }
      }
    });
    if (!doc) return NextResponse.json({ error: "Dokumen tidak ditemukan" }, { status: 404 });
    return NextResponse.json({ success: true, data: doc });
  } catch (error) {
    // Memperbaiki 'error' unused variable dengan mencetaknya ke konsol server
    console.error("GET Error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}

// 2. PUT: Menyimpan pembaruan dari form Edit
export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const formData = await request.formData();
    const title = formData.get("title") as string;
    const abstract = formData.get("abstract") as string;
    // Memperbaiki Type Mismatch dengan memaksa casting ke tipe DocumentType dari Prisma
    const type = formData.get("type") as DocumentType; 
    const publicationYear = parseInt(formData.get("year") as string);
    const keywords = formData.get("keywords") as string;
    const authorsString = formData.get("authors") as string;
    const file = formData.get("file") as File | null;

    let pdfUrl = undefined;

    if (file && file.size > 0) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
      const filePath = path.join(process.cwd(), "public", "storage", fileName);
      
      if (!fs.existsSync(path.join(process.cwd(), "public", "storage"))) {
         fs.mkdirSync(path.join(process.cwd(), "public", "storage"), { recursive: true });
      }
      fs.writeFileSync(filePath, buffer);
      pdfUrl = `/storage/${fileName}`;

      const oldDoc = await prisma.document.findUnique({ where: { id: params.id } });
      if (oldDoc && oldDoc.pdfUrl) {
         const oldPath = path.join(process.cwd(), "public", oldDoc.pdfUrl);
         if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
    }

    const updatedDoc = await prisma.document.update({
      where: { id: params.id },
      data: {
        title, abstract, type, publicationYear, keywords,
        ...(pdfUrl && { pdfUrl }),
      }
    });

    if (authorsString) {
      await prisma.documentContributor.deleteMany({ where: { documentId: params.id } });
      const authorNames = authorsString.split(",").map(a => a.trim()).filter(a => a);
      
      for (const name of authorNames) {
        let contributor = await prisma.contributor.findFirst({ where: { name } });
        if (!contributor) {
          contributor = await prisma.contributor.create({ data: { name } });
        }
await prisma.documentContributor.create({
  // Menambahkan kembali kolom 'type' sesuai permintaan skema database
  data: { documentId: params.id, contributorId: contributor.id, type: "AUTHOR" }
});
      }
    }

    return NextResponse.json({ success: true, doc: updatedDoc });
  } catch (error: unknown) {
    // Memperbaiki error 'any' dengan tipe 'unknown'
    const errorMessage = error instanceof Error ? error.message : "Gagal mengupdate data";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

// 3. DELETE: Menghapus data dan file PDF fisik secara permanen
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const doc = await prisma.document.findUnique({ where: { id: params.id } });
    if (!doc) return NextResponse.json({ error: "Dokumen tidak ditemukan" }, { status: 404 });

    await prisma.documentContributor.deleteMany({
      where: { documentId: params.id }
    });

    await prisma.document.delete({
      where: { id: params.id }
    });

    if (doc.pdfUrl) {
      const filePath = path.join(process.cwd(), "public", doc.pdfUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    // Memperbaiki error 'any' dengan tipe 'unknown'
    const errorMessage = error instanceof Error ? error.message : "Gagal menghapus data";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}