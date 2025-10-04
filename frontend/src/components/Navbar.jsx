import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Navbar(){
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [avatarUrl, setAvatarUrl] = useState(localStorage.getItem('avatarUrl') || null);
  useEffect(()=>{
  },[]);
  const logout = async ()=>{
    try{ await api.post('/auth/logout'); }catch(e){}
    localStorage.removeItem('username'); localStorage.removeItem('userId'); localStorage.removeItem('avatarUrl');
    window.__setAccessToken && window.__setAccessToken(null);
    window.location.href = '/login';
  };
  return (
    <nav className="bg-gradient-to-r from-pink-500 to-sky-500 p-3 text-white flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Link to="/feed" className="font-bold text-lg">Comfortk Social</Link>
      </div>
      <div className="flex items-center gap-3">
        <Link to="/users" className="px-3 py-1 rounded hover:bg-white/20">Find people</Link>
        <Link to="/chat" className="px-3 py-1 rounded hover:bg-white/20">Chat</Link>
        <div className="flex items-center gap-2">
          {avatarUrl ? <img src={avatarUrl} className="w-8 h-8 rounded-full" alt="avatar" /> : <div className="w-8 h-8 rounded-full bg-white/30"/>}
          <span className="hidden sm:inline">{username}</span>
        </div>
        <button onClick={logout} className="ml-2 px-3 py-1 bg-white text-black rounded">Logout</button>
      </div>
    </nav>
  );
}
