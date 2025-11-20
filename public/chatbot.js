/**
 * BehindContext Chatbot Widget
 * This script creates a fully functional chatbot widget for any business
 * Usage: Include this script with your chatbot ID
 */

(function() {
  'use strict';

  // Configuration
  var config = {
    id: null,
    position: 'bottom-right',
    theme: 'light',
    apiUrl: 'https://api.behindcontext.ai',
    widgetUrl: 'https://behindcontext.ai'
  };

  // Get chatbot ID from script src
  var scripts = document.getElementsByTagName('script');
  for (var i = 0; i < scripts.length; i++) {
    var script = scripts[i];
    if (script.src && script.src.includes('chatbot.js')) {
      var match = script.src.match(/id=([^&]+)/);
      if (match) {
        config.id = match[1];
      }
      break;
    }
  }

  // Initialize chatbot widget
  function initChatbot(options) {
    if (options && options.id) {
      config.id = options.id;
    }
    if (options && options.position) {
      config.position = options.position;
    }
    if (options && options.theme) {
      config.theme = options.theme;
    }

    if (!config.id) {
      console.error('BehindContext Chatbot: Chatbot ID is required');
      return;
    }

    createChatbotWidget();
  }

  // Create the chatbot widget
  function createChatbotWidget() {
    // Check if widget already exists
    if (document.getElementById('behindcontext-chatbot-widget')) {
      return;
    }

    // Create widget container
    var widget = document.createElement('div');
    widget.id = 'behindcontext-chatbot-widget';
    widget.className = 'behindcontext-chatbot-widget';
    
    // Position styles
    var positionStyles = {
      'bottom-right': {
        bottom: '20px',
        right: '20px'
      },
      'bottom-left': {
        bottom: '20px',
        left: '20px'
      },
      'top-right': {
        top: '20px',
        right: '20px'
      },
      'top-left': {
        top: '20px',
        left: '20px'
      }
    };

    var pos = positionStyles[config.position] || positionStyles['bottom-right'];
    
    widget.style.cssText = `
      position: fixed;
      ${pos.bottom ? 'bottom: ' + pos.bottom + ';' : ''}
      ${pos.top ? 'top: ' + pos.top + ';' : ''}
      ${pos.right ? 'right: ' + pos.right + ';' : ''}
      ${pos.left ? 'left: ' + pos.left + ';' : ''}
      z-index: 9999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    `;

    // Create button
    var button = document.createElement('div');
    button.className = 'behindcontext-chatbot-button';
    button.style.cssText = `
      width: 60px;
      height: 60px;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 20px rgba(59, 130, 246, 0.4);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    `;

    button.innerHTML = `
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>
    `;

    // Hover effects
    button.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.1)';
      this.style.boxShadow = '0 6px 25px rgba(59, 130, 246, 0.5)';
    });

    button.addEventListener('mouseleave', function() {
      this.style.transform = 'scale(1)';
      this.style.boxShadow = '0 4px 20px rgba(59, 130, 246, 0.4)';
    });

    // Create chat window
    var chatWindow = document.createElement('div');
    chatWindow.className = 'behindcontext-chatbot-window';
    chatWindow.style.cssText = `
      position: absolute;
      ${config.position.includes('right') ? 'right: 0;' : 'left: 0;'}
      bottom: 80px;
      width: 380px;
      max-width: calc(100vw - 40px);
      height: 600px;
      max-height: calc(100vh - 100px);
      background: white;
      border-radius: 20px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      display: none;
      flex-direction: column;
      overflow: hidden;
    `;

    // Chat header
    var header = document.createElement('div');
    header.style.cssText = `
      padding: 1.5rem;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      color: white;
      display: flex;
      justify-content: space-between;
      align-items: center;
    `;
    header.innerHTML = `
      <div>
        <h3 style="margin: 0; font-size: 1.1rem; font-weight: 600;">Chat Assistant</h3>
        <p style="margin: 0.25rem 0 0 0; font-size: 0.85rem; opacity: 0.9;">We're here to help</p>
      </div>
      <button id="behindcontext-chatbot-close" style="
        background: rgba(255, 255, 255, 0.2);
        border: none;
        color: white;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        line-height: 1;
      ">×</button>
    `;

    // Chat messages area
    var messagesArea = document.createElement('div');
    messagesArea.id = 'behindcontext-chatbot-messages';
    messagesArea.style.cssText = `
      flex: 1;
      overflow-y: auto;
      padding: 1.5rem;
      background: #f9fafb;
    `;

    // Welcome message
    var welcomeMsg = document.createElement('div');
    welcomeMsg.style.cssText = `
      background: white;
      padding: 1rem;
      border-radius: 12px;
      margin-bottom: 1rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    `;
    welcomeMsg.innerHTML = `
      <p style="margin: 0; color: #374151; line-height: 1.6;">
        Hello! I'm your AI assistant. How can I help you today?
      </p>
    `;
    messagesArea.appendChild(welcomeMsg);

    // Input area
    var inputArea = document.createElement('div');
    inputArea.style.cssText = `
      padding: 1rem 1.5rem;
      background: white;
      border-top: 1px solid #e5e7eb;
      display: flex;
      gap: 0.75rem;
    `;

    var input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Type your message...';
    input.style.cssText = `
      flex: 1;
      padding: 0.75rem 1rem;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      font-size: 0.95rem;
      outline: none;
    `;

    var sendButton = document.createElement('button');
    sendButton.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
      </svg>
    `;
    sendButton.style.cssText = `
      width: 44px;
      height: 44px;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
      border: none;
      border-radius: 12px;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s;
    `;

    // Send message function
    function sendMessage() {
      var message = input.value.trim();
      if (!message) return;

      // Add user message
      addMessage(message, 'user');
      input.value = '';

      // Show typing indicator
      var typing = addTypingIndicator();
      
      // Send to API
      fetch(config.apiUrl + '/api/chatbot/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatbotId: config.id,
          message: message,
          sessionId: getSessionId()
        })
      })
      .then(response => response.json())
      .then(data => {
        removeTypingIndicator(typing);
        addMessage(data.response || 'I apologize, but I couldn\'t process your request at the moment.', 'bot');
      })
      .catch(error => {
        removeTypingIndicator(typing);
        addMessage('I apologize, but I\'m having trouble connecting right now. Please try again later.', 'bot');
        console.error('Chatbot error:', error);
      });
    }

    input.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        sendMessage();
      }
    });

    sendButton.addEventListener('click', sendMessage);
    sendButton.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.05)';
    });
    sendButton.addEventListener('mouseleave', function() {
      this.style.transform = 'scale(1)';
    });

    inputArea.appendChild(input);
    inputArea.appendChild(sendButton);

    chatWindow.appendChild(header);
    chatWindow.appendChild(messagesArea);
    chatWindow.appendChild(inputArea);

    widget.appendChild(button);
    widget.appendChild(chatWindow);

    // Toggle chat window
    var isOpen = false;
    button.addEventListener('click', function() {
      isOpen = !isOpen;
      chatWindow.style.display = isOpen ? 'flex' : 'none';
    });

    document.getElementById('behindcontext-chatbot-close').addEventListener('click', function() {
      isOpen = false;
      chatWindow.style.display = 'none';
    });

    // Add message function
    function addMessage(text, type) {
      var messageDiv = document.createElement('div');
      messageDiv.style.cssText = `
        margin-bottom: 1rem;
        display: flex;
        ${type === 'user' ? 'justify-content: flex-end;' : 'justify-content: flex-start;'}
      `;

      var messageBubble = document.createElement('div');
      messageBubble.style.cssText = `
        max-width: 80%;
        padding: 0.75rem 1rem;
        border-radius: 12px;
        ${type === 'user' 
          ? 'background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; border-bottom-right-radius: 4px;'
          : 'background: white; color: #374151; border-bottom-left-radius: 4px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);'
        }
        line-height: 1.5;
        font-size: 0.95rem;
      `;
      messageBubble.textContent = text;

      messageDiv.appendChild(messageBubble);
      messagesArea.appendChild(messageDiv);
      messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    // Typing indicator
    function addTypingIndicator() {
      var typingDiv = document.createElement('div');
      typingDiv.className = 'behindcontext-typing';
      typingDiv.style.cssText = `
        margin-bottom: 1rem;
        display: flex;
        justify-content: flex-start;
      `;

      var typingBubble = document.createElement('div');
      typingBubble.style.cssText = `
        background: white;
        padding: 0.75rem 1rem;
        border-radius: 12px;
        border-bottom-left-radius: 4px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        display: flex;
        gap: 0.5rem;
      `;

      for (var i = 0; i < 3; i++) {
        var dot = document.createElement('div');
        dot.style.cssText = `
          width: 8px;
          height: 8px;
          background: #9ca3af;
          border-radius: 50%;
          animation: typing 1.4s infinite;
          animation-delay: ${i * 0.2}s;
        `;
        typingBubble.appendChild(dot);
      }

      typingDiv.appendChild(typingBubble);
      messagesArea.appendChild(typingDiv);
      messagesArea.scrollTop = messagesArea.scrollHeight;

      return typingDiv;
    }

    function removeTypingIndicator(typingDiv) {
      if (typingDiv && typingDiv.parentNode) {
        typingDiv.parentNode.removeChild(typingDiv);
      }
    }

    // Session ID
    function getSessionId() {
      var sessionId = sessionStorage.getItem('behindcontext_session_' + config.id);
      if (!sessionId) {
        sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        sessionStorage.setItem('behindcontext_session_' + config.id, sessionId);
      }
      return sessionId;
    }

    // Add typing animation
    var style = document.createElement('style');
    style.textContent = `
      @keyframes typing {
        0%, 60%, 100% {
          transform: translateY(0);
          opacity: 0.7;
        }
        30% {
          transform: translateY(-10px);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(style);

    // Append to body
    document.body.appendChild(widget);
  }

  // Expose global API
  window.BehindContextChatbot = {
    init: initChatbot
  };

  // Auto-initialize if script has ID
  if (config.id) {
    initChatbot({ id: config.id });
  }

})();

