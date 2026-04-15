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
        // Detect current page context
        this.context = this.detectContext();
        console.log('Chatbot context detected:', this.context);
        
        // Load suggestions on initialization
        await this.loadSuggestions();
        
        // Setup type-ahead listener
        this.setupTypeAhead();
    }

    detectContext() {
        const path = window.location.pathname.toLowerCase();
        if (path.includes('/map')) return 'map';
        if (path.includes('/lostlink')) return 'lostlink';
        if (path.includes('/rgo')) return 'rgo';
        if (path.includes('/grievance') || path.includes('/concerns')) return 'grievance';
        return 'general';
    }

    async loadSuggestions() {
        try {
            const response = await fetch(`/api/chatbot/suggestions?context=${this.context}`);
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
        
        // Show typing indicator
        this.toggleTypingIndicator(true);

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
            
            // Add a slight natural delay for the AI response feel
            await new Promise(resolve => setTimeout(resolve, 800));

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
            this.toggleTypingIndicator(false);
            this.isLoading = false;
        }
    }

    toggleTypingIndicator(show) {
        const indicator = document.getElementById('typing-indicator');
        if (!indicator) return;
        
        if (show) {
            indicator.classList.add('active');
            const chatContainer = document.getElementById('chatbot-messages');
            if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
        } else {
            indicator.classList.remove('active');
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

        // Map categories to icons
        const iconMap = {
            'map': 'fa-map-marker-alt',
            'lostlink': 'fa-search',
            'rgo': 'fa-store',
            'grievance': 'fa-exclamation-circle',
            'general': 'fa-lightbulb'
        };

        const currentIcon = iconMap[this.context] || iconMap['general'];

        this.suggestionsList.forEach(suggestion => {
            const chip = document.createElement('div');
            chip.className = 'quick-action-chip';
            chip.innerHTML = `
                <i class="fas ${currentIcon}"></i>
                <span>${suggestion}</span>
            `;
            chip.onclick = () => this.askQuestion(suggestion);
            container.appendChild(chip);
        });
    }

    setupTypeAhead() {
        const inputField = document.getElementById('chatbot-input');
        if (!inputField) return;

        // Create overlay element if it doesn't exist
        let overlay = document.getElementById('chatbot-type-ahead-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'chatbot-type-ahead-overlay';
            overlay.className = 'type-ahead-overlay';
            const inputArea = document.querySelector('.chatbot-input-area');
            if (inputArea) {
                inputArea.parentNode.insertBefore(overlay, inputArea);
            }
        }

        inputField.addEventListener('input', async (e) => {
            const query = e.target.value.trim();
            if (query.length < 2) {
                overlay.classList.remove('active');
                return;
            }

            try {
                const response = await fetch(`/api/chatbot/match-questions?q=${encodeURIComponent(query)}`);
                const data = await response.json();
                
                if (data.success && data.matches.length > 0) {
                    this.renderTypeAheadMatches(data.matches);
                    overlay.classList.add('active');
                } else {
                    overlay.classList.remove('active');
                }
            } catch (err) {
                console.error('Type-ahead error:', err);
            }
        });

        // Close overlay when clicking outside
        document.addEventListener('click', (e) => {
            if (!overlay.contains(e.target) && e.target !== inputField) {
                overlay.classList.remove('active');
            }
        });
    }

    renderTypeAheadMatches(matches) {
        const overlay = document.getElementById('chatbot-type-ahead-overlay');
        if (!overlay) return;

        overlay.innerHTML = '<div class="type-ahead-header">Possible Matches:</div>';
        
        matches.forEach(match => {
            const item = document.createElement('div');
            item.className = 'type-ahead-item';
            item.innerHTML = `
                <div class="match-q">${this.escapeHtml(match.question)}</div>
                <div class="match-cat">${this.escapeHtml(match.category)}</div>
            `;
            item.onclick = () => {
                const inputField = document.getElementById('chatbot-input');
                if (inputField) {
                    inputField.value = match.question;
                    this.askQuestion(match.question);
                    overlay.classList.remove('active');
                    inputField.value = '';
                }
            };
            overlay.appendChild(item);
        });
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

// Global function to toggle suggestions
function toggleSuggestions() {
    const area = document.querySelector('.chatbot-suggestions-area');
    const icon = document.getElementById('suggestions-toggle-icon');
    
    if (area) {
        area.classList.toggle('collapsed');
        if (icon) {
            if (area.classList.contains('collapsed')) {
                icon.classList.remove('fa-chevron-up');
                icon.classList.add('fa-chevron-down');
            } else {
                icon.classList.remove('fa-chevron-down');
                icon.classList.add('fa-chevron-up');
            }
        }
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
