import { useEffect, useState } from 'react';

const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FED766', '#A78BFA', '#34D399', '#F97316'];
const SHAPES = ['rounded-sm', 'rounded-full', 'rotate-45'];

export default function Confetti({ active }) {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (!active) return;
    const next = Array.from({ length: 70 }, (_, i) => ({
      id: i,
      left: `${5 + Math.random() * 90}%`,
      color: COLORS[i % COLORS.length],
      shape: SHAPES[i % SHAPES.length],
      delay: `${Math.random() * 0.6}s`,
      duration: `${0.9 + Math.random() * 0.8}s`,
      size: `${6 + Math.random() * 9}px`,
    }));
    setPieces(next);
    const t = setTimeout(() => setPieces([]), 2400);
    return () => clearTimeout(t);
  }, [active]);

  if (pieces.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map(p => (
        <div
          key={p.id}
          className={`absolute animate-confetti-fall ${p.shape}`}
          style={{
            left: p.left,
            top: '-12px',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}
