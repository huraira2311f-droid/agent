const chatButton = document.getElementById('chatButton');
const chatWindow = document.getElementById('chatWindow');
const closeButton = document.getElementById('closeButton');
const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const messages = document.getElementById('messages');
const typing = document.getElementById('typing');

function toggleChat() {
  chatWindow.classList.toggle('open');
}

chatButton.addEventListener('click', toggleChat);
closeButton.addEventListener('click', toggleChat);

function addMessage(text, role = 'bot') {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role === 'user' ? 'user-message' : 'bot-message'}`;
  messageDiv.innerHTML = `
    <div class="message-avatar">${role === 'user' ? '👤' : '🤖'}</div>
    <div class="message-content"><p>${text}</p></div>
  `;
  messages.appendChild(messageDiv);
  messages.scrollTop = messages.scrollHeight;
}

function showTyping(show) {
  typing.classList.toggle('hidden', !show);
}

function sendMessage(messageText) {
  if (!messageText.trim()) return;

  addMessage(messageText, 'user');
  userInput.value = '';
  showTyping(true);

  fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: messageText, history: [] })
  })
    .then(async (res) => {
      const data = await res.json();
      showTyping(false);
      if (data && data.success && data.answer) {
        addMessage(data.answer, 'bot');
      } else {
        addMessage(data.error || 'Sorry, mujhe jawaab dene mein problem hui.', 'bot');
      }
    })
    .catch(() => {
      showTyping(false);
      addMessage('Server response failed. Please try again.', 'bot');
    });
}

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  sendMessage(userInput.value);
});

document.querySelectorAll('.quick-questions button').forEach((button) => {
  button.addEventListener('click', () => {
    sendMessage(button.getAttribute('data-question'));
  });
});
