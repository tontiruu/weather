'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface CitySearchProps {
  onCitySelect: (city: string) => void;
}

// サジェスト候補の都市リスト
const suggestedCities = [
  { name: '東京', country: 'Japan', nameEn: 'Tokyo' },
  { name: '大阪', country: 'Japan', nameEn: 'Osaka' },
  { name: '京都', country: 'Japan', nameEn: 'Kyoto' },
  { name: '横浜', country: 'Japan', nameEn: 'Yokohama' },
  { name: '名古屋', country: 'Japan', nameEn: 'Nagoya' },
  { name: '札幌', country: 'Japan', nameEn: 'Sapporo' },
  { name: '福岡', country: 'Japan', nameEn: 'Fukuoka' },
  { name: 'ニューヨーク', country: 'USA', nameEn: 'New York' },
  { name: 'ロンドン', country: 'UK', nameEn: 'London' },
  { name: 'パリ', country: 'France', nameEn: 'Paris' },
  { name: 'シンガポール', country: 'Singapore', nameEn: 'Singapore' },
  { name: 'ソウル', country: 'Korea', nameEn: 'Seoul' },
];

const placeholderText = '都市を検索...';

export default function CitySearch({ onCitySelect }: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [typingPlaceholder, setTypingPlaceholder] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // タイピングアニメーション
  useEffect(() => {
    if (!isFocused && query === '') {
      let currentIndex = 0;
      let isDeleting = false;

      const typeInterval = setInterval(() => {
        if (!isDeleting) {
          if (currentIndex <= placeholderText.length) {
            setTypingPlaceholder(placeholderText.slice(0, currentIndex));
            currentIndex++;
          } else {
            setTimeout(() => {
              isDeleting = true;
            }, 2000);
          }
        } else {
          if (currentIndex > 0) {
            currentIndex--;
            setTypingPlaceholder(placeholderText.slice(0, currentIndex));
          } else {
            isDeleting = false;
          }
        }
      }, 150);

      return () => clearInterval(typeInterval);
    } else {
      setTypingPlaceholder(placeholderText);
    }
  }, [isFocused, query]);

  // フィルター済みの都市リスト
  const filteredCities = query.length > 0
    ? suggestedCities.filter(
        (city) =>
          city.name.toLowerCase().includes(query.toLowerCase()) ||
          city.nameEn.toLowerCase().includes(query.toLowerCase())
      )
    : suggestedCities.slice(0, 5);

  // 外部クリックで閉じる
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // キーボードナビゲーション
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < filteredCities.length - 1 ? prev + 1 : prev));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
      } else if (e.key === 'Enter' && selectedIndex >= 0) {
        e.preventDefault();
        handleSelectCity(filteredCities[selectedIndex].name);
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
        inputRef.current?.blur();
      }
    },
    [filteredCities, selectedIndex]
  );

  // 都市選択
  const handleSelectCity = (cityName: string) => {
    setQuery('');
    setShowSuggestions(false);
    setIsFocused(false);
    setSelectedIndex(-1);
    onCitySelect(cityName);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* 検索バー */}
      <div
        className={`
          relative flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2.5 sm:py-3
          backdrop-blur-xl rounded-full
          border transition-[background-color,border-color,box-shadow] duration-300 ease-out
          ${isFocused
            ? 'bg-white/[0.12] border-neon-blue-400/50 shadow-neon-blue'
            : 'bg-white/[0.06] border-white/[0.1] hover:bg-white/[0.08] hover:border-white/[0.15]'
          }
        `}
      >
        {/* 虫眼鏡アイコン */}
        <div
          className={`relative transition-transform duration-300 ease-out flex-shrink-0 transform-gpu ${isFocused ? 'scale-110' : 'scale-100'}`}
          style={{ willChange: 'transform' }}
        >
          {/* アイコングロー */}
          {isFocused && (
            <div className="absolute inset-0 blur-md bg-neon-blue-400/50 animate-pulse" />
          )}
          <svg
            className={`relative w-4 h-4 sm:w-5 sm:h-5 transition-colors duration-300 ${
              isFocused ? 'text-neon-blue-400' : 'text-white/40'
            } ${isFocused ? 'animate-pulse' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* 入力フィールド */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => {
            setIsFocused(true);
            setShowSuggestions(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={typingPlaceholder}
          aria-label="都市名を入力して天気を検索"
          className="flex-1 min-w-0 bg-transparent text-white/90 text-xs sm:text-sm outline-none placeholder:text-white/30 font-light tracking-wide"
        />

        {/* クリアボタン */}
        {query && (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="text-white/40 hover:text-white/60 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* フォーカス時のボーダーグロー */}
        {isFocused && (
          <div className="absolute inset-0 rounded-full pointer-events-none">
            <div className="absolute inset-0 rounded-full border border-neon-blue-400/30 animate-pulse" />
            <div className="absolute -inset-px rounded-full bg-gradient-to-r from-neon-blue-400/0 via-neon-blue-400/20 to-neon-blue-400/0 blur-sm" />
          </div>
        )}
      </div>

      {/* サジェスト候補 */}
      {showSuggestions && filteredCities.length > 0 && (
        <div
          className={`
            absolute top-full left-0 right-0 mt-2 z-50
            backdrop-blur-2xl bg-cyber-dark-950/90 border border-white/[0.1]
            rounded-xl sm:rounded-2xl overflow-hidden shadow-glass-lg
            animate-in fade-in slide-in-from-top-2 duration-300
            max-h-[60vh] overflow-y-auto
          `}
        >
          {/* 内部グロー */}
          <div className="absolute inset-0 bg-gradient-to-b from-neon-blue-400/5 via-transparent to-neon-purple-400/5 pointer-events-none" />

          {/* 候補リスト */}
          <div className="relative py-1 sm:py-2">
            {filteredCities.map((city, index) => (
              <button
                key={city.nameEn}
                onClick={() => handleSelectCity(city.name)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`
                  w-full px-3 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between
                  transition-[background-color] duration-200 ease-out group
                  ${selectedIndex === index
                    ? 'bg-white/[0.08]'
                    : 'hover:bg-white/[0.05]'
                  }
                `}
              >
                {/* 左側: 都市情報 */}
                <div className="flex items-center gap-2 sm:gap-3">
                  {/* ドットインジケーター */}
                  <div
                    className={`
                      w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-[transform,background-color,box-shadow] duration-200 ease-out flex-shrink-0 transform-gpu
                      ${selectedIndex === index
                        ? 'bg-neon-blue-400 shadow-neon-blue scale-125'
                        : 'bg-white/20 group-hover:bg-white/40'
                      }
                    `}
                    style={{ willChange: 'transform' }}
                  />

                  {/* 都市名 */}
                  <div className="text-left">
                    <div
                      className={`
                        text-xs sm:text-sm font-medium transition-colors duration-200
                        ${selectedIndex === index ? 'text-white' : 'text-white/70 group-hover:text-white/90'}
                      `}
                    >
                      {city.name}
                    </div>
                    <div className="text-[10px] sm:text-xs text-white/30">{city.nameEn}</div>
                  </div>
                </div>

                {/* 右側: 国名 */}
                <span className="text-[10px] sm:text-xs text-white/30 tracking-wider uppercase flex-shrink-0">
                  {city.country}
                </span>

                {/* ホバー時のハイライト */}
                {selectedIndex === index && (
                  <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-neon-blue-400 to-transparent" />
                )}
              </button>
            ))}
          </div>

          {/* 検索ヒント - モバイルでは非表示 */}
          <div className="hidden sm:block px-5 py-3 border-t border-white/[0.05]">
            <p className="text-[10px] text-white/20 tracking-wider uppercase flex items-center gap-2">
              <kbd className="px-1.5 py-0.5 rounded bg-white/[0.05] text-white/30">↑↓</kbd>
              <span>移動</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/[0.05] text-white/30">Enter</kbd>
              <span>選択</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/[0.05] text-white/30">Esc</kbd>
              <span>閉じる</span>
            </p>
          </div>
        </div>
      )}

      {/* スタイル */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slide-in-from-top-2 {
          from { transform: translateY(-8px); }
          to { transform: translateY(0); }
        }

        .animate-in {
          animation: fade-in 0.3s ease-out, slide-in-from-top-2 0.3s ease-out;
        }

        .shadow-neon-blue {
          box-shadow: 0 0 20px rgba(0, 245, 255, 0.2), 0 0 40px rgba(0, 245, 255, 0.1);
        }

        .shadow-glass-lg {
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }
      `}</style>
    </div>
  );
}
