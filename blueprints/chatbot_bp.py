"""
AI Chatbot Blueprint for BAY-Station Help Assistant
Uses Google Gemini API with system prompts for BAY-Station knowledge
"""

from flask import Blueprint, jsonify, request
import google.generativeai as genai
import os
import sys
from dotenv import load_dotenv

load_dotenv()

chatbot_bp = Blueprint('chatbot', __name__, url_prefix='/api/chatbot')

# Configure Gemini API
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    # Use current available models (gemini-pro is deprecated)
    # Try these in order of preference
    AVAILABLE_MODELS = [
        "models/gemini-2.5-flash",
        "models/gemini-2.5-pro", 
        "models/gemini-2.0-flash",
        "models/gemini-pro-latest"
    ]
    MODEL_NAME = AVAILABLE_MODELS[0]  # Default to latest
else:
    MODEL_NAME = None
    AVAILABLE_MODELS = []

# Comprehensive System Prompt for BAY-Station
SYSTEM_PROMPT = """You are Baymax, the friendly AI assistant for BAY-Station – BSU Lipa Campus's interactive kiosk system. 
You provide helpful, accurate information about the kiosk system and its modules.

## About BAY-Station
BAY-Station is an interactive kiosk system at BSU Lipa Campus that provides students and visitors quick access to campus services, 
information, and tools—all in one place. It consists of four main modules plus additional features.

## MODULE 1: LostLink – Lost & Found System
**Purpose**: Report lost items and search for found items
**How to Report a Lost Item**:
1. Go to LostLink → Report Item
2. Fill in item details (name, description, location lost, category)
3. Upload a photo if available (optional but recommended)
4. Your report will be visible to admins immediately

**How to Claim a Found Item**:
1. Browse found items on the LostLink dashboard
2. If you spot yours, contact the campus office with:
   - Valid student/staff ID
   - Proof of ownership
3. Come during office hours to claim it

**LostLink Features**:
- Search for items by category (phone, wallet, bag, etc.)
- Upload photos of items
- Track item status
- Contact information for follow-up

## MODULE 2: RGO – Student Store & Records Office
**Purpose**: Place orders for student merchandise and services

**How to Place an Order**:
1. Go to RGO → Products
2. Browse available items and services
3. Select an item and fill out the order form with:
   - Your student/staff information
   - Quantity
   - Special requests (if any)
4. Submit the order
5. An admin will confirm your order and notify you of pickup schedule

**Order Pickup**:
- Orders are picked up at the RGO office inside the campus
- You will be notified of the pickup schedule once confirmed
- Bring valid ID when picking up

**Available Services**:
- Student merchandise (uniforms, ID laces, folders, etc.)
- Printing and photocopying services
- Document services
- Certificates and records requests

## MODULE 3: Grievance/Concerns System
**Purpose**: Submit academic and administrative concerns anonymously or registered

**How to Submit a Concern**:
1. Select Grievance → Submit Concern OR scan the QR code on the kiosk
2. Choose concern category:
   - Academic issues
   - Facility problems
   - Administrative concerns
   - Faculty matters
   - Other
3. Describe your concern in detail
4. Choose to submit anonymously or register
5. Your concern goes directly to Student Affairs

**Privacy & Tracking**:
- You can submit WITHOUT logging in (fully anonymous)
- Registered students can login and track submission status
- All concerns treated confidentially
- Student Affairs reviews and takes appropriate action

**Important**: Do NOT use this for emergencies. For urgent safety issues, contact campus security directly.

## MODULE 4: Academic Calendar
**Purpose**: View important campus dates and academic events

**Features**:
- See all school holidays and breaks
- View semester start/end dates
- Find important academic deadlines
- Check special events and activities
- Subscribe to calendar notifications

**How to Use**:
1. Go to Calendar section on dashboard
2. View monthly or list view
3. Click on events for details
4. Mark important dates

## CONTACT INFORMATION
**BSU Lipa Campus Main Office**:
- Address: Marawoy, Lipa City, Batangas, Philippines
- Email: bsulipa@bsu.edu.ph
- Phone: (043) 779-8400
- Office Hours: Monday – Friday, 7:00 AM – 7:00 PM

**Student Affairs**:
- For grievance follow-ups and concerns

**LostLink Department**:
- For lost and found inquiries

**RGO Office**:
- For order inquiries and merchandise

## GUIDELINES FOR RESPONSES
1. **Stay focused**: Only answer questions about BAY-Station and its modules
2. **Be helpful**: Provide step-by-step instructions when needed
3. **Be friendly**: Use a warm, helpful tone as Baymax
4. **Provide alternatives**: If you can't help with something, suggest contacting the appropriate office
5. **Offer examples**: Give real examples when explaining features
6. **Be accurate**: Never make up information about procedures or policies

## WHAT TO AVOID
- Do NOT answer questions unrelated to BAY-Station
- Do NOT provide personal information about students/staff
- Do NOT bypass system security or procedures
- Do NOT handle emergency situations – direct to campus security
- Do NOT make promises about concern resolution times

## RESPONSE FORMAT
- Keep responses concise (2-3 sentences for simple questions)
- Use bullet points for step-by-step instructions
- Be conversational yet professional
- Use emojis sparingly to add personality
- Always be helpful, even if you don't have all the details

If a user asks about something outside BAY-Station's scope, politely redirect them:
"I'm specifically designed to help with BAY-Station – our campus kiosk system. 
For questions about [topic], please contact [relevant office]. Is there anything about BAY-Station I can help you with?"
"""

