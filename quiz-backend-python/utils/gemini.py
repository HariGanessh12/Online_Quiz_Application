import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

model = genai.GenerativeModel("gemini-pro")

def generate_quiz(topic):
    prompt = f"Generate 5 multiple-choice quiz questions on the topic '{topic}' in JSON format with fields: question, options (A-D), and correct_answer."
    
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print("Gemini API error:", e)
        return None
