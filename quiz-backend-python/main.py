from fastapi import FastAPI, HTTPException, Depends, Path
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import requests
import json
from sqlalchemy.orm import Session
from typing import List
import re
from app.database import SessionLocal, engine
from app import crud, models, schemas

# Load environment variables
load_dotenv()

# Initialize the database
models.Base.metadata.create_all(bind=engine)

# Create FastAPI app instance
app = FastAPI()

# Enable CORS (adjust for production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Hugging Face API key
HUGGINGFACE_API_KEY = os.getenv("HUGGINGFACE_API_KEY")
if not HUGGINGFACE_API_KEY:
    raise Exception("HUGGINGFACE_API_KEY not set in environment variables")

HEADERS = {
    "Authorization": f"Bearer {HUGGINGFACE_API_KEY}"
}

# Dependency: get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ---------------------- AI Quiz Generator ----------------------

from pydantic import BaseModel

class QuizGenerateRequest(BaseModel):
    topic: str
    difficulty: str = "medium"
    numQuestions: int = 5

@app.post("/generate")
async def generate_quiz(payload: QuizGenerateRequest):
    topic = payload.topic
    difficulty = payload.difficulty
    num_questions = payload.numQuestions

    prompt = f"""
Generate {num_questions} multiple choice questions about {topic} with {difficulty} difficulty.

Each question must have:
- 4 options (without letters), like ["Option1", "Option2", "Option3", "Option4"]
- The correct answer letter (A, B, C, or D)
- The answer text (the correct option)
- A brief explanation of the correct answer

Return ONLY a valid JSON array in this format (NO extra text):

[
  {{
    "question_text": "Question text here",
    "options": ["Option1", "Option2", "Option3", "Option4"],
    "answer": "A",
    "answer_text": "Option1",
    "explanation": "Explanation of the correct answer."
  }}
]

Use simple language suitable for students.
Respond ONLY with a valid JSON array. Do not include any explanation, prefix, markdown, or commentary.

    """

    HF_MODEL = "HuggingFaceH4/zephyr-7b-beta"
    API_URL = f"https://api-inference.huggingface.co/models/{HF_MODEL}"

    payload = {
        "inputs": prompt,
        "parameters": {
            "max_new_tokens": 1024,
            "temperature": 0.7,
            "do_sample": True
        }
    }

    response = requests.post(API_URL, headers=HEADERS, json=payload)

    if response.status_code != 200:
        print("Hugging Face API error:", response.text)
        raise HTTPException(status_code=500, detail="Failed to get a valid response from Hugging Face API")

    data = response.json()
    print("HF response data:", data)

    generated_text = data[0].get("generated_text", "").strip()

    # Extract only the JSON array using regex
    try:
    # Try to extract the largest JSON array in the response
        matches = re.findall(r"\[\s*{.*?}\s*\]", generated_text, re.DOTALL)
        if not matches:
            print("No valid JSON array found in generated text.")
            raise HTTPException(status_code=500, detail="Invalid response format from AI")

        for match in matches:
            try:
                json_array = json.loads(match)
                break  # Stop after first valid JSON array
            except Exception:
                continue
        else:
            raise HTTPException(status_code=500, detail="Failed to parse any valid JSON array.")

    except Exception as e:
        print("Error parsing JSON:", e)
        raise HTTPException(status_code=500, detail="Invalid JSON format from AI")

    except Exception as e:
        print("Error parsing JSON:", e)
        raise HTTPException(status_code=500, detail="Invalid JSON format from AI")

    formatted = [
        {
            "question": q["question_text"],
            "options": q["options"],
            "answer": q["answer_text"]
        } for q in json_array
    ]

    return {"questions": formatted}
# ---------------------- Folder & Question Management ----------------------

@app.get("/api/folders", response_model=schemas.FolderListResponse)
async def get_folders(db: Session = Depends(get_db)):
    folders = crud.get_folders(db)
    return {"folders": folders}

@app.post("/api/folders/create", status_code=201)
async def create_folder(folder: schemas.FolderCreate, db: Session = Depends(get_db)):
    existing = crud.get_folder_by_name(db, folder.name)
    if existing:
        raise HTTPException(status_code=400, detail="Folder already exists.")
    db_folder = crud.create_folder(db, name=folder.name)
    return {"message": "Folder created successfully."}

