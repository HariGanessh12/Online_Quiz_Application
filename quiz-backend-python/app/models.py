from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base
from sqlalchemy.dialects.sqlite import JSON

Base = declarative_base()

class Folder(Base):
    __tablename__ = "folders"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)

    questions = relationship("Question", back_populates="folder", cascade="all, delete")

    def __repr__(self):
        return f"<Folder(id={self.id}, name='{self.name}')>"

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    question_text = Column(String, index=True, nullable=False)
    options = Column(JSON, nullable=False)
    answer = Column(String, nullable=False)
    folder_id = Column(Integer, ForeignKey("folders.id"), nullable=False)

    folder = relationship("Folder", back_populates="questions")

    def __repr__(self):
        return f"<Question(id={self.id}, folder_id={self.folder_id})>"
