import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import LandingPage from './pages/Landing.jsx';

const PromptPage = lazy(() => import('./pages/PromptPage.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));

function RouteFallback() {
  return (
    <div className="min-h-screen bg-[#09090d] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-[#9898a6]" role="status" aria-live="polite">
        <div className="h-8 w-8 rounded-full border-2 border-violet-500/30 border-t-violet-400 animate-spin" />
        <span className="text-sm">Loading workspace…</span>
      </div>
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/prompt" element={<PromptPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Suspense>
  );
}

export default App;
