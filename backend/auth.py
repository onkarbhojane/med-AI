from jose import JWTError, jwt
from datetime import datetime, timedelta
from fastapi import HTTPException, status
from models import TokenData  # ADD THIS IMPORT

# Secret key for JWT - in production, use a proper secret key
SECRET_KEY = "onkar"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        patient_name: str = payload.get("sub")
        if patient_name is None:
            raise credentials_exception
        token_data = TokenData(patient_name=patient_name)
        return token_data
    except JWTError:
        raise credentials_exception