import { memo, useRef } from 'react';
import { useGsapMotion } from '../../hooks/useGsapMotion.js';

/**
 * Lightweight, GPU-composited ambient backdrop with static coordinates.
 * Replaces render-time random blurred divs to prevent layout/paint churn.
 */
const AmbientBackdrop = memo(function AmbientBackdrop({ variant = 'studio' }) {
  const ref = useRef(null);

  useGsapMotion(ref, (gsap) => {
    const orbs = ref.current?.querySelectorAll('[data-orb]');
    if (!orbs?.length) return;

    orbs.forEach((orb, idx) => {
      gsap.to(orb, {
        x: idx % 2 === 0 ? 32 : -28,
        y: idx === 1 ? -24 : 26,
        duration: 12 + idx * 3,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        force3D: true,
      });
    });
  }, []);

  const isLanding = variant === 'landing';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      <div
        data-orb
        className={`absolute -top-32 left-[8%] rounded-full will-change-transform ${
          isLanding ? 'h-[420px] w-[420px] opacity-30' : 'h-[320px] w-[320px] opacity-20'
        }`}
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.65) 0%, rgba(139,92,246,0) 70%)',
        }}
      />
      <div
        data-orb
        className={`absolute top-[22%] right-[6%] rounded-full will-change-transform ${
          isLanding ? 'h-[460px] w-[460px] opacity-25' : 'h-[360px] w-[360px] opacity-15'
        }`}
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,0.55) 0%, rgba(236,72,153,0) 70%)',
        }}
      />
      {isLanding && (
        <div
          data-orb
          className="absolute bottom-[-120px] left-[38%] h-[380px] w-[380px] rounded-full opacity-20 will-change-transform"
          style={{
            background: 'radial-gradient(circle, rgba(99,102,241,0.55) 0%, rgba(99,102,241,0) 70%)',
          }}
        />
      )}
    </div>
  );
});

export default AmbientBackdrop;