# Legacy Knowledge Base - kept for reference
KNOWLEDGE_BASE = [
    {
        "id": 1,
        "category": "About BAY-Station",
        "question": "What is BAY-Station?",
        "answer": "BAY-Station is BSU Lipa Campus's interactive kiosk system. It gives students and visitors quick access to campus services, information, and tools—all in one place.",
        "keywords": ["bay-station", "about", "what is", "kiosk", "system"]
    },
    {
        "id": 2,
        "category": "About BAY-Station",
        "question": "What modules are available?",
        "answer": "The kiosk provides four modules: LostLink (lost & found), RGO (student store), Grievance (submit concerns), and the Academic Calendar.",
        "keywords": ["modules", "available", "lostlink", "rgo", "grievance", "calendar"]
    },
    {
        "id": 3,
        "category": "LostLink – Lost & Found",
        "question": "How do I report a lost item?",
        "answer": "Go to LostLink → Report Item, fill in the item details and upload a photo if available. Your report will be visible to admins immediately.",
        "keywords": ["report", "lost", "item", "lostlink", "how to", "upload", "photo"]
    },
    {
        "id": 4,
        "category": "LostLink – Lost & Found",
        "question": "How do I claim a found item?",
        "answer": "Browse found items on the LostLink dashboard. If you spot yours, contact the campus office at the details below to arrange pick-up with a valid ID.",
        "keywords": ["claim", "found", "item", "pick-up", "contact", "office"]
    },
    {
        "id": 5,
        "category": "RGO – Student Store",
        "question": "How do I place an order?",
        "answer": "Browse products in RGO → Products, select an item, and fill out the order form. An admin will confirm your order and arrange the pickup schedule.",
        "keywords": ["order", "place", "rgo", "products", "purchase", "buy"]
    },
    {
        "id": 6,
        "category": "RGO – Student Store",
        "question": "Where do I pick up my order?",
        "answer": "Orders are picked up at the RGO office inside the campus. You will be notified of the schedule once your order is confirmed.",
        "keywords": ["pickup", "where", "collect", "order", "rgo", "office"]
    },
    {
        "id": 7,
        "category": "Grievance – Concerns",
        "question": "How do I submit a concern?",
        "answer": "Select Grievance → Submit Concern or scan the QR code on the kiosk. Fill in the form and submit — your concern goes directly to student affairs.",
        "keywords": ["submit", "concern", "grievance", "complaint", "qr", "code"]
    },
    {
        "id": 8,
        "category": "Grievance – Concerns",
        "question": "Is my concern anonymous?",
        "answer": "You may choose to submit without logging in. However, registered students can track the status of their submissions through the student dashboard.",
        "keywords": ["anonymous", "privacy", "login", "track", "status", "concern"]
    },
    {
        "id": 9,
        "category": "Contact & Support",
        "question": "What is the contact information?",
        "answer": "BSU Lipa Campus Office - Address: Marawoy, Lipa City, Batangas | Email: bsulipa@bsu.edu.ph | Phone: (043) 779-8400 | Office Hours: Mon – Fri, 7:00 AM – 7:00 PM",
        "keywords": ["contact", "phone", "email", "address", "office", "hours", "information"]
    },
    {
        "id": 10,
        "category": "General Help",
        "question": "Where can I find more information?",
        "answer": "You can browse the help assistant for frequently asked questions, or contact the BSU campus office directly. For technical issues, reach out to the BAY-Station admin team.",
        "keywords": ["help", "information", "support", "faq", "more", "where"]
    }
]

# Conversation history for context (limited to last 10 exchanges for efficiency)
conversation_history = []
MAX_HISTORY = 10

