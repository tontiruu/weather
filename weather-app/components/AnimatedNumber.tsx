'use client';

import { useEffect, useState, useRef } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  className?: string;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}

export default function AnimatedNumber({
  value,
  duration = 1500,
  className = '',
  decimals = 0,
  suffix = '',
  prefix = ''
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(0);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    // Reset for new value
    startTimeRef.current = null;

    const animate = (currentTime: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = currentTime;
      }

      const elapsed = currentTime - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      // easeOutCubic - starts fast, ends slow
      const eased = 1 - Math.pow(1 - progress, 3);

      const currentValue = eased * value;
      setDisplay(decimals > 0 ? currentValue : Math.round(currentValue));

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value, duration, decimals]);

  const displayValue = decimals > 0 ? display.toFixed(decimals) : display;

  return (
    <span className={className}>
      {prefix}{displayValue}{suffix}
    </span>
  );
}
