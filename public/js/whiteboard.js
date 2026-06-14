const canvas = document.getElementById('whiteboard');
const ctx = canvas.getContext('2d');
let drawing = false;
let lastX = 0;
let lastY = 0;

canvas.addEventListener('mousedown', (e) => {
  drawing = true;
  [lastX, lastY] = [e.offsetX, e.offsetY];
});

canvas.addEventListener('mouseup', () => drawing = false);
canvas.addEventListener('mouseleave', () => drawing = false);

canvas.addEventListener('mousemove', (e) => {
  if (!drawing) return;
  const color = document.getElementById('wb-color').value;
  const size = document.getElementById('wb-size').value;
  drawLine(lastX, lastY, e.offsetX, e.offsetY, color, size);
  socket.emit('draw', { roomId, x1: lastX, y1: lastY, x2: e.offsetX, y2: e.offsetY, color, size });
  [lastX, lastY] = [e.offsetX, e.offsetY];
});

socket.on('draw', (data) => {
  drawLine(data.x1, data.y1, data.x2, data.y2, data.color, data.size);
});

function drawLine(x1, y1, x2, y2, color, size) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = size;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function clearBoard() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  socket.emit('clear-board', roomId);
}

socket.on('clear-board', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

canvas.addEventListener('touchstart', (e) => {
  const touch = e.touches[0];
  const rect = canvas.getBoundingClientRect();
  drawing = true;
  [lastX, lastY] = [touch.clientX - rect.left, touch.clientY - rect.top];
});

canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (!drawing) return;
  const touch = e.touches[0];
  const rect = canvas.getBoundingClientRect();
  const x = touch.clientX - rect.left;
  const y = touch.clientY - rect.top;
  const color = document.getElementById('wb-color').value;
  const size = document.getElementById('wb-size').value;
  drawLine(lastX, lastY, x, y, color, size);
  socket.emit('draw', { roomId, x1: lastX, y1: lastY, x2: x, y2: y, color, size });
  [lastX, lastY] = [x, y];
}, { passive: false });

canvas.addEventListener('touchend', () => drawing = false);
