"""
AI Chatbot Blueprint for BAY-Station Help Assistant
Uses Google Gemini API with system prompts for BAY-Station knowledge
"""

from flask import Blueprint, jsonify, request
from google import genai
from google.genai import types
import os
import sys
from dotenv import load_dotenv
from extension import db
import re

load_dotenv()

chatbot_bp = Blueprint('chatbot', __name__, url_prefix='/api/chatbot')

# Configure Gemini API
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

if GEMINI_API_KEY:
    # Use current available models (gemini-pro is deprecated)
    # Try these in order of preference
    AVAILABLE_MODELS = [
        "gemini-3-flash",
        "gemini-2.5-flash",
        "gemini-1.5-flash",
        "gemini-1.5-pro",
        "gemini-2.0-flash"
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
        "keywords": ["bay-station", "about", "what is", "kiosk", "system"],
        "context": "general"
    },
    {
        "id": 2,
        "category": "About BAY-Station",
        "question": "What modules are available?",
        "answer": "The kiosk provides four modules: LostLink (lost & found), RGO (student store), Grievance (submit concerns), and the Academic Calendar.",
        "keywords": ["modules", "available", "lostlink", "rgo", "grievance", "calendar"],
        "context": "general"
    },
    {
        "id": 3,
        "category": "LostLink – Lost & Found",
        "question": "How do I report a lost item?",
        "answer": "Go to LostLink → Report Item, fill in the item details and upload a photo if available. Your report will be visible to admins immediately.",
        "keywords": ["report", "lost", "item", "lostlink", "how to", "upload", "photo"],
        "context": "lostlink"
    },
    {
        "id": 4,
        "category": "LostLink – Lost & Found",
        "question": "How do I claim a found item?",
        "answer": "Browse found items on the LostLink dashboard. If you spot yours, contact the campus office at the details below to arrange pick-up with a valid ID.",
        "keywords": ["claim", "found", "item", "pick-up", "contact", "office"],
        "context": "lostlink"
    },
    {
        "id": 5,
        "category": "RGO – Student Store",
        "question": "How do I place an order?",
        "answer": "Browse products in RGO → Products, select an item, and fill out the order form. An admin will confirm your order and arrange the pickup schedule.",
        "keywords": ["order", "place", "rgo", "products", "purchase", "buy"],
        "context": "rgo"
    },
    {
        "id": 6,
        "category": "RGO – Student Store",
        "question": "Where do I pick up my order?",
        "answer": "Orders are picked up at the RGO office inside the campus. You will be notified of the schedule once your order is confirmed.",
        "keywords": ["pickup", "where", "collect", "order", "rgo", "office"],
        "context": "rgo"
    },
    {
        "id": 7,
        "category": "Grievance – Concerns",
        "question": "How do I submit a concern?",
        "answer": "Select Grievance → Submit Concern or scan the QR code on the kiosk. Fill in the form and submit — your concern goes directly to student affairs.",
        "keywords": ["submit", "concern", "grievance", "complaint", "qr", "code"],
        "context": "grievance"
    },
    {
        "id": 8,
        "category": "Grievance – Concerns",
        "question": "Is my concern anonymous?",
        "answer": "You may choose to submit without logging in. However, registered students can track the status of their submissions through the student dashboard.",
        "keywords": ["anonymous", "privacy", "login", "track", "status", "concern"],
        "context": "grievance"
    },
    {
        "id": 9,
        "category": "Contact & Support",
        "question": "What is the contact information?",
        "answer": "BSU Lipa Campus Office - Address: Marawoy, Lipa City, Batangas | Email: bsulipa@bsu.edu.ph | Phone: (043) 779-8400 | Office Hours: Mon – Fri, 7:00 AM – 7:00 PM",
        "keywords": ["contact", "phone", "email", "address", "office", "hours", "information"],
        "context": "general"
    },
    {
        "id": 10,
        "category": "General Help",
        "question": "Where can I find more information?",
        "answer": "You can browse the help assistant for frequently asked questions, or contact the BSU campus office directly. For technical issues, reach out to the BAY-Station admin team.",
        "keywords": ["help", "information", "support", "faq", "more", "where"],
        "context": "general"
    },
    {
        "id": 11,
        "category": "Campus Buildings",
        "question": "Where is the TSB Building?",
        "answer": "The TSB Building (West Tower) is a 5-floor academic facility located on the west side of the campus. It's one of the main landmarks you can see on the 3D map.",
        "keywords": ["tsb", "building", "tower", "west", "floors"],
        "context": "map"
    },
    {
        "id": 12,
        "category": "Campus Buildings",
        "question": "Where is the ABB Building?",
        "answer": "The ABB (Admin & Academic Building) is a 5-floor building located on the east side of the campus. it houses administrative offices and classrooms.",
        "keywords": ["abb", "admin", "academic", "east", "offices"],
        "context": "map"
    },
    {
        "id": 13,
        "category": "Campus Buildings",
        "question": "Where is the VMB Building?",
        "answer": "The VMB (Victoria Memorial Building) is the 4-floor central building of the campus. It serves as a primary academic hub.",
        "keywords": ["vmb", "victoria", "memorial", "central", "main"],
        "context": "map"
    },
    {
        "id": 14,
        "category": "Campus Buildings",
        "question": "Where is the GZB Building?",
        "answer": "The GZB (Gregorio Zara Building) is a 3-floor academic building with a distinct pitched red roof, located near the north canteen area.",
        "keywords": ["gzb", "gonzales", "canteen", "north", "red roof"],
        "context": "map"
    },
    {
        "id": 15,
        "category": "Campus Buildings",
        "question": "Where is the GYM Building?",
        "answer": "The Gymnasium is located on the east side of the campus, connected to the ABB building by a covered bridge. it's used for sports and campus events.",
        "keywords": ["gym", "gymnasium", "sports", "events", "bridge"],
        "context": "map"
    },
    {
        "id": 16,
        "category": "Campus Buildings",
        "question": "Where is the Facade / Entrance?",
        "answer": "The Facade is the main entrance building of the campus. It's the first thing you'll see on the 3D map when you start the navigator.",
        "keywords": ["facade", "entrance", "main", "front", "gate"],
        "context": "map"
    },
    {
        "id": 17,
        "category": "Campus Buildings",
        "question": "Where is the Academic Building?",
        "answer": "The Academic Building is a 4-floor facility located in the central area of campus. It houses classrooms and laboratories for various departments.",
        "keywords": ["academic", "building", "classroom", "lab", "department"],
        "context": "map"
    },
    {
        "id": 18,
        "category": "LostLink – Lost & Found",
        "question": "What categories of items can I report?",
        "answer": "You can report lost items in categories like: phones, wallets, bags, keys, ID cards, watches, accessories, clothing, and other personal items. Just select the appropriate category when reporting.",
        "keywords": ["categories", "items", "report", "lost", "what", "types"],
        "context": "lostlink"
    },
    {
        "id": 19,
        "category": "LostLink – Lost & Found",
        "question": "How long does it take to find a lost item?",
        "answer": "The time depends on when the item was found and reported. Check the Lost & Found dashboard regularly and enable notifications. Campus staff actively add found items daily.",
        "keywords": ["how long", "time", "lost", "find", "long", "duration"],
        "context": "lostlink"
    },
    {
        "id": 20,
        "category": "LostLink – Lost & Found",
        "question": "Can I contact someone about my lost item?",
        "answer": "Yes! You can contact the LostLink Department through the campus office at bsulipa@bsu.edu.ph or call (043) 779-8400 with your report reference number.",
        "keywords": ["contact", "follow-up", "inquire", "lost", "email", "call"],
        "context": "lostlink"
    },
    {
        "id": 21,
        "category": "RGO – Student Store",
        "question": "What payment methods are accepted?",
        "answer": "Payment details will be confirmed when you place your order. Most payments are handled at pickup time. Contact the RGO office at (043) 779-8400 for specific payment information.",
        "keywords": ["payment", "pay", "method", "accepted", "credit", "cash"],
        "context": "rgo"
    },
    {
        "id": 22,
        "category": "RGO – Student Store",
        "question": "How long does it take to process my order?",
        "answer": "Most orders are processed within 2-5 business days. You'll receive a notification when your order is ready for pickup. Delivery time depends on the item availability and complexity.",
        "keywords": ["how long", "process", "time", "days", "duration", "ready"],
        "context": "rgo"
    },
    {
        "id": 23,
        "category": "RGO – Student Store",
        "question": "Can I cancel or modify my order?",
        "answer": "You can cancel or modify your order shortly after placing it. Contact the RGO office immediately at (043) 779-8400 or in person during office hours. Cancellations may depend on production status.",
        "keywords": ["cancel", "modify", "change", "order", "edit"],
        "context": "rgo"
    },
    {
        "id": 24,
        "category": "RGO – Student Store",
        "question": "Do you sell uniforms?",
        "answer": "Yes! We have complete uniforms for students including male uniforms, female blouse and skirt sets, PE uniforms, and accessories. Browse the Products section to see all available uniform options and prices.",
        "keywords": ["uniform", "clothes", "clothing", "outfit", "student"],
        "context": "rgo"
    },
    {
        "id": 25,
        "category": "RGO – Student Store",
        "question": "What textiles or materials do you sell?",
        "answer": "We offer high-quality textiles sold per yard, perfect for sewing and tailoring. These can be used for uniforms or other clothing projects. Check the RGO store for all available materials and pricing.",
        "keywords": ["textile", "material", "fabric", "yard", "cloth"],
        "context": "rgo"
    },
    {
        "id": 26,
        "category": "Grievance – Concerns",
        "question": "What are the different concern categories?",
        "answer": "You can submit concerns about: Academic issues, Facility problems, Administrative concerns, Faculty matters, Safety, Cleanliness, Internet/WiFi, Canteen services, and Other. Choose the most relevant category.",
        "keywords": ["category", "categories", "types", "grievance", "concern", "submit"],
        "context": "grievance"
    },
    {
        "id": 27,
        "category": "Grievance – Concerns",
        "question": "Who reviews my concern?",
        "answer": "Your concern goes directly to the Student Affairs office. They review all submissions, investigate as needed, and take appropriate action. For urgent matters, they prioritize accordingly.",
        "keywords": ["review", "who", "received", "concern", "affair", "office"],
        "context": "grievance"
    },
    {
        "id": 28,
        "category": "Grievance – Concerns",
        "question": "Can I track my concern status?",
        "answer": "If you submit as a registered student, you can login to track your concern status. Anonymous submissions cannot be tracked — you won't receive updates.",
        "keywords": ["track", "status", "update", "follow", "registered", "login"],
        "context": "grievance"
    },
    {
        "id": 29,
        "category": "Grievance – Concerns",
        "question": "Should I use this for emergencies?",
        "answer": "NO. The Grievance system is for non-emergency concerns. For URGENT safety issues, contact Campus Security immediately. For medical emergencies, call emergency services (911).",
        "keywords": ["emergency", "urgent", "safety", "danger", "security", "911"],
        "context": "grievance"
    },
    {
        "id": 30,
        "category": "Academic Calendar",
        "question": "Where can I view academic dates?",
        "answer": "Go to the Calendar section on the BAY-Station dashboard. You can view all school holidays, semester dates, important deadlines, and special campus events.",
        "keywords": ["calendar", "dates", "academic", "holiday", "semester", "deadline"],
        "context": "general"
    },
    {
        "id": 31,
        "category": "Academic Calendar",
        "question": "Can I subscribe to calendar notifications?",
        "answer": "Yes! You can mark important dates and enable notifications to stay updated on academic events, holidays, and important deadlines throughout the semester.",
        "keywords": ["subscribe", "notification", "alert", "reminder", "calendar"],
        "context": "general"
    },
    {
        "id": 32,
        "category": "Navigation & Map",
        "question": "How do I use the 3D Campus Map?",
        "answer": "Click on the Map section from the dashboard. Use your mouse to rotate the view, scroll to zoom, and click on buildings to see information. Use the controls to navigate around campus.",
        "keywords": ["3d", "map", "navigate", "campus", "how", "use"],
        "context": "map"
    },
    {
        "id": 33,
        "category": "Navigation & Map",
        "question": "Can I find buildings on the 3D map?",
        "answer": "Yes! All major campus buildings are shown on the navigator. Click on any building to see its name and details. You can rotate, zoom, and explore the entire campus.",
        "keywords": ["find", "buildings", "location", "map", "where"],
        "context": "map"
    },
    {
        "id": 34,
        "category": "General Help",
        "question": "What are BAY-Station's operating hours?",
        "answer": "BAY-Station is available during campus operating hours. The main campus office operates Monday – Friday, 7:00 AM – 7:00 PM. The kiosk may have extended hours; check with campus security.",
        "keywords": ["hours", "open", "closed", "operating", "time", "available"],
        "context": "general"
    },
    {
        "id": 35,
        "category": "General Help",
        "question": "Is BAY-Station accessible to all students?",
        "answer": "Yes! BAY-Station is available to all BSU Lipa students, staff, and visitors. You don't need special permission to use the kiosk or access most modules.",
        "keywords": ["accessible", "access", "available", "who", "use", "permission"],
        "context": "general"
    },
    {
        "id": 36,
        "category": "General Help",
        "question": "What if I encounter a problem with the kiosk?",
        "answer": "If the kiosk malfunctions or you experience technical issues, notify campus security or the campus office immediately. They will ensure repairs are made promptly.",
        "keywords": ["problem", "error", "issue", "bug", "broken", "technical"],
        "context": "general"
    },
    {
        "id": 37,
        "category": "General Help",
        "question": "Can I provide feedback about BAY-Station?",
        "answer": "Yes! You can share feedback, suggestions, or report issues to the BSU campus office at bsulipa@bsu.edu.ph or through the Student Affairs department. Your feedback helps us improve!",
        "keywords": ["feedback", "suggestion", "improve", "comment", "opinion"],
        "context": "general"
    },
    {
        "id": 38,
        "category": "Campus Buildings",
        "question": "What is the Gymnasium used for?",
        "answer": "The Gymnasium hosts sports activities, intramural competitions, and major campus events. It's open during school hours and available for student organizations.",
        "keywords": ["gym", "gymnasium", "sports", "events", "activities"],
        "context": "map"
    },
    {
        "id": 39,
        "category": "RGO – Student Store",
        "question": "Do you sell ID laces and accessories?",
        "answer": "Yes! The RGO store sells various student accessories including ID laces, pins, and other items. Visit the Products section to browse all available student merchandise.",
        "keywords": ["id", "lace", "accessory", "badge", "pin", "merchandise"],
        "context": "rgo"
    },
    {
        "id": 40,
        "category": "Grievance – Concerns",
        "question": "Can my concern be seen by other students?",
        "answer": "No. Submitted concerns are confidential and only visible to authorized Student Affairs staff. Other students cannot see your concern unless you choose to share it publicly.",
        "keywords": ["private", "confidential", "secret", "see", "other", "hidden"],
        "context": "grievance"
    }
]

