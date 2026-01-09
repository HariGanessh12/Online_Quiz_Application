from sqlalchemy.orm import Session
from app import models

# Function to create a folder
def create_folder(db: Session, name: str):
    db_folder = models.Folder(name=name)
    db.add(db_folder)
    db.commit()
    db.refresh(db_folder)
    return db_folder

# Function to get a folder by name
def get_folder_by_name(db: Session, name: str):
    return db.query(models.Folder).filter(models.Folder.name == name).first()

# Function to get all folders
def get_folders(db: Session):
    return db.query(models.Folder).all()

# Function to add question to a folder
def add_question_to_folder(db: Session, folder_id: int, question_text: str, options: list, answer: str):
    db_question = models.Question(
        folder_id=folder_id,
        question_text=question_text,
        options=options,
        answer=answer
    )
    db.add(db_question)
    db.commit()
    db.refresh(db_question)
    return db_question

# Function to get questions by folder id
def get_questions_by_folder(db: Session, folder_id: int):
    return db.query(models.Question).filter(models.Question.folder_id == folder_id).all()

# Function to rename a folder
def rename_folder(db: Session, existing_folder, new_name: str):
    existing_folder.name = new_name
    db.commit()

# Function to delete a folder
def delete_folder(db: Session, folder):
    db.delete(folder)
    db.commit()
