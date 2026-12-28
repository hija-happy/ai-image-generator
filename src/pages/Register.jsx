import { useState } from 'react';
import { Link } from 'react-router-dom';
import pic1 from '../assets/pic1.jpg';
import Navbar from '../components/layout/Navbar.jsx';
import { GoogleIcon, InfoIcon } from '../components/ui/Icons.jsx';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setNotice('Account registration is not connected yet. You can use the Studio directly without signing up.');
  };

  return (
    <div className="min-h-screen bg-[#09090d] text-[#f4f4f7] flex flex-col">
      <Navbar />

      <main className="flex flex-1 flex-col lg:flex-row">
        <div className="relative hidden lg:block lg:w-1/2 overflow-hidden border-r border-white/[0.08]">
          <img
            src={pic1}
            alt="Creative hero visual artwork"
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090d]/85 via-[#09090d]/25 to-transparent" />
          <div className="absolute bottom-10 left-10 right-10">
            <p className="text-xl font-semibold text-white">Start generating crisp landing page visuals.</p>
            <p className="mt-2 text-sm text-[#c8c8d8]">
              Built-in guardrails and 5-layer prompt structure included out of the box.
            </p>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
          <div className="studio-card w-full max-w-md rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Create your account</h1>
              <p className="mt-1.5 text-sm text-[#9898a6]">
                Already have an account?{' '}
                <Link to="/login" className="text-violet-400 hover:text-violet-300 font-medium">
                  Sign in
                </Link>
              </p>
            </div>

            {notice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-100"
              >
                <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="register-username" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9898a6]">
                  Username
                </label>
                <input
                  id="register-username"
                  type="text"
                  autoComplete="username"
                  placeholder="yourhandle"
                  value={formData.username}
                  onChange={(e) => setFormData((prev) => ({ ...prev, username: e.target.value }))}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#181822] px-3.5 py-2.5 text-sm text-white placeholder-[#6e6e7d] focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="register-email" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9898a6]">
                  Email
                </label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#181822] px-3.5 py-2.5 text-sm text-white placeholder-[#6e6e7d] focus:border-violet-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="register-password" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9898a6]">
                  Password
                </label>
                <input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#181822] px-3.5 py-2.5 text-sm text-white placeholder-[#6e6e7d] focus:border-violet-400 focus:outline-none"
                />
              </div>

              <button type="submit" className="btn-primary w-full py-2.5 text-sm">
                Create account
              </button>
            </form>

            <div className="flex items-center gap-3 text-xs text-[#8d8d9e]">
              <span className="h-px flex-1 bg-white/[0.08]" />
              <span>or</span>
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <button
              type="button"
              onClick={() => setNotice('Google sign-up is not configured in this local build. Open Studio directly to generate images.')}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] py-2.5 text-sm font-medium text-white hover:bg-white/[0.08] transition-colors"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>

            <div className="text-center pt-1">
              <Link to="/prompt" className="text-xs font-medium text-violet-300 hover:text-violet-200">
                Continue straight to Studio →
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Register;
