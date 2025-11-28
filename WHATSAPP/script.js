const messages = document.getElementById('messages');
const sendBtn = document.getElementById('sendBtn');
const messageInput = document.getElementById('messageInput');
const fileInput = document.getElementById('fileInput');
const imageBtn = document.getElementById('imageBtn');
const recordBtn = document.getElementById('recordBtn');

sendBtn.onclick = () => {
  const text = messageInput.value.trim();
  if (!text) return;
  addMessage(text);
  messageInput.value = '';
};

function addMessage(content, type = 'text') {
  const div = document.createElement('div');
  div.className = 'message';

  if (type === 'text') {
    div.textContent = content;
  } else if (type === 'image') {
    const img = document.createElement('img');
    img.src = content;
    img.onclick = () => openImage(content);
    div.appendChild(img);
  } else if (type === 'audio') {
    const audio = document.createElement('audio');
    audio.src = content;
    audio.controls = true;
    div.appendChild(audio);
  }

  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

imageBtn.onclick = () => fileInput.click();

fileInput.onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => addMessage(e.target.result, 'image');
  reader.readAsDataURL(file);
};

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

recordBtn.onclick = async () => {
  if (isRecording) {
    mediaRecorder.stop();
    isRecording = false;
    recordBtn.textContent = '🎤';
    recordBtn.style.background = '#25D366';
    return;
  }

  try {
  // Get the raw microphone stream and record directly from it.
  // Recording from the raw stream avoids audio codec/mime-type mismatches
  // that can make the resulting Blob unplayable in some browsers.
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];
    mediaRecorder.start();
    isRecording = true;
    recordBtn.textContent = '⏹️';
    recordBtn.style.background = '#ff3b30';

    mediaRecorder.ondataavailable = e => {
      if (e.data.size > 0) audioChunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      console.log('Запись остановлена, аудио частей:', audioChunks.length);
      if (audioChunks.length === 0) {
        alert('Звук не записан. Проверь разрешение микрофона.');
        return;
      }
      // Use the MIME type reported by the recorded chunks when possible.
      // Some browsers (Chrome) produce 'audio/webm', others may produce 'audio/ogg'.
      const inferredType = audioChunks[0] && audioChunks[0].type ? audioChunks[0].type : 'audio/webm';
      const blob = new Blob(audioChunks, { type: inferredType });
      console.log('Created audio blob, type:', blob.type, 'size:', blob.size);
      const audioUrl = URL.createObjectURL(blob);
      addMessage(audioUrl, 'audio');
      // Optional: revoke the object URL later if you add a download flow.
    };

  } catch (err) {
    alert('Ошибка: доступ к микрофону запрещён.');
    console.error(err);
  }
};

const modal = document.getElementById('imageModal');
const modalImg = document.getElementById('modalImage');
const closeModal = document.querySelector('.close');

function openImage(src) {
  modal.style.display = 'flex';
  modalImg.src = src;
}

closeModal.onclick = () => modal.style.display = 'none';
window.onclick = e => { if (e.target === modal) modal.style.display = 'none'; };
