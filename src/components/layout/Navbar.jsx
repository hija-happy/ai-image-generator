import { Link, useLocation } from 'react-router-dom';
import { SparklesIcon } from '../ui/Icons.jsx';

export default function Navbar() {
  const { pathname } = useLocation();

  const navLinkClass = (path) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      pathname === path
        ? 'bg-white/10 text-white'
        : 'text-[#a1a1b5] hover:text-white hover:bg-white/5'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#09090d]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-white group">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 shadow-lg shadow-violet-500/20">
            <SparklesIcon className="h-4 w-4 text-white" />
          </span>
          <span className="text-sm font-semibold tracking-tight sm:text-base">
            Pixel<span className="text-violet-400">Prompt</span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
          <Link to="/" className={navLinkClass('/')}>
            Overview
          </Link>
          <Link to="/prompt" className={navLinkClass('/prompt')}>
            Studio
          </Link>
          <Link
            to="/login"
            className="hidden sm:inline-flex px-3 py-1.5 rounded-lg text-sm font-medium text-[#a1a1b5] hover:text-white hover:bg-white/5 transition-colors"
          >
            Sign in
          </Link>
          {pathname !== '/prompt' && (
            <Link to="/prompt" className="btn-primary ml-1 px-3.5 py-1.5 text-xs sm:text-sm">
              Open Studio
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
