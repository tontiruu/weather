'use client';

import React, { useState, useCallback } from 'react';

interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export default function FlipCard({
  front,
  back,
  className = '',
  disabled = false,
}: FlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = useCallback(() => {
    if (!disabled) {
      setIsFlipped((prev) => !prev);
    }
  }, [disabled]);

  return (
    <div
      className={`flip-card-container cursor-pointer ${className}`}
      onClick={handleFlip}
      style={{
        perspective: '1000px',
      }}
    >
      <div
        className="flip-card-inner relative w-full h-full transition-transform duration-700 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front Face */}
        <div
          className="flip-card-front absolute inset-0 w-full h-full"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          {front}
        </div>

        {/* Back Face */}
        <div
          className="flip-card-back absolute inset-0 w-full h-full"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          {back}
        </div>
      </div>

      {/* Flip indicator hint */}
      {!disabled && (
        <div
          className="absolute bottom-2 right-2 z-20 opacity-40 hover:opacity-70 transition-opacity pointer-events-none"
          style={{
            fontSize: '10px',
            color: 'rgba(255, 255, 255, 0.6)',
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17 1l4 4-4 4" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <path d="M7 23l-4-4 4-4" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </svg>
        </div>
      )}
    </div>
  );
}
