const urlParams = new URLSearchParams(window.location.search);
const roomId = urlParams.get('room');
const username = localStorage.getItem('username');
const token = localStorage.getItem('token');

if (!token || !username) window.location.href = '/index.html';

document.getElementById('room-id-display').textContent = 'Room: ' + roomId;

const socket = io();

socket.emit('join-room', roomId, username);

function sendChat() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  socket.emit('chat-message', { roomId, sender: username, text, type: 'text' });
  input.value = '';
}

socket.on('chat-message', (data) => {
  const box = document.getElementById('chat-box');
  const bubble = document.createElement('div');
  bubble.classList.add('bubble');
  if (data.sender === username) bubble.classList.add('me');
  bubble.innerHTML = '<b>' + data.sender + ':</b> ' + data.text;
  box.appendChild(bubble);
  box.scrollTop = box.scrollHeight;
});

function leaveRoom() {
  window.location.href = '/index.html';
}

socket.on('user-connected', (userId) => {
  const box = document.getElementById('chat-box');
  const notice = document.createElement('div');
  notice.style.cssText = 'text-align:center;color:#4caf50;font-size:0.8rem;padding:4px;';
  notice.textContent = userId + ' joined the room';
  box.appendChild(notice);
});

socket.on('user-disconnected', (userId) => {
  const box = document.getElementById('chat-box');
  const notice = document.createElement('div');
  notice.style.cssText = 'text-align:center;color:#e94560;font-size:0.8rem;padding:4px;';
  notice.textContent = userId + ' left the room';
  box.appendChild(notice);
  const video = document.getElementById(userId);
  if (video) video.parentElement.remove();
});
