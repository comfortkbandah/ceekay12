import React, { useEffect, useRef, useState } from 'react';
import { socket } from '../socket';
import { useLocation } from 'react-router-dom';
import api from '../api';

export default function Chat(){
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const toUserId = params.get('user'); // if set, this is a private chat
  const room = 'global'; // simple global room for demo
  const bottomRef = useRef();

  useEffect(()=>{
    socket.connect();
    const tokenForSocket = null;
    if (!toUserId) socket.emit('join-room', room);
    socket.on('chat-message', (m) => setMessages(prev=>[...prev, m]));
    socket.on('private-message', (m) => setMessages(prev=>[...prev, m]));
    return ()=>{ socket.off('chat-message'); socket.off('private-message'); socket.disconnect(); };
  },[toUserId]);

  useEffect(()=>{ bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = ()=>{
    if (!text) return;
    if (toUserId) {
      socket.emit('private-message', { toUserId, message: text });
    } else {
      socket.emit('chat-message', { toRoom: room, message: text, fromUser: localStorage.getItem('username') || 'anon' });
    }
    setText('');
  };

  const renderMessage = (m, idx) => {
    const meId = localStorage.getItem('userId');
    const isMe = m.from?._id === meId || m.from === meId || (m.fromUser && m.fromUser === localStorage.getItem('username'));
    return (
      <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-[70%] p-3 rounded-lg my-1 ${isMe ? 'bg-sky-500 text-white rounded-br-none' : 'bg-gray-100 text-black rounded-bl-none'}`}>
          <div className="text-sm">{m.from?.username || m.fromUser || 'anon'}</div>
          <div className="mt-1">{m.message || m.message}</div>
          <div className="text-xs mt-1 opacity-70">{new Date(m.createdAt || m.createdAt).toLocaleString()}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2 className="text-xl mb-2">{toUserId ? 'Private chat' : 'Chat (demo)'}</h2>
      <div className="border p-3 h-80 overflow-auto flex flex-col">
        {messages.map((m,i)=> renderMessage(m,i))}
        <div ref={bottomRef} />
      </div>
      <div className="mt-2 flex gap-2">
        <input value={text} onChange={e=>setText(e.target.value)} placeholder="Message" className="flex-1 p-2 border rounded" />
        <button onClick={send} className="px-4 py-2 bg-sky-500 text-white rounded">Send</button>
      </div>
    </div>
  );
}
