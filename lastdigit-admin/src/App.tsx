import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import UploadResult from './pages/UploadResult';
import UploadFax from './pages/UploadFax';
import PrivacyPage from './pages/privacyPage';
import './App.css';

export type LotteryType = 'singapore' | 'dear';
export type Screen = 'home' | 'upload-result' | 'upload-fax';

function AdminApp() {
  const [screen, setScreen] = useState<Screen>('home');
  const [lotteryType, setLotteryType] = useState<LotteryType>('singapore');

  const goHome = () => setScreen('home');
  const navigate = (s: Screen) => setScreen(s);

  return (
    <>
      {screen === 'home' && <Home onNavigate={navigate} />}
      {screen === 'upload-result' && (
        <UploadResult
          lotteryType={lotteryType}
          onChangeLotteryType={setLotteryType}
          onBack={goHome}
        />
      )}
      {screen === 'upload-fax' && (
        <UploadFax
          lotteryType={lotteryType}
          onChangeLotteryType={setLotteryType}
          onBack={goHome}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<AdminApp />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