# Conversation history for context (limited to last 10 exchanges for efficiency)
conversation_history = []
MAX_HISTORY = 10

def find_best_knowledge_match(query):
    """
    Search the local knowledge base for the best match based on keywords
    Returns (answer, confidence, category) or (fallback_msg, 0, None)
    """
    if not query:
        return None, 0, None
        
    query_lower = query.lower()
    best_match = None
    highest_score = 0
    
    # 1. NEW: DYNAMIC PRODUCT SEARCH (Search RGO database for real items)
    try:
        from blueprints.rgo_bp import Product
        
        # Clean query for search
        search_terms = re.sub(r'[^a-zA-Z0-9\s]', '', query_lower).split()
        shopping_keywords = ["buy", "purchase", "order", "price", "how much", "cost", "available", "store", "lace", "shirt", "uniform"]
        
        is_shopping_intent = any(kw in query_lower for kw in shopping_keywords)
        
        if is_shopping_intent:
            # Look for specific products that match query terms
            found_products = []
            for term in search_terms:
                if len(term) < 3: continue
                products = Product.query.filter(
                    (Product.name.ilike(f'%{term}%')) | 
                    (Product.description.ilike(f'%{term}%'))
                ).filter_by(is_archived=False).all()
                found_products.extend(products)
            
            # De-duplicate
            unique_products = {p.id: p for p in found_products}.values()
            
            if unique_products:
                prod = list(unique_products)[0] # Best match
                price_str = f"₱{prod.price:,.2f}"
                stock_str = "in stock" if prod.stock_quantity > 0 else "currently out of stock"
                
                answer = f"Yes! We have **{prod.name}** available at the RGO store for **{price_str}** ({stock_str}). You can place an order directly in the RGO module!"
                return answer, 0.95, "RGO Store Assistant"
    except Exception as e:
        print(f"DEBUG: Product search failed: {e}", file=sys.stderr)

    # 2. PROCEED TO KEYWORD SEARCH (Existing logic)
    # Weight settings
    WEIGHT_BUILDING = 15  # Specific building name (e.g., TSB)
    WEIGHT_SERVICE = 8    # Service category (e.g., LostLink, RGO)
    WEIGHT_ACTION = 4     # Action word (e.g., report, claim)
    WEIGHT_COMMON = 1     # Common word (e.g., where, what)

    # Keywords classification
    BUILDING_KEYWORDS = ["tsb", "vmb", "gzb", "abb", "gym", "facade"]
    SERVICE_KEYWORDS = ["lostlink", "rgo", "order", "grievance", "concern", "calendar"]
    ACTION_KEYWORDS = ["report", "claim", "buy", "place", "pickup", "hours"]
    
    for item in KNOWLEDGE_BASE:
        score = 0
        
        # 1. Exact Question match (Highest Priority)
        if item["question"].lower() in query_lower:
            score += 30
            
        # 2. Check keywords with weights
        for keyword in item.get("keywords", []):
            k_lower = keyword.lower()
            if k_lower in query_lower:
                if k_lower in BUILDING_KEYWORDS:
                    score += WEIGHT_BUILDING
                elif k_lower in SERVICE_KEYWORDS:
                    score += WEIGHT_SERVICE
                elif k_lower in ACTION_KEYWORDS:
                    score += WEIGHT_ACTION
                else:
                    score += WEIGHT_COMMON
        
        if score > highest_score:
            highest_score = score
            best_match = item
            
    # CRITICAL: We only return an answer if the score is definitive (e.g. >= 5)
    # This specifically prevents "Where" matching randomly to RGO.
    if best_match and highest_score >= 5:
        confidence = min(0.95, highest_score / 30.0)
        return best_match["answer"], confidence, best_match["category"]
        
    # FALLBACK: If no strong match, return a helpful menu instead of a "guess"
    fallback_message = (
        "I'm not exactly sure how to answer that, but I can help you with:\n\n"
        "• 📍 **Campus Buildings**: TSB, ABB, VMB, GZB, Gym, or Facade\n"
        "• 🔍 **Lost & Found**: Reporting lost items or claiming found ones\n"
        "• 📦 **RGO Store**: Placing orders and pickup locations\n"
        "• 📝 **Grievances**: Submitting school-related concerns"
    )
    return fallback_message, 0.1, "Help Assistant"

