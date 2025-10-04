import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const [form, setForm] = useState({ emailOrPhone: '', password: '' });
  const [err, setErr] = useState('');
  const nav = useNavigate();
  const submit = async (e)=>{
    e.preventDefault();
    try{ const res = await API.post('/auth/login', form); window.__setAccessToken && window.__setAccessToken(res.data.accessToken); localStorage.setItem('username', res.data?.user?.username || ''); localStorage.setItem('userId', res.data?.user?.id || ''); localStorage.setItem('avatarUrl', res.data?.user?.avatarUrl || ''); nav('/feed'); }
    catch(err){ setErr(err.response?.data?.error || 'Error'); }
  };
  return (
    <div className="p-4 max-w-md mx-auto">
      <h2 className="text-2xl">Login</h2>
      <form onSubmit={submit} className="space-y-3 mt-4">
        <input required placeholder="email or phone" value={form.emailOrPhone} onChange={e=>setForm({...form,emailOrPhone:e.target.value})} className="w-full" />
        <input required type="password" placeholder="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="w-full" />
        <button type="submit" className="px-4 py-2 bg-pink-500 text-white rounded">Login</button>
        {err && <p className="text-red-600">{err}</p>}
      </form>
    </div>
  );
}
