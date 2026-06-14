async function uploadFile(file) {
  if (!file) return;

  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    alert('File too large! Max size is 10MB.');
    return;
  }

  const box = document.getElementById('chat-box');
  const uploading = document.createElement('div');
  uploading.style.cssText = 'text-align:center;color:#aaa;font-size:0.8rem;padding:4px;';
  uploading.textContent = 'Uploading ' + file.name + '...';
  box.appendChild(uploading);

  try {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/files/upload', {
      method: 'POST',
      body: formData
    });

    const data = await res.json();

    if (res.ok) {
      uploading.remove();
      socket.emit('chat-message', {
        roomId,
        sender: username,
        type: 'file',
        text: 'File: <a href="' + data.url + '" target="_blank" style="color:#4fc3f7;">' + data.name + '</a>'
      });
    } else {
      uploading.textContent = 'Upload failed!';
    }
  } catch (err) {
    uploading.textContent = 'Upload error: ' + err.message;
  }

  document.getElementById('file-input').value = '';
}
