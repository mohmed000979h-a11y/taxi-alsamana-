import React, { useRef, useState, useEffect } from 'react';

interface SteeringWheelProps {
  onSteer: (ratio: number) => void;
  onHornStart?: () => void;
  onHornEnd?: () => void;
}

export const SteeringWheel: React.FC<SteeringWheelProps> = ({
  onSteer,
  onHornStart,
  onHornEnd,
}) => {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const [angle, setAngle] = useState(0); // in degrees: -90 (full left) to +90 (full right)
  const isDragging = useRef(false);
  const activePointerId = useRef<number | null>(null);
  const startTouchAngle = useRef(0);
  const initialWheelAngle = useRef(0);

  const maxAngle = 85;

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!wheelRef.current || activePointerId.current !== null) return;
    e.preventDefault();
    e.stopPropagation();
    activePointerId.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const rect = wheelRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const touchAngle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);

    isDragging.current = true;
    startTouchAngle.current = touchAngle;
    initialWheelAngle.current = angle;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || activePointerId.current !== e.pointerId || !wheelRef.current) return;
    e.stopPropagation();
    const rect = wheelRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const currentTouchAngle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);

    let delta = currentTouchAngle - startTouchAngle.current;
    // Normalize delta across -180/180 discontinuity
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    let targetAngle = initialWheelAngle.current + delta;
    targetAngle = Math.max(-maxAngle, Math.min(maxAngle, targetAngle));
    setAngle(targetAngle);
    onSteer(targetAngle / maxAngle);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (activePointerId.current !== null && e.pointerId !== activePointerId.current) return;
    activePointerId.current = null;
    isDragging.current = false;
  };

  // Spring return to center when released
  useEffect(() => {
    let animId: number;
    const springStep = () => {
      if (!isDragging.current) {
        setAngle((prev) => {
          if (Math.abs(prev) < 1) {
            onSteer(0);
            return 0;
          }
          const next = prev * 0.76;
          onSteer(next / maxAngle);
          return next;
        });
      }
      animId = requestAnimationFrame(springStep);
    };
    animId = requestAnimationFrame(springStep);
    return () => cancelAnimationFrame(animId);
  }, [onSteer]);

  return (
    <div
      ref={wheelRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onLostPointerCapture={handlePointerUp}
      className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full select-none touch-none cursor-grab active:cursor-grabbing flex items-center justify-center filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.65)]"
      style={{
        transform: `rotate(${angle}deg)`,
        transition: isDragging.current ? 'none' : 'transform 0.08s ease-out',
      }}
    >
      {/* Outer Rim (Textured Leather & Grip Notches) */}
      <div
        className="absolute inset-0 rounded-full border-[14px] sm:border-[18px] border-[#181a1f] shadow-[inset_0_2px_4px_rgba(255,255,255,0.2),inset_0_-3px_6px_rgba(0,0,0,0.8)]"
        style={{
          background: 'radial-gradient(circle at 35% 30%, #323742 0%, #15181e 65%, #0b0d10 100%)',
        }}
      >
        {/* Top Center Yellow Alignment Stripe (Egyptian rally style) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-[14px] sm:h-[18px] bg-[#ffc928] rounded-t-sm shadow-sm" />
      </div>

      {/* Steering Wheel Spokes (Metallic Chrome / Dark Steel) */}
      <div className="absolute w-[80%] h-3.5 bg-gradient-to-r from-[#2a2f38] via-[#525a66] to-[#2a2f38] rounded-full shadow-md" />
      <div className="absolute h-[80%] w-3.5 bottom-0 bg-gradient-to-b from-[#525a66] to-[#1c1f24] rounded-full shadow-md" />

      {/* Center Horn Button Hub */}
      <button
        type="button"
        aria-label="كلاكس"
        onPointerDown={(e) => {
          e.stopPropagation();
          onHornStart?.();
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          onHornEnd?.();
        }}
        onPointerCancel={(e) => {
          e.stopPropagation();
          onHornEnd?.();
        }}
        className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#23272e] via-[#121417] to-[#0a0c0e] border-2 border-[#ffc928]/70 flex flex-col items-center justify-center text-[#ffc928] active:scale-95 transition-transform shadow-[0_4px_10px_rgba(0,0,0,0.7)]"
      >
        <span className="text-sm sm:text-base font-black">🚖</span>
        <span className="text-[9px] sm:text-[10px] font-extrabold tracking-tight opacity-95">السماعنة</span>
      </button>
    </div>
  );
};
