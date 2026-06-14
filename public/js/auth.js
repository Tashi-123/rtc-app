function showTab(tab) {
  document.getElementById('login').style.display = tab === 'login' ? 'flex' : 'none';
  document.getElementById('register').style.display = tab === 'register' ? 'flex' : 'none';
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', (i === 0 && tab === 'login') || (i === 1 && tab === 'register'));
  });
}

async function register() {
  const username = document.getElementById('reg-username').value.trim();
  const password = document.getElementById('reg-password').value.trim();
  const msg = document.getElementById('reg-msg');
  if (!username || !password) return msg.textContent = 'Please fill in all fields';
  const res = await fetch('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (res.ok) {
    msg.style.color = '#4caf50';
    msg.textContent = 'Registered! Please login.';
    showTab('login');
  } else {
    msg.textContent = 'Error: ' + data.error;
  }
}

async function login() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value.trim();
  const msg = document.getElementById('login-msg');
  if (!username || !password) return msg.textContent = 'Please fill in all fields';
  const res = await fetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (res.ok) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
    const roomId = prompt('Enter Room ID to join (or create new):') || 'room-' + Date.now();
    window.location.href = '/room.html?room=' + roomId;
  } else {
    msg.textContent = 'Error: ' + data.error;
  }
}
