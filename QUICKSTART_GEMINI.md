# Quick Start: BAY-Station Gemini Chatbot

## What Just Happened?
Your BAY-Station chatbot has been transformed from simple FAQ matching to an intelligent AI powered by Google Gemini. The UI remains the same—same red floating button, same chat interface—but now it provides context-aware responses!

## 🚀 Getting Started (3 Steps)

### Step 1: Get Your API Key
1. Visit: https://makersuite.google.com/app/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Copy the key (keep it secret!)

### Step 2: Configure
Create a `.env` file in the project root:
```
GEMINI_API_KEY=your_key_here
```

### Step 3: Install & Run
```bash
pip install -r requirements.txt
python app.py
```

## ✅ Test It!
1. Open http://localhost:5000/dashboard
2. Click the red BAY-Station logo button (bottom-right)
3. Try: "How do I report a lost item?"

## 📝 What Changed?

### Backend (`blueprints/chatbot_bp.py`)
- **Added**: Google Gemini API integration
- **Added**: Comprehensive system prompt with all BAY-Station info
- **Added**: Conversation history tracking
- **Removed**: Old NLP matching algorithm
- **Result**: Intelligent, context-aware responses

### Frontend (`static/chatbot.js`)
- No changes needed! ✓
- Works seamlessly with Gemini responses

### New Files
- `.env.example` - Configuration template
- `CHATBOT_SETUP.md` - Full setup guide
- `QUICKSTART_GEMINI.md` - This file!

## 🎯 Key Capabilities

Your chatbot now understands:
- **LostLink**: Report lost items, claim found items, search inventory
- **RGO**: Place orders, pickup procedures, available services
- **Grievance**: Submit concerns anonymously, track status, privacy options
- **Academic Calendar**: View dates, deadlines, events
- **Contact Info**: Office hours, phone numbers, email

## ⚠️ Important Notes

### Scope Limitation
The system prompt constrains responses to BAY-Station only. Try asking:
- ✅ "What is LostLink?" → Gets detailed response
- ❌ "What's the capital of France?" → Gets redirected to campus office

### Free Tier Limits
- ~60 requests per minute
- If exceeded: "trouble connecting" message

## 🔧 Troubleshooting

### "API not configured" Error
- Check `.env` file exists in project root
- Verify `GEMINI_API_KEY=` line (no extra spaces)
- Restart Flask app

### Only Generic Responses
- Verify question is about BAY-Station
- Try rephrasing more specifically
- Check API key validity at https://makersuite.google.com/app/apikey

### Chatbot Not Appearing
- Hard refresh browser (Ctrl+Shift+R)
- Check browser console (F12) for errors

## 📖 More Information
- Full setup: Read `CHATBOT_SETUP.md`
- System overview: Read `SYSTEM_OVERVIEW.md`
- API endpoints: See `CHATBOT_SETUP.md` > API Endpoints section

## 🎨 Customization

### Change AI Personality
Edit `SYSTEM_PROMPT` in `blueprints/chatbot_bp.py` (lines ~15-110)

### Add More Suggestions
Edit `get_suggestions()` in `blueprints/chatbot_bp.py` (around line ~200)

### Adjust Conversation Memory
Change `MAX_HISTORY = 10` in `blueprints/chatbot_bp.py` (line ~130)

## 🚀 Next Steps

1. ✅ Get API key from Google
2. ✅ Create `.env` file with key
3. ✅ Run `pip install -r requirements.txt`
4. ✅ Start the app with `python app.py`
5. ✅ Test the chatbot on the dashboard
6. ✅ Share feedback for improvements!

---

**Questions?** Check `CHATBOT_SETUP.md` for detailed documentation.
