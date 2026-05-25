import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import './styles/global.css';

import LandingPage from './pages/LandingPage';



import KioskPage from './pages/KioskPage';
import CounsellorPage from './pages/CounsellorPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Main Landing */}
        <Route path="/" element={<LandingPage />} />

        {/* School */}
        <Route path="/school" element={<KioskPage />} />
        {/* Counsellor */}
        <Route path="/counsellor" element={<CounsellorPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}