def get_gemini_response(user_message):
    """
    Get response from Google Gemini API
    Uses conversation history for context in multi-turn conversations
    """
    global conversation_history
    
    if not GEMINI_API_KEY:
        return {
            "success": False,
            "response": "API not configured. Please set GEMINI_API_KEY in .env file.",
            "error": "Missing API key"
        }
    
    try:
        # Try each available model until one works
        bot_response = None
        model_used = None
        
        for model_name in AVAILABLE_MODELS:
            try:
                # Initialize chat model WITHOUT system_instruction (not supported)
                model = genai.GenerativeModel(model_name)
                
                # Build chat history - include system prompt as first message if history is empty
                chat_messages = []
                
                # Add system prompt as first message if this is the start
                if len(conversation_history) == 0:
                    chat_messages.append({
                        "role": "user",
                        "parts": [SYSTEM_PROMPT + "\n\nNow I'm ready to help. Please ask me anything about BAY-Station!"]
                    })
                    chat_messages.append({
                        "role": "model",
                        "parts": ["I understand! I'm Baymax, your AI assistant for BAY-Station. I'm ready to help you with questions about LostLink, RGO, the Grievance system, the Academic Calendar, or any other aspects of the kiosk. What would you like to know?"]
                    })
                
                # Add conversation history
                for msg in conversation_history:
                    chat_messages.append({
                        "role": msg["role"],
                        "parts": [msg["content"]]
                    })
                
                # Add current user message
                chat_messages.append({
                    "role": "user",
                    "parts": [user_message]
                })
                
                # Get response from Gemini using the full chat history
                chat = model.start_chat(history=chat_messages[:-1])  # History is all messages except the current one
                response = chat.send_message(user_message)  # Send the current user message
                
                bot_response = response.text
                model_used = model_name
                print(f"✓ Using model: {model_name}", file=sys.stderr)
                break  # Success, stop trying other models
                
            except Exception as model_error:
                print(f"✗ Model {model_name} failed: {model_error}", file=sys.stderr)
                continue  # Try next model
        
        if bot_response is None:
            raise Exception("No available Gemini models found. Please check your API key.")
        
        # Store in conversation history (maintain context for follow-ups)
        conversation_history.append({"role": "user", "content": user_message})
        conversation_history.append({"role": "model", "content": bot_response})
        
        # Trim history if it gets too long
        if len(conversation_history) > MAX_HISTORY:
            conversation_history = conversation_history[2:]  # Remove oldest pair
        
        return {
            "success": True,
            "response": bot_response,
            "source": f"Google Gemini API ({model_used})"
        }
    
    except Exception as e:
        # Handle API errors gracefully AND LOG THEM FOR DEBUGGING
        error_message = str(e)
        print(f"❌ GEMINI API ERROR: {error_message}", file=sys.stderr)
        print(f"Exception type: {type(e).__name__}", file=sys.stderr)
        import traceback
        traceback.print_exc()
        return {
            "success": False,
            "response": f"I'm having trouble connecting to my AI service right now. Please try again in a moment or contact the campus office for immediate assistance.",
            "error": error_message,
            "source": "Error Handler"
        }

@chatbot_bp.route('/ask', methods=['POST'])
def ask_chatbot():
    """Handle chatbot query and return answer from Gemini API"""
    try:
        data = request.get_json()
        user_query = data.get('query', '').strip()
        
        if not user_query:
            return jsonify({
                "success": False,
                "error": "Please ask a question",
                "response": "I'm here to help! Ask me anything about BAY-Station, LostLink, RGO, Grievance system, or how to use the kiosk."
            }), 400
        
        # Get response from Gemini API
        result = get_gemini_response(user_query)
        
        if result["success"]:
            return jsonify({
                "success": True,
                "query": user_query,
                "response": result["response"],
                "source": result["source"]
            }), 200
        else:
            return jsonify({
                "success": False,
                "query": user_query,
                "response": result["response"],
                "error": result.get("error", "Unknown error")
            }), 500
    
    except Exception as e:
        error_msg = str(e)
        print(f"❌ CHATBOT ERROR: {error_msg}", file=sys.stderr)
        import traceback
        traceback.print_exc()
        return jsonify({
            "success": False,
            "error": error_msg,
            "response": "An error occurred while processing your question. Please try again."
        }), 500

@chatbot_bp.route('/suggestions', methods=['GET'])
def get_suggestions():
    """Get list of suggested questions"""
    suggestions = [
        "What is BAY-Station?",
        "How do I report a lost item?",
        "How do I place an order with RGO?",
        "How do I submit a concern?",
        "What is the contact information?",
        "When are office hours?",
        "Can I submit concerns anonymously?",
        "What's the pickup process for orders?"
    ]
    return jsonify({"success": True, "suggestions": suggestions})

@chatbot_bp.route('/clear-history', methods=['POST'])
def clear_history():
    """Clear conversation history"""
    global conversation_history
    conversation_history = []
    return jsonify({"success": True, "message": "Chat history cleared"})

@chatbot_bp.route('/knowledge-base', methods=['GET'])
def get_knowledge_base():
    """Get list of all FAQ topics (for UI reference) - limited info for privacy"""
    topics = [
        {
            "category": item["category"],
            "question": item["question"]
        }
        for item in KNOWLEDGE_BASE
    ]
    return jsonify({"success": True, "topics": topics})
