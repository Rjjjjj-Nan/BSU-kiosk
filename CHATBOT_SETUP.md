# BAY-Station AI Chatbot Setup Guide

## Overview
The BAY-Station chatbot has been integrated with Google Gemini API for intelligent, context-aware responses. This guide walks through setup and configuration.

## What Changed?
- **Before**: Simple NLP FAQ matching algorithm
- **After**: Google Gemini Pro AI providing intelligent responses within BAY-Station scope
- **User Experience**: Same chat interface, much smarter responses
- **Scope**: AI is limited to BAY-Station topics via system prompt (cannot answer unrelated questions)

## Prerequisites
- Python 3.8 or higher
- Active internet connection (for Gemini API)
- Google Account (to get API key)

## Step 1: Get Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account (create one if needed)
3. Click "Create API Key"
4. Copy the generated API key
5. **Important**: Keep this key private! Never commit it to version control.

## Step 2: Configure Environment Variables

### Option A: Using .env File (Recommended)
1. In the BAY-Station project root, create a file named `.env`
2. Add the following line:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```
   (Replace `your_api_key_here` with your actual API key)
3. Save the file
4. **DO NOT** commit `.env` to Git (it's already in .gitignore)

### Option B: Manual References
Copy the `.env.example` file as template:
```bash
cp .env.example .env
# Then edit .env and add your API key
```

## Step 3: Install Dependencies

```bash
# Create virtual environment (if not already created)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install/update all requirements (includes google-generativeai)
pip install -r requirements.txt
```

## Step 4: Run the Application

```bash
# Make sure virtual environment is activated
python app.py
```

The application starts on `http://localhost:5000`

## Testing the Chatbot

1. Open the dashboard in your browser
2. Look for the red floating button with BAY-Station logo (bottom-right)
3. Click it to open the chatbot
4. Try these test questions:
   - "What is BAY-Station?"
   - "How do I report a lost item?"
   - "How do I place an order?"
   - "Can I submit concerns anonymously?"
   - "What's the contact information?"

## API Endpoints

### `/api/chatbot/ask` (POST)
Sends a query to the Gemini chatbot

**Request:**
```json
{
  "query": "How do I report a lost item?"
}
```

**Response (Success):**
```json
{
  "success": true,
  "query": "How do I report a lost item?",
  "response": "To report a lost item in LostLink, go to LostLink → Report Item...",
  "source": "Google Gemini API"
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "API not configured. Please set GEMINI_API_KEY in .env file.",
  "response": "API not configured..."
}
```

### `/api/chatbot/suggestions` (GET)
Returns suggested questions for users

**Response:**
```json
{
  "success": true,
  "suggestions": [
    "What is BAY-Station?",
    "How do I report a lost item?",
    ...
  ]
}
```

### `/api/chatbot/clear-history` (POST)
Clears conversation history (useful for new conversations)

**Response:**
```json
{
  "success": true,
  "message": "Chat history cleared"
}
```

### `/api/chatbot/knowledge-base` (GET)
Returns list of FAQ topics (for UI reference)

## System Architecture

### Frontend (`static/chatbot.js`)
- **ChatBot class**: Manages conversation UI and state
- **Key methods**:
  - `askQuestion()`: Sends query to backend
  - `displayMessage()`: Renders messages (user vs bot)
  - `toggleMinimizeChat()`: Minimize/maximize functionality
  - `clearChatHistory()`: Clears conversation

### Backend (`blueprints/chatbot_bp.py`)
- **Gemini Integration**: Uses `google.generativeai` library
- **System Prompt**: Comprehensive BAY-Station knowledge base
- **Conversation History**: Maintains context for multi-turn conversations
- **Error Handling**: Graceful fallback when API unavailable

### Design System
- **Color Scheme**: Red (#dc143c) and white
- **Button**: Floating 60px circular button with BAY-Station logo
- **Chat Size**: 600px width × 75vh height
- **Theme**: Gradient red header, white input field, color-coded messages

## Troubleshooting

### Issue: "API not configured" Error
**Solution**: 
- Verify `.env` file exists in project root
- Check `GEMINI_API_KEY=` line is present
- Ensure API key is correct (no extra spaces)
- Restart the Flask application

### Issue: Chatbot Returns Generic "Ask Campus Office" Responses
**Solution**:
- This means the Gemini API responded but the answer is outside scope
- Verify your question is about BAY-Station features
- Try rephrasing the question more specifically
- Check [Google AI Studio](https://makersuite.google.com/app/apikey) for API quota issues

### Issue: "I'm having trouble connecting" Error
**Solution**:
- Check internet connection
- Verify Gemini API key is valid
- Check Google Cloud quota limits
- Try clearing chat history with `/api/chatbot/clear-history`

### Issue: Chatbot Not Appearing on Dashboard
**Solution**:
- Open browser DevTools (F12) and check Console for errors
- Verify `templates/dashboard.html` has the chatbot HTML
- Check browser console for JavaScript errors
- Reload page (Ctrl+Shift+R for hard refresh)

## Customization

### Change AI Personality
Edit the `SYSTEM_PROMPT` in `blueprints/chatbot_bp.py`:
- Modify greeting and tone
- Add/remove specific instructions
- Update module descriptions

### Add More Suggested Questions
Edit the `get_suggestions()` function in `blueprints/chatbot_bp.py`:
```python
suggestions = [
    "Your new question here?",
    ...
]
```

### Adjust Conversation History
Modify `MAX_HISTORY` variable (default: 10 messages):
```python
MAX_HISTORY = 20  # Keep more context
```

## Rate Limiting & Free Tier

Google Gemini API has rate limits on the free tier:
- **Free Tier**: ~60 requests per minute
- **Paid Tier**: Higher limits available

**Note**: If you exceed limits, the chatbot will show the "trouble connecting" error.

## Production Deployment

Before deploying to production:

1. **Security Review**:
   - Ensure `.env` is in `.gitignore` (it is by default)
   - Never expose `GEMINI_API_KEY` in logs
   - Validate all user inputs

2. **Environment Setup**:
   - Set `GEMINI_API_KEY` via environment variable (not .env)
   - Use production-grade deployment (not Flask dev server)

3. **Monitoring**:
   - Log API errors for debugging
   - Monitor rate limit usage
   - Set up alerts for failures

4. **Testing**:
   - Test with various questions
   - Verify error handling works
   - Test conversation history clearing

## Support & Resources

- [Google Gemini API Docs](https://ai.google.dev)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [BAY-Station README](README.md)
- [System Overview](SYSTEM_OVERVIEW.md)
