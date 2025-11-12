import json
import sqlite3
from typing import List, Dict, Any
import os

# Initialize SQLite database
def init_db():
    conn = sqlite3.connect('patient_chats.db')
    cursor = conn.cursor()
    
    # Create chats table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS chats (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_name TEXT NOT NULL,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()

def get_db_connection():
    conn = sqlite3.connect('patient_chats.db')
    conn.row_factory = sqlite3.Row
    return conn

# Load patient data from JSON
def load_patient_data():
    try:
        with open('patient_data.json', 'r') as f:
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
            "chats": {"user": "", "system": ""}
        }
        with open('patient_data.json', 'w') as f:
            json.dump(sample_data, f, indent=2)
        return sample_data

def get_patient_data(patient_name: str):
    data = load_patient_data()
    if data.get("patient_name") == patient_name:
        return data
    return None

def get_chats_from_db(patient_name: str) -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT role, message, timestamp 
        FROM chats 
        WHERE patient_name = ? 
        ORDER BY timestamp
    ''', (patient_name,))
    
    chats = cursor.fetchall()
    conn.close()
    
    return [dict(chat) for chat in chats]

def save_chat_to_db(patient_name: str, role: str, message: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO chats (patient_name, role, message)
        VALUES (?, ?, ?)
    ''', (patient_name, role, message))
    
    conn.commit()
    conn.close()

# Initialize database on import
init_db()