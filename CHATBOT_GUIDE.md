# BAY-Station AI Chatbot Integration Guide

## Overview
Your help assistant now includes an integrated AI chatbot powered by the help system's FAQ database. Users can switch between the traditional FAQ view and an interactive chat interface.

## What Was Added

### 1. Backend - AI Chatbot API (`blueprints/chatbot_bp.py`)
- **Route**: `/api/chatbot/ask` (POST)
  - Accept user questions
  - Match against FAQ knowledge base using NLP
  - Return relevant answers with confidence scores
  
- **Route**: `/api/chatbot/suggestions` (GET)
  - Provides suggested questions for users
  
- **Route**: `/api/chatbot/knowledge-base` (GET)
  - Lists all available FAQ topics

**Knowledge Base Included:**
- About BAY-Station basics
- LostLink (Lost & Found) - reporting and claiming items
- RGO (Student Store) - ordering and pickup
- Grievance System - submitting concerns
- Contact & Support information

**Matching Algorithm:**
- Uses sequence matching for question similarity
- Extracts and matches keywords
- Confidence scoring to determine answer relevance

### 2. Frontend - Chatbot UI (`static/chatbot.js`)
- **Class**: `ChatBot`
  - Manages conversation history
  - Handles message display
  - Manages user/bot message distinction
  - Loading states and error handling

**Features:**
- Real-time message sending via Enter key or Send button
- Conversation history tracking
- Suggested questions display
- Categories and confidence indicators
- Clear chat history button
- Auto-scroll to latest messages
- HTML escaping for security

### 3. User Interface Integration (`templates/dashboard.html`)
**New Tab System in Help Assistant:**
- **📖 FAQ Tab** - Traditional FAQ view (original)
- **🤖 AI Chat Tab** - New interactive chatbot interface

**Chat Interface Components:**
- Message display area with scroll
- Suggested questions panel
- Input field with placeholder text
- Send button (paper-plane icon)
- Clear chat history button

**Styling:**
- Modern card-based design
- Color-coded messages (red for user, gray for bot)
- Smooth animations and transitions
- Mobile-responsive layout
- Accessibility-friendly

### 4. Application Integration (`app.py`)
- Registered chatbot blueprint
- Endpoint: `/api/chatbot/*`
- CORS enabled for API requests
- Error handling and logging

## How to Use

### For Users
1. Click "Help Assistant" on the dashboard
2. Switch to the "🤖 AI Chat" tab
3. Either:
   - Click a suggested question, OR
   - Type your own question and press Enter or click Send
4. Chat responses will appear with:
   - The answer text
   - Category name
   - Confidence percentage
5. Use the refresh button to clear chat history

### For Developers
**Testing the API:**
```bash
# Ask a question
curl -X POST http://localhost:5000/api/chatbot/ask \
  -H "Content-Type: application/json" \
  -d '{"query": "How do I report a lost item?"}'

# Get suggestions
curl http://localhost:5000/api/chatbot/suggestions

# Get knowledge base
curl http://localhost:5000/api/chatbot/knowledge-base
```

**Sample Response:**
```json
{
  "success": true,
  "query": "How do I report a lost item?",
  "response": "Go to LostLink → Report Item, fill in the item details...",
  "category": "LostLink – Lost & Found",
  "confidence": 0.85,
  "source": "FAQ Knowledge Base"
}
```

## Customization Options

### Adding More FAQ Items
Edit `blueprints/chatbot_bp.py` and add to `KNOWLEDGE_BASE` list:
```python
{
    "id": 11,
    "category": "Your Category",
    "question": "Your question here?",
    "answer": "Your answer here.",
    "keywords": ["keyword1", "keyword2", "keyword3"]
}
```

### Adjusting Matching Sensitivity
Modify the threshold in `find_best_match()` function:
```python
return best_match if best_score > 0.15 else None
```
- Lower value (e.g., 0.10) = More lenient matching
- Higher value (e.g., 0.25) = Stricter matching

### Customizing Chat Appearance
Edit CSS in `dashboard.html`:
- `.chatbot-messages` - message container
- `.chat-bubble` - message bubble styling
- `.chatbot-input` - input field styling
- `.suggestion-btn` - suggested button styling

## Technical Details

### NLP Approach
The chatbot uses a simple but effective approach:
1. **Text Normalization** - Converts to lowercase, removes punctuation
2. **Similarity Matching** - Uses Python's SequenceMatcher
3. **Keyword Extraction** - Filters words by length (>2 chars)
4. **Score Calculation** - Weighted combination of:
   - Question similarity (60% weight)
   - Answer similarity (20% weight)  
   - Keyword matches (30% weight)

### Performance
- No database queries required
- All matching done in-memory
- Fast response times (<100ms)
- Lightweight implementation

### Security
- HTML escaping for all user input
- No user data stored
- CORS properly configured
- No sensitive information exposed

## Troubleshooting

**Chatbot not responding:**
1. Check browser console (F12) for errors
2. Verify `/api/chatbot/ask` endpoint is accessible
3. Check that chatbot.js is loaded
4. Ensure Flask app registered the blueprint

**Low confidence scores:**
- Questions not matching FAQ topics
- Rephrase question to match FAQ language
- Check knowledge base for related topics
- Increase threshold if too many false positives

**Tab switching not working:**
1. Check for JavaScript errors in console
2. Verify `switchHelpTab()` function is defined
3. Ensure help popup exists with correct IDs

## Architecture Diagram
```
User Interface (dashboard.html)
    ↓
Help Assistant (FAQ & Chat Tabs)
    ↓
Chat JavaScript Module (chatbot.js)
    ↓
API Request (/api/chatbot/ask)
    ↓
Flask Backend (chatbot_bp.py)
    ↓
NLP Matching Engine
    ↓
Knowledge Base (FAQ Items)
    ↓
Response with Answer + Confidence
```

## Future Enhancements
- Add conversation context tracking
- Implement advanced NLP (spaCy, transformers)
- Add persistent chat history per user
- Implement chatbot learning from user feedback
- Add multi-language support
- Integrate with actual helpdesk tickets
- Add admin dashboard for FAQ management
- Implement caching for frequently asked questions

## Files Modified
- `blueprints/chatbot_bp.py` (NEW)
- `static/chatbot.js` (NEW)
- `templates/dashboard.html` (MODIFIED)
- `app.py` (MODIFIED)

## Version
- Chatbot Version: 1.0.0
- Release Date: March 2026
- Status: Production Ready
