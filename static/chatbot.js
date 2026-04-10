/**
 * BAY-Station AI Chatbot Module
 * Provides conversational interface for help system
 */

class ChatBot {
    constructor() {
        this.conversationHistory = [];
        this.isLoading = false;
        this.suggestionsList = [];
        this.init();
    }

    async init() {
        // Load suggestions on initialization
        await this.loadSuggestions();
    }

    async loadSuggestions() {
        try {
            const response = await fetch('/api/chatbot/suggestions');
            const data = await response.json();
            if (data.success) {
                this.suggestionsList = data.suggestions;
                // Display suggestions after loading
                this.displaySuggestions();
            }
        } catch (error) {
            console.error('Failed to load suggestions:', error);
        }
    }

    async askQuestion(question) {
        if (this.isLoading || !question.trim()) return;

        this.isLoading = true;

        // Add user message to history
        this.addMessage({
            type: 'user',
            text: question,
            timestamp: new Date()
        });

        // Display user message
        this.displayMessage('user', question);

        try {
            // Send query to backend
            const response = await fetch('/api/chatbot/ask', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ query: question })
            });

            const data = await response.json();

            if (data.success) {
                // Display bot response
                this.displayMessage('bot', data.response, data.confidence, data.category);
                
                // Add to history
                this.addMessage({
                    type: 'bot',
                    text: data.response,
                    timestamp: new Date(),
                    confidence: data.confidence,
                    category: data.category
                });
            } else {
                // Display error message or fallback response
                const fallbackMessage = data.response || 'I\'m not sure how to help with that. Please try rephrasing your question.';
                this.displayMessage('bot', fallbackMessage, 0, 'General');
                
                this.addMessage({
                    type: 'bot',
                    text: fallbackMessage,
                    timestamp: new Date(),
                    confidence: 0
                });
            }
        } catch (error) {
            console.error('Chatbot error:', error);
            const errorMessage = 'Sorry, I encountered an error. Please try again.';
            this.displayMessage('bot', errorMessage, 0);
            
            this.addMessage({
                type: 'bot',
                text: errorMessage,
                timestamp: new Date(),
                error: true
            });
        } finally {
            this.isLoading = false;
        }
    }

    displayMessage(type, text, confidence = null, category = null) {
        const chatContainer = document.getElementById('chatbot-messages');
        if (!chatContainer) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message chat-message-${type}`;

        if (type === 'user') {
            messageDiv.innerHTML = `
                <div class="chat-bubble user-bubble">
                    ${this.escapeHtml(text)}
                </div>
            `;
        } else {
            let categoryHtml = '';
            if (category && category !== 'General') {
                categoryHtml = `<div class="chat-category"><strong>Category:</strong> ${this.escapeHtml(category)}</div>`;
            }

            let confidenceHtml = '';
            if (confidence > 0) {
                const confidencePercent = Math.round(confidence * 100);
                confidenceHtml = `<div class="chat-confidence">Confidence: ${confidencePercent}%</div>`;
            }

            messageDiv.innerHTML = `
                <div class="chat-bubble bot-bubble">
                    <div class="bot-icon">🤖</div>
                    <div class="bot-content">
                        ${this.escapeHtml(text)}
                        ${categoryHtml}
                        ${confidenceHtml}
                    </div>
                </div>
            `;
        }

        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    displaySuggestions() {
        const container = document.getElementById('chatbot-suggestions-container');
        if (!container || this.suggestionsList.length === 0) return;

        container.innerHTML = '';

        const suggestionsDiv = document.createElement('div');
        suggestionsDiv.className = 'suggestions-list';

        this.suggestionsList.forEach(suggestion => {
            const btn = document.createElement('button');
            btn.className = 'suggestion-btn';
            btn.textContent = suggestion;
            btn.onclick = () => this.askFromButton(suggestion);
            suggestionsDiv.appendChild(btn);
        });

        container.appendChild(suggestionsDiv);
    }

    askFromButton(question) {
        const inputField = document.getElementById('chatbot-input');
        if (inputField) {
            inputField.value = question;
            inputField.focus();
        }
        this.askQuestion(question);
    }

    addMessage(message) {
        this.conversationHistory.push(message);
    }

    clearChat() {
        this.conversationHistory = [];
        const chatContainer = document.getElementById('chatbot-messages');
        if (chatContainer) {
            chatContainer.innerHTML = '';
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getConversationSummary() {
        return this.conversationHistory;
    }
}

// Initialize chatbot when DOMContentLoaded
let chatBot = null;

function initializeChatBot() {
    if (!chatBot) {
        chatBot = new ChatBot();
    } else {
        // If chatbot already exists, just reload suggestions
        chatBot.displaySuggestions();
    }
}

// Global function to clear chat history from HTML button
function clearChatHistory() {
    if (chatBot) {
        chatBot.clearChat();
    }
}

// Global function to toggle suggestions dropdown
function toggleSuggestionsDropdown() {
    console.log('Toggle dropdown called');
    const dropdown = document.querySelector('.chatbot-suggestions-dropdown');
    console.log('Dropdown element:', dropdown);
    if (dropdown) {
        dropdown.classList.toggle('collapsed');
        console.log('Collapsed?', dropdown.classList.contains('collapsed'));
    }
}

function sendChatMessage() {
    const inputField = document.getElementById('chatbot-input');
    const message = inputField?.value?.trim();
    
    if (message && chatBot) {
        inputField.value = '';
        inputField.focus();
        chatBot.askQuestion(message);
    }
}

function clearChatHistory() {
    if (chatBot) {
        chatBot.clearChat();
        chatBot.displaySuggestions();
    }
}

function toggleMinimizeChat() {
    const chatPopup = document.getElementById('chatbotPopup');
    const chatContainer = chatPopup.querySelector('.help-popup');
    const chatBody = chatPopup.querySelector('.help-popup-body.chat-popup');
    
    if (chatBody.classList.contains('minimized')) {
        // Maximize
        chatBody.classList.remove('minimized');
        chatContainer.classList.remove('minimized');
    } else {
        // Minimize
        chatBody.classList.add('minimized');
        chatContainer.classList.add('minimized');
    }
}

// Setup event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Add event listener for Enter key in chat input
    const inputField = document.getElementById('chatbot-input');
    if (inputField) {
        inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendChatMessage();
            }
        });
    }

    // Add event listener for send button
    const sendBtn = document.getElementById('chatbot-send-btn');
    if (sendBtn) {
        sendBtn.addEventListener('click', sendChatMessage);
    }
});
