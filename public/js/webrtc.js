const peers = {};
const config = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
let localStream;
let isMuted = false;
let isVideoOff = false;

window.addEventListener('load', async () => {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    document.getElementById('local-video').srcObject = localStream;
  } catch (err) {
    alert('Could not access camera/mic: ' + err.message);
  }
});

socket.on('user-connected', async (userId) => {
  const peer = createPeer(userId);
  peers[userId] = peer;
  localStream.getTracks().forEach(track => peer.addTrack(track, localStream));
  const offer = await peer.createOffer();
  await peer.setLocalDescription(offer);
  socket.emit('offer', { roomId, offer, to: userId });
});

socket.on('offer', async ({ offer, from }) => {
  const peer = createPeer(from);
  peers[from] = peer;
  localStream.getTracks().forEach(track => peer.addTrack(track, localStream));
  await peer.setRemoteDescription(new RTCSessionDescription(offer));
  const answer = await peer.createAnswer();
  await peer.setLocalDescription(answer);
  socket.emit('answer', { roomId, answer, to: from });
});

socket.on('answer', async ({ answer, from }) => {
  if (peers[from]) await peers[from].setRemoteDescription(new RTCSessionDescription(answer));
});

socket.on('ice-candidate', ({ candidate, from }) => {
  if (peers[from]) peers[from].addIceCandidate(new RTCIceCandidate(candidate));
});

function createPeer(userId) {
  const peer = new RTCPeerConnection(config);
  peer.onicecandidate = (e) => {
    if (e.candidate) socket.emit('ice-candidate', { roomId, candidate: e.candidate, to: userId });
  };
  peer.ontrack = (e) => addRemoteVideo(userId, e.streams[0]);
  return peer;
}

function addRemoteVideo(userId, stream) {
  if (document.getElementById(userId)) return;
  const wrapper = document.createElement('div');
  wrapper.classList.add('video-wrapper');
  const video = document.createElement('video');
  video.id = userId;
  video.srcObject = stream;
  video.autoplay = true;
  video.playsinline = true;
  const label = document.createElement('span');
  label.textContent = userId;
  wrapper.appendChild(video);
  wrapper.appendChild(label);
  document.getElementById('video-grid').appendChild(wrapper);
}

function toggleMute() {
  isMuted = !isMuted;
  localStream.getAudioTracks().forEach(track => track.enabled = !isMuted);
  document.getElementById('mute-btn').textContent = isMuted ? 'Unmute' : 'Mute';
}

function toggleVideo() {
  isVideoOff = !isVideoOff;
  localStream.getVideoTracks().forEach(track => track.enabled = !isVideoOff);
  document.getElementById('video-btn').textContent = isVideoOff ? 'Start Video' : 'Stop Video';
}

async function shareScreen() {
  try {
    const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const screenTrack = screenStream.getTracks()[0];
    Object.values(peers).forEach(peer => {
      const sender = peer.getSenders().find(s => s.track && s.track.kind === 'video');
      if (sender) sender.replaceTrack(screenTrack);
    });
    document.getElementById('local-video').srcObject = screenStream;
    screenTrack.onended = async () => {
      const cameraTrack = localStream.getVideoTracks()[0];
      Object.values(peers).forEach(peer => {
        const sender = peer.getSenders().find(s => s.track && s.track.kind === 'video');
        if (sender) sender.replaceTrack(cameraTrack);
      });
      document.getElementById('local-video').srcObject = localStream;
    };
  } catch (err) {
    alert('Screen sharing failed: ' + err.message);
  }
}
