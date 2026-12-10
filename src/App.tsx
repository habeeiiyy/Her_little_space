import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LoginScreen } from './components/LoginScreen';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SessionDataProvider, useSessionData } from './context/SessionDataContext';
import { BreathePage } from './pages/BreathePage';
import { JournalPage } from './pages/JournalPage';
import { LettersPage } from './pages/LettersPage';
import { MoodsPage } from './pages/MoodsPage';
import { QuotesPage } from './pages/QuotesPage';
import { SanctuaryPage } from './pages/SanctuaryPage';

function GamesTabRedirect() {
  const { setBreatheActiveTab } = useSessionData();

  useEffect(() => {
    setBreatheActiveTab('games');
  }, [setBreatheActiveTab]);

  return <Navigate to="/breathe" replace />;
}

function AuthenticatedGate() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<SanctuaryPage />} />
        <Route path="/moods" element={<MoodsPage />} />
        <Route path="/quotes" element={<QuotesPage />} />
        <Route path="/breathe" element={<BreathePage />} />
        <Route path="/games" element={<GamesTabRedirect />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/letters" element={<LettersPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <AuthProvider>
      <SessionDataProvider>
        <AuthenticatedGate />
      </SessionDataProvider>
    </AuthProvider>
  );
}

export default App;
