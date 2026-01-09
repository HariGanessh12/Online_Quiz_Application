import requests
import json

API_URL = "https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta"
headers = {
    "Authorization": "Bearer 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",
    "Content-Type": "application/json"
}

# Chat-style prompt for Zephyr model
prompt = (
    "<|system|>\nYou are a helpful assistant that generates quiz questions.\n"
    "<|user|>\nGenerate 3 multiple choice questions about space. Each question should have 4 options labeled A, B, C, and D, "
    "and clearly mention the correct answer. Format them nicely.\n"
    "<|assistant|>\n"
)

payload = {
    "inputs": prompt,
    "parameters": {
        "max_new_tokens": 300,
        "temperature": 0.7,
        "top_p": 0.9,
        "do_sample": True
    }
}

response = requests.post(API_URL, headers=headers, json=payload)

# Output the results
print("Status Code:", response.status_code)
if response.status_code == 200:
    data = response.json()
    generated_text = data[0]["generated_text"]
    # Print only the assistant's reply (after <|assistant|>)
    assistant_reply = generated_text.split("<|assistant|>")[-1].strip()
    print("\nGenerated Questions:\n")
    print(assistant_reply)
else:
    print("Error:", response.text)
