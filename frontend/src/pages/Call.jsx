import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { socket } from '../socket';

export default function Call(){
  const { userId } = useParams(); // target user id to call
  const localVideo = useRef();
  const remoteVideo = useRef();
  const pcRef = useRef();
  const [status, setStatus] = useState('idle');
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);

  useEffect(()=>{
    socket.connect();
    const token = localStorage.getItem('token');
    if (token) socket.emit('authenticate', token);

    socket.on('incoming-call', async ({ fromUserId, offer }) => {
      setStatus('incoming');
      // auto-answer for demo
      await startLocalStream();
      pcRef.current = createPeerConnection(fromUserId);
      await pcRef.current.setRemoteDescription(offer);
      const answer = await pcRef.current.createAnswer();
      await pcRef.current.setLocalDescription(answer);
      socket.emit('answer-call', { toUserId: fromUserId, answer: pcRef.current.localDescription });
      setStatus('in-call');
      timerRef.current = setInterval(()=> setTimer(t=>t+1), 1000);
    });

    socket.on('call-answered', async ({ fromUserId, answer }) => {
      if (pcRef.current) {
        await pcRef.current.setRemoteDescription(answer);
        setStatus('in-call');
        timerRef.current = setInterval(()=> setTimer(t=>t+1), 1000);
      }
    });

    socket.on('call-ice-candidate', ({ fromUserId, candidate }) => {
      try { pcRef.current?.addIceCandidate(candidate); } catch (e) { console.error(e); }
    });

    return ()=>{ socket.off('incoming-call'); socket.off('call-answered'); socket.off('call-ice-candidate'); socket.disconnect(); clearInterval(timerRef.current); };
  }, []);

  const startLocalStream = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
    if (localVideo.current) localVideo.current.srcObject = stream;
    return stream;
  };

  const createPeerConnection = (remoteUserId) => {
    const pc = new RTCPeerConnection();
    pc.onicecandidate = (e) => {
      if (e.candidate) socket.emit('call-ice-candidate', { toUserId: remoteUserId, candidate: e.candidate });
    };
    pc.ontrack = (e) => {
      if (remoteVideo.current) remoteVideo.current.srcObject = e.streams[0];
    };
    // add local tracks
    const stream = localVideo.current?.srcObject;
    if (stream) {
      stream.getTracks().forEach(t => pc.addTrack(t, stream));
    }
    pcRef.current = pc;
    return pc;
  };

  const initiateCall = async () => {
    await startLocalStream();
    const pc = createPeerConnection(userId);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    const fromUserId = localStorage.getItem('userId') || '';
    socket.emit('call-user', { toUserId: userId, fromUserId, offer: pc.localDescription });
    setStatus('calling');
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2>Call</h2>
      <div className="grid grid-cols-2 gap-2">
        <video ref={localVideo} autoPlay muted playsInline style={{width:'100%'}} />
        <video ref={remoteVideo} autoPlay playsInline style={{width:'100%'}} />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button onClick={initiateCall} disabled={!userId} className="px-3 py-1 bg-green-500 text-white rounded">Call</button>
        <button onClick={()=>{ setMuted(s=>!s); if(localVideo.current?.srcObject){ localVideo.current.srcObject.getAudioTracks().forEach(t=>t.enabled = !muted); } }} className="px-3 py-1 bg-gray-200 rounded">{muted ? 'Unmute' : 'Mute'}</button>
        <button onClick={()=>{ setCameraOff(s=>!s); if(localVideo.current?.srcObject){ localVideo.current.srcObject.getVideoTracks().forEach(t=>t.enabled = !cameraOff); } }} className="px-3 py-1 bg-gray-200 rounded">{cameraOff ? 'Camera On' : 'Camera Off'}</button>
        <button onClick={()=>{ /* hang up */ pcRef.current?.close(); setStatus('idle'); setTimer(0); clearInterval(timerRef.current); }} className="px-3 py-1 bg-red-500 text-white rounded">Hang up</button>
        <div className="ml-3">Status: {status} {timer>0 && `• ${Math.floor(timer/60)}:${String(timer%60).padStart(2,'0')}`}</div>
      </div>
      <p className="mt-4 text-sm">Note: For real deployments, use HTTPS and a TURN server (coturn) for NAT traversal.</p>
    </div>
  );
}
