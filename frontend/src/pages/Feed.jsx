import React, { useEffect, useState } from 'react';
import API from '../api';

export default function Feed(){
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);

  const load = async ()=>{ const res = await API.get('/posts'); setPosts(res.data); };
  useEffect(()=>{ load(); }, []);

  const submit = async (e)=>{
    e.preventDefault();
    const fd = new FormData(); fd.append('text', text); if (image) fd.append('image', image);
    const res = await API.post('/posts', fd); setPosts(prev=>[res.data, ...prev]); setText(''); setImage(null);
  };

  const apiBase = (import.meta.env.VITE_API_BASE?.replace('/api','') || 'http://localhost:5000');

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2 className="text-xl">Feed</h2>
      <form onSubmit={submit} className="mt-3 space-y-2 p-4 bg-white rounded shadow">
        <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="What's happening?" className="w-full p-2 border rounded" />
        <input type="file" accept="image/*" onChange={e=>setImage(e.target.files[0])} />
        <button type="submit" className="px-4 py-2 bg-pink-500 text-white rounded">Post</button>
      </form>

      <div className="mt-6 space-y-4">
        {posts.map(p=> (
          <div key={p._id} className="p-3 border rounded bg-white shadow">
            <div className="flex items-center gap-2">
              <img src={apiBase + p.author.avatarUrl} width={40} height={40} alt="avatar" className="rounded-full" />
              <strong>{p.author.username}</strong>
            </div>
            <p className="mt-2">{p.text}</p>
            {p.imageUrl && <img src={apiBase + p.imageUrl} alt="post" style={{maxWidth:'100%'}} />}
          </div>
        ))}
      </div>
    </div>
  );
}
