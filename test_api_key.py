import google.genai as genai
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv('GEMINI_API_KEY')
print(f"Key loaded: {api_key[:20] if api_key else 'NOT FOUND'}...")

try:
    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model="models/gemini-2.5-flash",
        contents="hello"
    )
    print("✓ API KEY WORKS!")
except Exception as e:
    print(f"✗ ERROR: {e}")