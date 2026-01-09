from pydantic import BaseModel
from typing import List

class QuestionBase(BaseModel):
    question_text: str
    options: List[str]  # Always a list of options
    answer: str

    class Config:
        from_attributes = True  # Allows ORM mode for reading from SQLAlchemy models

class QuestionCreate(QuestionBase):
    pass  # Same fields as QuestionBase for creation

class FolderBase(BaseModel):
    name: str

    class Config:
        from_attributes = True

class FolderCreate(FolderBase):
    pass

class Folder(FolderBase):
    id: int
    questions: List[QuestionBase] = []

    class Config:
        from_attributes = True
class FolderListResponse(BaseModel):
    folders: List[Folder]
class QuestionListResponse(BaseModel):
    questions: List[QuestionBase]