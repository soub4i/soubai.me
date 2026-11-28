'use client';

import { useEffect, useState } from 'react';

interface MatrixBackgroundProps {
  trigger: number;
}

interface Drop {
  char: string;
  left: string;
  delay: string;
  duration: string;
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=[]{}|;:,.<>?░▒▓█▄▀▌▐■□▪▫▬▭▮▯▰▱▲▼◄►◆◇○◎●◐◑◒◓◔◕◖◗◘◙◚◛◜◝◞◟◠◡◢◣◤◥◦◧◨◩◪◫◬◭◮◯◰◱◲◳◴◵◶◷◸◹◺◻◼◽◾◿';

// Random characters and positions are generated once per run (not on every render).
function makeDrops(): Drop[] {
  return Array.from({ length: 80 }, () => ({
    char: CHARS[Math.floor(Math.random() * CHARS.length)],
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 0.2}s`,
    duration: `${1.2 + Math.random() * 0.8}s`,
  }));
}

function MatrixRain() {
  const [drops] = useState(makeDrops);
  const [isVisible, setIsVisible] = useState(true);

  // Show matrix for 1.5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Matrix rain effect */}
      <div className="absolute inset-0 bg-black opacity-98">
        {drops.map((drop, index) => (
          <div
            key={index}
            className="absolute text-orange-400 font-mono text-2xl animate-matrix-fall opacity-95 font-bold"
            style={{
              left: drop.left,
              animationDelay: drop.delay,
              animationDuration: drop.duration,
              textShadow: '0 0 10px #ffb347, 0 0 20px #ffb347, 0 0 30px #ffb347',
              filter: 'brightness(1.5) contrast(1.2)',
            }}
          >
            {drop.char}
          </div>
        ))}
      </div>

      {/* Additional glowing overlay */}
      <div className="absolute inset-0 bg-orange-500 opacity-5 animate-pulse" />
    </div>
  );
}

export default function MatrixBackground({ trigger }: MatrixBackgroundProps) {
  // Each new trigger remounts the rain, which generates fresh drops and runs for 1.5 s.
  if (!trigger) return null;
  return <MatrixRain key={trigger} />;
}
