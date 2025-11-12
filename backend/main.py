from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from datetime import timedelta, datetime
import json
import os
from typing import List, Dict, Any

from models import PatientData, ChatMessage, Token, User
from auth import create_access_token, verify_token, ACCESS_TOKEN_EXPIRE_MINUTES

app = FastAPI(title="Patient Chat API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# Simple user store
fake_users_db = {
    "John Smith": {
        "username": "John Smith",
        "disabled": False,
    }
}

# JSON file paths
PATIENT_DATA_FILE = "patient_data.json"
CHATS_DATA_FILE = "chats_data.json"

def authenticate_user(username: str):
    user = fake_users_db.get(username)
    if user:
        return User(**user)
    return None

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token_data = verify_token(credentials.credentials)
    user = authenticate_user(token_data.patient_name)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user

def load_patient_data() -> Dict[str, Any]:
    """Load patient data from JSON file"""
    try:
        with open(PATIENT_DATA_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        # Create sample data if file doesn't exist
        sample_data = {
            "patient_name": "John Smith",
            "discharge_date": "2024-01-15",
            "primary_diagnosis": "Chronic Kidney Disease Stage 3",
            "medications": ["Lisinopril 10mg daily", "Furosemide 20mg twice daily"],
            "dietary_restrictions": "Low sodium (2g/day), fluid restriction (1.5L/day)",
            "follow_up": "Nephrology clinic in 2 weeks",
            "warning_signs": "Swelling, shortness of breath, decreased urine output",
            "discharge_instructions": "Monitor blood pressure daily, weigh yourself daily",
            "chats": {
                "user": [],
                "system": []
            }
        }
        save_patient_data(sample_data)
        return sample_data

def save_patient_data(data: Dict[str, Any]):
    """Save patient data to JSON file"""
    with open(PATIENT_DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def load_chats_data() -> Dict[str, List[Dict[str, str]]]:
    """Load chats data from JSON file"""
    try:
        with open(CHATS_DATA_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        # Initialize empty chats data
        initial_data = {"John Smith": []}
        save_chats_data(initial_data)
        return initial_data

def save_chats_data(data: Dict[str, List[Dict[str, str]]]):
    """Save chats data to JSON file"""
    with open(CHATS_DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def get_chats_for_user(patient_name: str) -> List[Dict[str, str]]:
    """Get all chats for a specific user"""
    chats_data = load_chats_data()
    return chats_data.get(patient_name, [])

def save_chat_for_user(patient_name: str, role: str, message: str):
    """Save a chat message for a specific user"""
    chats_data = load_chats_data()
    
    if patient_name not in chats_data:
        chats_data[patient_name] = []
    
    chat_entry = {
        "role": role,
        "message": message,
        "timestamp": datetime.now().isoformat()
    }
    
    chats_data[patient_name].append(chat_entry)
    save_chats_data(chats_data)

@app.post("/token", response_model=Token)
async def login_for_access_token(user_data: User):
    user = authenticate_user(user_data.username)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/patient/data", response_model=PatientData)
async def get_patient_info(current_user: User = Depends(get_current_user)):
    patient_data = load_patient_data()
    if patient_data.get("patient_name") != current_user.username:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient data not found"
        )
    return patient_data

@app.get("/chats", response_model=List[Dict[str, str]])
async def get_chats(current_user: User = Depends(get_current_user)):
    chats = get_chats_for_user(current_user.username)
    return chats

@app.post("/chats/send")
async def send_chat_message(chat_message: ChatMessage, current_user: User = Depends(get_current_user)):
    # Save user message
    save_chat_for_user(current_user.username, "user", chat_message.message)
    
    # Generate system response
    patient_data = load_patient_data()
    system_response = generate_system_response(chat_message.message, patient_data)
    
    # Save system response
    save_chat_for_user(current_user.username, "system", system_response)
    
    return {
        "status": "success", 
        "message": "Chat message saved",
        "system_response": system_response
    }

def generate_system_response(user_message: str, patient_data: Dict = None) -> str:
    """Generate a system response based on user message and patient data"""
    user_message_lower = user_message.lower()
    
    if any(word in user_message_lower for word in ['medication', 'medicine', 'pill']):
        if patient_data and 'medications' in patient_data:
            meds = ", ".join(patient_data['medications'])
            return f"Your current medications are: {meds}. Please take them as prescribed."
    
    elif any(word in user_message_lower for word in ['diet', 'food', 'eat', 'nutrition']):
        if patient_data and 'dietary_restrictions' in patient_data:
            return f"Your dietary restrictions: {patient_data['dietary_restrictions']}"
    
    elif any(word in user_message_lower for word in ['appointment', 'follow up', 'clinic']):
        if patient_data and 'follow_up' in patient_data:
            return f"Your follow-up: {patient_data['follow_up']}"
    
    elif any(word in user_message_lower for word in ['symptom', 'pain', 'feel', 'unwell']):
        if patient_data and 'warning_signs' in patient_data:
            return f"Warning signs to watch for: {patient_data['warning_signs']}"
    
    elif any(word in user_message_lower for word in ['hello', 'hi', 'hey']):
        return "Hello! I'm here to help with your healthcare questions."
    
    return "Thank you for your message. I've noted your concern."

@app.get("/")
async def root():
    return {"message": "Patient Chat API Server"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)