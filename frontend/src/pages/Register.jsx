import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

export default function Register(){
  const [form, setForm] = useState({ username: '', emailOrPhone: '', password: '', displayName: '' });
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!avatar) return setError('Profile picture is required');
    const fd = new FormData();
    fd.append('username', form.username);
    fd.append('emailOrPhone', form.emailOrPhone);
    fd.append('password', form.password);
    fd.append('displayName', form.displayName);
    fd.append('avatar', avatar);
    try{
      const res = await API.post('/auth/register', fd);
      // set access token in memory
      window.__setAccessToken && window.__setAccessToken(res.data.accessToken);
      localStorage.setItem('userId', res.data?.user?.id || '');
      localStorage.setItem('username', res.data?.user?.username || '');
      localStorage.setItem('avatarUrl', res.data?.user?.avatarUrl || '');
      nav('/feed');
    }catch(err){ setError(err.response?.data?.error || 'Error'); }
  };

  return (
    <div className="p-4 max-w-md mx-auto">
      <h2 className="text-2xl">Register — Comfortk Social</h2>
      <form onSubmit={submit} className="space-y-3 mt-4">
        <input required placeholder="username" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} className="w-full" />
        <input required placeholder="email or phone (login only)" value={form.emailOrPhone} onChange={e=>setForm({...form,emailOrPhone:e.target.value})} className="w-full" />
        <input required type="password" placeholder="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="w-full" />
        <input placeholder="display name (optional)" value={form.displayName} onChange={e=>setForm({...form,displayName:e.target.value})} className="w-full" />
        <div>
          <label>Profile picture (required)</label>
          <input required type="file" accept="image/*" onChange={e=>setAvatar(e.target.files[0])} />
        </div>
        <button type="submit" className="px-4 py-2 bg-pink-500 text-white rounded">Register</button>
        {error && <p className="text-red-600">{error}</p>}
      </form>
    </div>
  );
}
