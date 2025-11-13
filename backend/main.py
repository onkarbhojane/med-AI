from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from datetime import timedelta, datetime
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from chroma_connection import get_chroma_collection
import google.generativeai as genai
import json, os, re
from typing import List, Dict, Any
from dotenv import load_dotenv

from models import PatientData, ChatMessage, Token, User
from auth import create_access_token, verify_token, ACCESS_TOKEN_EXPIRE_MINUTES

# -------------------- App Setup --------------------
load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI(title="Patient Chat API with Gemini Agents", version="2.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()
model = SentenceTransformer("all-MiniLM-L6-v2")

# -------------------- User System --------------------
fake_users_db = {"John Smith": {"username": "John Smith", "disabled": False}}

PATIENT_DATA_FILE = "patient_data.json"
CHATS_DATA_FILE = "chats_data.json"


def authenticate_user(username: str):
    user = fake_users_db.get(username)
    return User(**user) if user else None


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token_data = verify_token(credentials.credentials)
    user = authenticate_user(token_data.patient_name)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    return user


def load_patient_data() -> Dict[str, Any]:
    try:
        with open(PATIENT_DATA_FILE, "r") as f:
            return json.load(f)
    except FileNotFoundError:
        sample = {
            "patient_name": "John Smith",
            "discharge_date": "2024-01-15",
            "primary_diagnosis": "Chronic Kidney Disease Stage 3",
            "medications": ["Lisinopril 10mg daily", "Furosemide 20mg twice daily"],
            "dietary_restrictions": "Low sodium (2g/day), fluid restriction (1.5L/day)",
            "follow_up": "Nephrology clinic in 2 weeks",
            "warning_signs": "Swelling, shortness of breath, decreased urine output",
            "discharge_instructions": "Monitor blood pressure daily, weigh yourself daily",
        }
        with open(PATIENT_DATA_FILE, "w") as f:
            json.dump(sample, f, indent=2)
        return sample


def load_chats() -> Dict[str, List[Dict[str, str]]]:
    try:
        with open(CHATS_DATA_FILE, "r") as f:
            return json.load(f)
    except FileNotFoundError:
        base = {"John Smith": []}
        with open(CHATS_DATA_FILE, "w") as f:
            json.dump(base, f, indent=2)
        return base


def save_chats(data: Dict[str, List[Dict[str, str]]]):
    with open(CHATS_DATA_FILE, "w") as f:
        json.dump(data, f, indent=2)


def save_chat(patient: str, role: str, msg: str, handled_by: str = None):
    """Save chat message with role, message, and agent (if system)."""
    chats = load_chats()
    if patient not in chats:
        chats[patient] = []
    entry = {
        "role": role,
        "message": msg,
        "timestamp": datetime.now().isoformat(),
    }
    if handled_by:
        entry["handled_by"] = handled_by
    chats[patient].append(entry)
    save_chats(chats)


# -------------------- Auth Routes --------------------
@app.post("/token", response_model=Token)
async def login_for_access_token(user_data: User):
    user = authenticate_user(user_data.username)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect username")
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    token = create_access_token(data={"sub": user.username}, expires_delta=access_token_expires)
    return {"access_token": token, "token_type": "bearer"}


@app.get("/patient/data", response_model=PatientData)
async def get_patient_info(current_user: User = Depends(get_current_user)):
    data = load_patient_data()
    if data.get("patient_name") != current_user.username:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return data


@app.get("/chats", response_model=List[Dict[str, str]])
async def get_chats(current_user: User = Depends(get_current_user)):
    return load_chats().get(current_user.username, [])


# -------------------- Gemini Agent Logic --------------------
def coordinator_agent_llm(user_message: str) -> str:
    """Gemini decides which agent should handle the message."""
    system_prompt = """
    You are the coordinator AI for a hospital chatbot.
    Your job: decide which agent should handle the user's message.
    Return strictly JSON:
    - {"agent": "receptionist"} for general queries (report, medication, diet, follow-up)
    - {"agent": "clinical"} for symptoms, pain, emergencies, or medical issues.
    """

    try:
        response = genai.GenerativeModel("gemini-2.0-flash").generate_content(
            [system_prompt, f"User: {user_message}"]
        )
        raw_output = response.text.strip()
        print("Coordinator raw response:", raw_output)

        cleaned = re.sub(r"```(?:json)?|```", "", raw_output, flags=re.IGNORECASE).strip()
        match = re.search(r"\{.*?\}", cleaned, re.DOTALL)
        if match:
            parsed = json.loads(match.group(0))
        else:
            raise ValueError("No valid JSON found")

        agent = parsed.get("agent", "receptionist").lower()
        if agent not in ["receptionist", "clinical"]:
            agent = "receptionist"
        print("✅ Coordinator parsed agent:", agent)
        return agent

    except Exception as e:
        print(f"⚠️ Coordinator error: {e}")
        return "receptionist"


def receptionist_agent_llm(message: str, patient_data: Dict) -> str:
    """Receptionist agent uses patient record context."""
    context = json.dumps(patient_data, indent=2)
    system_prompt = f"""
    You are a polite hospital receptionist assistant.
    Use the patient's record below to answer general queries (appointments, diet, medication, etc.).
    Never give medical advice.
    Patient Record:
    {context}
    """
    response = genai.GenerativeModel("gemini-2.0-flash").generate_content(
        [system_prompt, f"Patient: {message}"]
    )
    return response.text.strip()


def clinical_agent_llm(message: str, col) -> str:
    """Clinical agent uses RAG (Chroma) + Gemini to summarize treatment-related information only."""
    try:
        query_embedding = model.encode([message]).tolist()
        results = col.query(query_embeddings=query_embedding, n_results=5)

        chunks = results.get("documents", [[]])[0]
        if not chunks:
            chunks = ["No treatment-related content found in the RAG knowledge base."]

        print("\n================= 🧠 Retrieved RAG Chunks =================")
        for i, chunk in enumerate(chunks, start=1):
            print(f"\nChunk {i}:\n{chunk[:600]}")
        print("===========================================================\n")

        context_text = "\n\n".join(chunks)
        system_prompt = f"""
        You are a **clinical summarization AI assistant**. 
        Use only the provided context to answer.

        Rules:
        - Extract and summarize *treatment-related* information only.
        - If no treatment info is present, respond with:
          "No treatment-related details were found in the available data."
        - Do not diagnose, speculate, or give advice.
        - Format your response in clear bullet points or concise paragraphs.
        - Always end with:
          "I am an AI assistant and cannot provide medical advice. Please consult with a doctor for proper evaluation."

        **RAG Context:**
        ---
        {context_text[:2000]}
        ---
        """

        response = genai.GenerativeModel("gemini-2.0-flash").generate_content(
            [system_prompt, f"Patient Query: {message}"]
        )
        final_text = response.text.strip()

        disclaimer = "I am an AI assistant and cannot provide medical advice. Please consult with a doctor"
        if disclaimer.lower() not in final_text.lower():
            final_text += f"\n\n{disclaimer} for proper evaluation."

        print("\n✅ Clinical Agent Final Response:\n", final_text)
        return final_text

    except Exception as e:
        print(f"⚠️ Clinical Agent Error: {e}")
        return (
            "I am an AI assistant and cannot provide medical advice. "
            "Please consult with a doctor or healthcare provider about your symptoms."
        )


# -------------------- Chat Endpoint --------------------
@app.post("/chats/send")
async def send_chat_message(
    chat_message: ChatMessage,
    current_user: User = Depends(get_current_user),
    col=Depends(get_chroma_collection),
):
    """Handles incoming chat message using Gemini + Chroma agents."""
    user_text = chat_message.message
    save_chat(current_user.username, "user", user_text)

    agent = coordinator_agent_llm(user_text)
    patient_data = load_patient_data()
    print(f"Coordinator assigned agent: {agent}")

    if agent == "receptionist":
        response = receptionist_agent_llm(user_text, patient_data)
        print("Receptionist response generated.")
    else:
        response = clinical_agent_llm(user_text, col)
        print("Clinical response generated.")

    # Save system response with handled_by field
    save_chat(current_user.username, "system", response, handled_by=agent)

    return {
        "status": "success",
        "role": agent,
        "system_response": response,
    }


# -------------------- Health Check --------------------
@app.get("/")
async def root():
    return {"message": "Gemini Multi-Agent Chat API running"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


# -------------------- Run --------------------
if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