def get_gemini_response(user_message):
    """Call Google Gemini API and get response"""
    global conversation_history
    
    try:
        # Force reload environment variables to catch .env updates without server restart
        load_dotenv(override=True)
        api_key = os.getenv('GEMINI_API_KEY')
        
        if not api_key:
            return {
                "success": False,
                "response": "Chatbot Configuration Error: GEMINI_API_KEY is missing from the environment.",
                "source": "Configuration"
            }
            
        client = genai.Client(api_key=api_key)
        
        # Priority list of models known to work with the new SDK and Free Tier
        AVAILABLE_MODELS = [
            "gemini-1.5-flash",
            "gemini-1.5-flash-latest",
            "gemini-1.5-pro",
            "gemini-pro-latest",
            "gemini-2.0-flash-exp"
        ]
        
        bot_response = None
        model_used = None
        
        for model_name in AVAILABLE_MODELS:
            try:
                # Add full models/ prefix if missing, which some v1beta environments require
                full_model_name = f"models/{model_name}" if not model_name.startswith("models/") else model_name
                
                print(f"DEBUG: Trying Gemini model: {full_model_name}")
                
                # Build chat history with proper types.Content
                chat_contents = []
                
                # Add conversation history
                for msg in conversation_history:
                    chat_contents.append(
                        types.Content(role=msg["role"], parts=[types.Part.from_text(msg["content"])])
                    )
                
                # Add current user message
                chat_contents.append(
                    types.Content(role="user", parts=[types.Part.from_text(user_message)])
                )
                
                # Get response from Gemini using the full chat history
                response = client.models.generate_content(
                    model=full_model_name,
                    contents=chat_contents,
                    config=types.GenerateContentConfig(
                        system_instruction=SYSTEM_PROMPT,
                        temperature=0.7,
                        max_output_tokens=800,
                    )
                )
                
                bot_response = response.text
                model_used = model_name
                print(f"✓ Using model: {model_name}", file=sys.stderr)
                break  # Success, stop trying other models
                
            except Exception as model_error:
                print(f"✗ Model {model_name} failed: {model_error}", file=sys.stderr)
                continue  # Try next model
        
        if bot_response is None:
            # TRY LOCAL KNOWLEDGE BASE FALLBACK
            print("⚠️ Gemini failed or no models found. Falling back to local Knowledge Base...", file=sys.stderr)
            local_answer, local_conf, local_cat = find_best_knowledge_match(user_message)
            
            if local_answer:
                return {
                    "success": True,
                    "response": local_answer,
                    "confidence": local_conf,
                    "category": local_cat,
                    "source": "Local Knowledge Base (Fallback)"
                }
            
            raise Exception("No available Gemini models found and no local match found.")
        
        # Store in conversation history (maintain context for follow-ups)
        conversation_history.append({"role": "user", "content": user_message})
        conversation_history.append({"role": "model", "content": bot_response})
        
        # Trim history if it gets too long
        if len(conversation_history) > MAX_HISTORY * 2:
            conversation_history = conversation_history[-MAX_HISTORY*2:]
        
        return {
            "success": True,
            "response": bot_response,
            "source": f"Google Gemini API ({model_used})"
        }
    
    except Exception as e:
        # Handle API errors gracefully AND LOG THEM FOR DEBUGGING
        error_message = str(e)
        print(f"❌ CHATBOT ERROR: {error_message}", file=sys.stderr)
        
        # ONE MORE ATTEMPT AT LOCAL KNOWLEDGE BASE ON CRITICAL ERROR
        local_answer, local_conf, local_cat = find_best_knowledge_match(user_message)
        if local_answer:
             return {
                "success": True,
                "response": local_answer,
                "confidence": local_conf,
                "category": local_cat,
                "source": "Local Knowledge Base (Critical Fallback)"
            }

        # Friendly response for blocked/leaked keys
        if "403" in error_message or "leaked" in error_message.lower() or "PERMISSION_DENIED" in error_message:
            friendly_response = "System Message: My AI connection key is currently blocked. Administrator: Please update the GEMINI_API_KEY in the .env file with a fresh key from Google AI Studio."
        else:
            friendly_response = "I'm having trouble connecting to my AI service right now. Please try again or contact the campus office for assistance."

        return {
            "success": False,
            "response": friendly_response,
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
    """Get list of suggested questions based on context"""
    context = request.args.get('context', 'general').lower()
    
    # Define suggestions mapping
    CONTEXT_SUGGESTIONS = {
        'general': [
            "What is BAY-Station?",
            "How do I submit a concern?",
            "What is the contact information?",
            "When are office hours?"
        ],
        'map': [
            "Where is the TSB Building?",
            "Where is the ABB Building?",
            "Tell me about the VMB Building",
            "Where is the GYM?"
        ],
        'lostlink': [
            "How do I report a lost item?",
            "How do I claim a found item?",
            "Where is the office for claiming items?",
            "What categories can I search in?"
        ],
        'rgo': [
            "How do I place an order?",
            "What's the pickup process?",
            "Where is the RGO office?",
            "Price of ID lace?"
        ],
        'grievance': [
            "Can I submit concerns anonymously?",
            "How do I track my concern?",
            "What happens after I submit a grievance?",
            "Who reviews the concerns?"
        ]
    }
    
    # Get suggested questions for context (with general as default)
    suggestions = CONTEXT_SUGGESTIONS.get(context, CONTEXT_SUGGESTIONS['general'])
    
    # Fallback/Append general suggestions if not enough context-specific ones
    if len(suggestions) < 3:
        suggestions.extend(CONTEXT_SUGGESTIONS['general'][:3-len(suggestions)])
        
    return jsonify({"success": True, "suggestions": suggestions})

@chatbot_bp.route('/match-questions', methods=['GET'])
def match_questions():
    """Search for questions in knowledge base for type-ahead functionality"""
    query = request.args.get('q', '').lower()
    if not query or len(query) < 2:
        return jsonify({"success": True, "matches": []})
        
    matches = []
    
    # Search KNOWLEDGE_BASE for matches in question text or keywords
    for item in KNOWLEDGE_BASE:
        question = item["question"]
        keywords = item.get("keywords", [])
        
        # Check if query is in question or any keyword
        if query in question.lower() or any(query in kw.lower() for kw in keywords):
            matches.append({
                "question": question,
                "category": item["category"]
            })
            
    # Limit to top 5 matches
    return jsonify({"success": True, "matches": matches[:5]})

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
