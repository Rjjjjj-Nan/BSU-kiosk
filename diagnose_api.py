import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv('GEMINI_API_KEY')

if not api_key:
    print("❌ NO API KEY FOUND IN .env")
    exit(1)

print(f"✓ API Key loaded: {api_key[:10]}...{api_key[-10:]}")

try:
    client = genai.Client(api_key=api_key)
    print("✓ API client created")
    
    # List available models
    print("\n📋 Available models:")
    all_models = client.models.list()
    for model in all_models:
        print(f"  - {model.name}")
        
except Exception as e:
    print(f"❌ ERROR: {e}")
    print(f"\nTroubleshooting:")
    print("1. Make sure Generative AI API is enabled in Google Cloud")
    print("2. Try creating a NEW API key")
    print("3. Go to: https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com")
