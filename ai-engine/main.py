from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer

# Inisialisasi aplikasi FastAPI
app = FastAPI(title="LibraryOS AI Engine", version="1.0.0")

# Memuat model NLP. 
# all-MiniLM-L6-v2 dipilih karena sangat ringan, cepat, dan menghasilkan vektor 384 dimensi
print("Memuat model NLP, mohon tunggu...")
model = SentenceTransformer('all-MiniLM-L6-v2')
print("Model berhasil dimuat!")

# Skema data yang diharapkan masuk (JSON)
class TextRequest(BaseModel):
    text: str

# Endpoint utama untuk mengubah teks menjadi vektor (Embedding)
@app.post("/embed")
async def generate_embedding(request: TextRequest):
    if not request.text or len(request.text.strip()) == 0:
        raise HTTPException(status_code=400, detail="Teks tidak boleh kosong")
    
    try:
        # Proses encoding teks menjadi vektor
        embedding = model.encode(request.text)
        
        # FastAPI otomatis mengubah numpy array menjadi format list JSON
        return {
            "embedding": embedding.tolist(),
            "dimensions": len(embedding)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan pada AI Engine: {str(e)}")

# Endpoint sederhana untuk mengecek apakah server menyala
@app.get("/")
async def root():
    return {"message": "AI Engine LibraryOS Berjalan Normal"}