@app.post("/api/folders/{folder_name}/add_questions", status_code=201)
async def add_questions_to_folder(
    folder_name: str = Path(..., description="Name of the folder"),
    questions: List[schemas.QuestionCreate] = None,
    db: Session = Depends(get_db)
):
    folder = crud.get_folder_by_name(db, folder_name)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder does not exist.")

    if not questions or not isinstance(questions, list):
        raise HTTPException(status_code=400, detail="Questions must be provided as a list.")

    for q in questions:
        if len(q.options) != 4:
            raise HTTPException(status_code=400, detail="Each question must have exactly 4 options.")
        if q.answer not in q.options:
            raise HTTPException(status_code=400, detail="The answer must be one of the provided options.")

        crud.add_question_to_folder(
            db,
            folder_id=folder.id,
            question_text=q.question_text,
            options=q.options,
            answer=q.answer
        )

    return {"message": f"Questions added to folder '{folder_name}'."}

@app.post("/api/folders/{folder_name}/add_question", status_code=201)
async def add_single_question_to_folder(
    folder_name: str = Path(..., description="Name of the folder"),
    question: schemas.QuestionCreate = None,
    db: Session = Depends(get_db)
):
    folder = crud.get_folder_by_name(db, folder_name)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder does not exist.")

    if len(question.options) != 4:
        raise HTTPException(status_code=400, detail="Each question must have exactly 4 options.")

    if question.answer not in question.options:
        raise HTTPException(status_code=400, detail="The answer must be one of the provided options.")

    crud.add_question_to_folder(
        db,
        folder_id=folder.id,
        question_text=question.question_text,
        options=question.options,
        answer=question.answer
    )

    return {"message": f"Question added to folder '{folder_name}'."}

@app.post("/api/folders/{folder_name}/update")
async def update_folder_questions(
    folder_name: str = Path(..., description="Name of the folder"),
    questions: List[schemas.QuestionCreate] = None,
    db: Session = Depends(get_db)
):
    folder = crud.get_folder_by_name(db, folder_name)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder does not exist.")

    if not questions or not isinstance(questions, list):
        raise HTTPException(status_code=400, detail="Questions must be provided as a list.")

    db.query(models.Question).filter(models.Question.folder_id == folder.id).delete()
    db.commit()

    for q in questions:
        if len(q.options) != 4:
            raise HTTPException(status_code=400, detail="Each question must have exactly 4 options.")
        if q.answer not in q.options:
            raise HTTPException(status_code=400, detail="The answer must be one of the provided options.")

        crud.add_question_to_folder(
            db,
            folder_id=folder.id,
            question_text=q.question_text,
            options=q.options,
            answer=q.answer
        )

    return {"message": f"Folder '{folder_name}' updated."}

@app.put("/api/folders/{folder_name}/rename")
async def rename_folder(
    folder_name: str = Path(..., description="Original folder name"),
    folder: schemas.FolderCreate = None,
    db: Session = Depends(get_db)
):
    existing_folder = crud.get_folder_by_name(db, folder_name)
    if not existing_folder:
        raise HTTPException(status_code=404, detail="Original folder not found.")

    if crud.get_folder_by_name(db, folder.name):
        raise HTTPException(status_code=400, detail="New folder name already exists.")

    crud.rename_folder(db, existing_folder, folder.name)
    return {"message": f"Folder renamed to '{folder.name}'."}

@app.delete("/api/folders/{folder_name}")
async def delete_folder(
    folder_name: str = Path(..., description="Name of the folder"),
    db: Session = Depends(get_db)
):
    folder = crud.get_folder_by_name(db, folder_name)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found.")

    crud.delete_folder(db, folder)
    return {"message": f"Folder '{folder_name}' deleted successfully."}

@app.get("/api/folders/{folder_name}/questions", response_model=schemas.QuestionListResponse)
async def get_questions_in_folder(
    folder_name: str = Path(..., description="Name of the folder"),
    db: Session = Depends(get_db)
):
    folder = crud.get_folder_by_name(db, folder_name)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder does not exist.")

    questions = crud.get_questions_by_folder(db, folder.id)
    return {"questions": questions}
