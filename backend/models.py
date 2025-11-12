from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class PatientData(BaseModel):
    patient_name: str
    discharge_date: str
    primary_diagnosis: str
    medications: List[str]
    dietary_restrictions: str
    follow_up: str
    warning_signs: str
    discharge_instructions: str
    chats: Dict[str, List[Dict[str, str]]]

class ChatMessage(BaseModel):
    message: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    patient_name: Optional[str] = None

class User(BaseModel):
    username: str
    disabled: Optional[bool] = None