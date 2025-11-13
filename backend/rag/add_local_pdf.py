import os
import uuid
import chromadb
from dotenv import load_dotenv
from PyPDF2 import PdfReader
from sentence_transformers import SentenceTransformer
from tqdm import tqdm  # progress bar (optional, install via pip install tqdm)

# Load environment variables
load_dotenv()

print("🚀 Starting the PDF ingestion process...",
      os.getenv("CHROMA_API_KEY"),
      os.getenv("CHROMA_TENANT"),
      os.getenv("CHROMA_DATABASE"))

# Initialize Chroma Cloud client
client = chromadb.CloudClient(
    api_key=os.getenv("CHROMA_API_KEY"),
    tenant=os.getenv("CHROMA_TENANT"),
    database=os.getenv("CHROMA_DATABASE")
)

collection = client.get_or_create_collection(name="my_collection")

# Load embedding model
model = SentenceTransformer('all-MiniLM-L6-v2')

# Path to your local PDF
pdf_path = "comprehensive-clinical-nephrology.pdf"

# --- Step 1: Extract text ---
reader = PdfReader(pdf_path)
full_text = ""
for page in reader.pages:
    full_text += page.extract_text() or ""

# --- Step 2: Split into chunks ---
def split_text(text, chunk_size=800):
    return [text[i:i+chunk_size] for i in range(0, len(text), chunk_size)]

chunks = split_text(full_text)
print(f"Total chunks: {len(chunks)}")

# --- Step 3: Generate embeddings ---
embeddings = model.encode(chunks, show_progress_bar=True).tolist()

# --- Step 4: Prepare metadata ---
ids = [str(uuid.uuid4()) for _ in range(len(chunks))]
metadatas = [{"source": os.path.basename(pdf_path), "chunk": i} for i in range(len(chunks))]

# --- Step 5: Add in batches ---
BATCH_SIZE = 300
for i in tqdm(range(0, len(chunks), BATCH_SIZE), desc="Uploading to Chroma"):
    end = i + BATCH_SIZE
    collection.add(
        ids=ids[i:end],
        documents=chunks[i:end],
        metadatas=metadatas[i:end],
        embeddings=embeddings[i:end]
    )

print(f"✅ Successfully uploaded {len(chunks)} chunks from {pdf_path} to ChromaDB.")
