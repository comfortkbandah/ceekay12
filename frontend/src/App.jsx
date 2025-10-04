import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Feed from './pages/Feed';
import Chat from './pages/Chat';
import Navbar from './components/Navbar';
import Users from './pages/Users';
import Call from './pages/Call';

function PrivateRoute({ children }) {
  return localStorage.getItem('userId') ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/feed" element={<PrivateRoute><Feed /></PrivateRoute>} />
        <Route path="/chat" element={<PrivateRoute><Chat /></PrivateRoute>} />
        <Route path="/users" element={<PrivateRoute><Users /></PrivateRoute>} />
        <Route path="/call/:userId" element={<PrivateRoute><Call /></PrivateRoute>} />
        <Route path="/" element={<Navigate to="/feed" />} />
      </Routes>
    </BrowserRouter>
  );
}
