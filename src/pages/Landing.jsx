import { useRef } from 'react';
import { Link } from 'react-router-dom';
import AmbientBackdrop from '../components/layout/AmbientBackdrop.jsx';
import Navbar from '../components/layout/Navbar.jsx';
import {
  ArrowRightIcon,
  ImageIcon,
  RefreshIcon,
  SparklesIcon,
} from '../components/ui/Icons.jsx';
import { useGsapMotion } from '../hooks/useGsapMotion.js';

const FEATURES = [
  {
    icon: SparklesIcon,
    title: '5-Layer Prompt Engine',
    description:
      'Combines system style, product context, visual direction, composition space, and negative guardrails automatically.',
  },
  {
    icon: RefreshIcon,
    title: 'Live UX Guardrails',
    description:
      'Catches hardware/SaaS mismatches and uncommon tone pairings before generation so every render stays on-brand.',
  },
  {
    icon: ImageIcon,
    title: 'Studio History & Remix',
    description:
      'Saves generated visuals locally with Blob URLs, lets you inspect fullscreen, download PNGs, and remix settings.',
  },
];

const LandingPage = () => {
  const containerRef = useRef(null);

  useGsapMotion(
    containerRef,
    (gsap) => {
      gsap.from('[data-hero]', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    []
  );

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#09090d] text-[#f4f4f7]">
      <AmbientBackdrop variant="landing" />
      <Navbar />

      <main
        ref={containerRef}
        className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-4 pb-20 pt-16 text-center sm:px-6 sm:pt-24"
      >
        <span
          data-hero
          className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-medium text-violet-200"
        >
          <SparklesIcon className="h-3.5 w-3.5" />
          <span>AI Hero Visual Studio</span>
        </span>

        <h1
          data-hero
          className="mt-6 max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]"
        >
          Create{' '}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
            conversion-ready hero visuals
          </span>{' '}
          in seconds
        </h1>

        <p
          data-hero
          className="mt-5 max-w-2xl text-base text-[#a1a1b5] sm:text-lg leading-relaxed"
        >
          Skip brittle prompt trial-and-error. PixelPrompt structures product context, art direction, and negative space into clean, studio-grade landing page visuals.
        </p>

        <div
          data-hero
          className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Link to="/prompt" className="btn-primary w-full px-7 py-3.5 text-sm sm:w-auto">
            <span>Start Creating Free</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-[#e4e4ee] hover:bg-white/[0.08] transition-colors sm:w-auto"
          >
            Sign in
          </Link>
        </div>

        {/* Minimal Studio Preview Frame */}
        <div
          data-hero
          className="mt-14 w-full max-w-4xl overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111118]/80 p-3 shadow-2xl shadow-violet-950/30 backdrop-blur-md sm:p-4"
        >
          <div className="flex items-center gap-1.5 border-b border-white/[0.07] pb-3 mb-4">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="ml-2 font-mono-tabular text-[11px] text-[#8d8d9e]">
              pixelprompt / studio — 1536 × 640
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 text-left md:grid-cols-[240px_1fr]">
            <div className="space-y-2.5 rounded-xl border border-white/[0.07] bg-[#0c0c12] p-3.5">
              <div className="h-2.5 w-20 rounded bg-white/15" />
              <div className="h-8 w-full rounded-lg border border-white/[0.08] bg-[#161621]" />
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="h-7 rounded-lg bg-violet-500/20 border border-violet-400/40" />
                <div className="h-7 rounded-lg bg-white/[0.05] border border-white/[0.07]" />
              </div>
              <div className="h-2.5 w-24 rounded bg-white/15 pt-1" />
              <div className="grid grid-cols-3 gap-1.5">
                <div className="h-10 rounded-lg border border-violet-400/40 bg-violet-500/15" />
                <div className="h-10 rounded-lg border border-white/[0.07] bg-white/[0.03]" />
                <div className="h-10 rounded-lg border border-white/[0.07] bg-white/[0.03]" />
              </div>
            </div>
            <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-gradient-to-br from-[#131026] via-[#1b1433] to-[#26122c]">
              <div className="absolute -left-10 -top-10 h-44 w-44 rounded-full bg-violet-500/30 blur-3xl" />
              <div className="absolute -bottom-10 -right-8 h-48 w-48 rounded-full bg-pink-500/25 blur-3xl" />
              <div className="relative flex flex-col items-center gap-2 px-4 text-center">
                <span className="font-mono-tabular rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[11px] text-violet-200 backdrop-blur-sm">
                  Clean negative space · Studio lighting
                </span>
                <p className="text-xs text-white/70">
                  Built for landing page heroes, SaaS launches, and product cards.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <section
          data-hero
          aria-label="Key capabilities"
          className="mt-16 grid w-full grid-cols-1 gap-4 text-left md:grid-cols-3"
        >
          {FEATURES.map((feature) => {
            const FeatureIcon = feature.icon;
            return (
              <article
                key={feature.title}
                className="studio-card rounded-2xl p-5 transition-colors hover:border-white/15"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
                  <FeatureIcon className="h-5 w-5" />
                </div>
                <h2 className="text-sm font-semibold text-white">{feature.title}</h2>
                <p className="mt-1.5 text-sm text-[#9898a6] leading-relaxed">{feature.description}</p>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
