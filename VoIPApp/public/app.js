const socket = io('/');
const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');
const startCallBtn = document.getElementById('startCallBtn');
const shareScreenBtn = document.getElementById('shareScreenBtn');
const startRecordBtn = document.getElementById('startRecordBtn');
const stopRecordBtn = document.getElementById('stopRecordBtn');

let localStream;
let remoteStream;
let peerConnection;
let mediaRecorder;
let recordedChunks = [];
const roomId = "test-room"; // Ek default room demo ke liye

const configuration = {
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
};

async function initCamera() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideo.srcObject = localStream;
    } catch (err) {
        console.error("Camera access error:", err);
        alert("Camera access nahi mila! Please browser permission check karo ya background apps close karo.");
    }
}

initCamera();
function createPeerConnection() {
    peerConnection = new RTCPeerConnection(configuration);

    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit('ice-candidate', event.candidate, roomId);
        }
    };

    peerConnection.ontrack = (event) => {
        remoteVideo.srcObject = event.streams[0];
    };

    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });
}

startCallBtn.addEventListener('click', async () => {
    socket.emit('join-room', roomId);
    createPeerConnection();

    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    socket.emit('offer', offer, roomId);
});

socket.on('offer', async (offer) => {
    createPeerConnection();
    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    socket.emit('answer', answer, roomId);
});

socket.on('answer', async (answer) => {
    await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
});

socket.on('ice-candidate', async (candidate) => {
    try {
        await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (e) {
        console.error('Error adding received ice candidate', e);
    }
});

shareScreenBtn.addEventListener('click', async () => {
    try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        const screenTrack = screenStream.getVideoTracks()[0];
        
        const sender = peerConnection.getSenders().find(s => s.track.kind === screenTrack.kind);
        sender.replaceTrack(screenTrack);
        
        localVideo.srcObject = screenStream;

        screenTrack.onended = () => {
            const videoTrack = localStream.getVideoTracks()[0];
            sender.replaceTrack(videoTrack);
            localVideo.srcObject = localStream;
        };
    } catch (err) {
        console.error("Error sharing screen:", err);
    }
});

startRecordBtn.addEventListener('click', () => {
    recordedChunks = [];
    let streamToRecord = localVideo.srcObject; 
    
    mediaRecorder = new MediaRecorder(streamToRecord);
    
    mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };

    mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        document.body.appendChild(a);
        a.style = 'display: none';
        a.href = url;
        a.download = 'voip_call_recording.webm';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    mediaRecorder.start();
    startRecordBtn.disabled = true;
    stopRecordBtn.disabled = false;
});

stopRecordBtn.addEventListener('click', () => {
    mediaRecorder.stop();
    startRecordBtn.disabled = false;
    stopRecordBtn.disabled = true;
});
