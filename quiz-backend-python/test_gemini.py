import google.generativeai as genai

# Set your actual API key
genai.configure(api_key="AIzaSyAofvGFFPOh2ATxkXfsF91dXLbAE19j-hU")

# Use a valid model from your list
model = genai.GenerativeModel(model_name="models/gemini-1.5-pro-latest")

response = model.generate_content("Say hello in pirate language.")
print(response.text)
