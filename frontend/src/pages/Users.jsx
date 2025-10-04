import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

export default function Users(){
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const nav = useNavigate();

  const search = async (e) => {
    e.preventDefault();
    const res = await API.get('/users', { params: { search: q } });
    setResults(res.data);
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2>Find people</h2>
      <form onSubmit={search} className="mt-2 flex gap-2">
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search username" className="flex-1 p-2 border rounded" />
        <button type="submit" className="px-3 py-1 bg-pink-500 text-white rounded">Search</button>
      </form>
      <div className="mt-4 space-y-3">
        {results.map(u => (
          <div key={u._id} className="flex items-center gap-3 p-2 border rounded">
            <img src={(import.meta.env.VITE_API_BASE?.replace('/api','') || 'http://localhost:5000') + u.avatarUrl} width={48} height={48} alt="avatar" className="rounded-full" />
            <div className="flex-1">
              <div className="font-bold">{u.username}</div>
              <div className="text-sm">{u.displayName}</div>
            </div>
            <div className="space-x-2">
              <button onClick={()=>nav('/chat?user='+u._id)} className="px-3 py-1 bg-sky-500 text-white rounded">Message</button>
              <button onClick={()=>nav('/call/'+u._id)} className="px-3 py-1 bg-green-500 text-white rounded">Call</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
