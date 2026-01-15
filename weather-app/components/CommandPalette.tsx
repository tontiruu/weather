/**
 * CommandPalette Component
 * Cmd+K (Mac) / Ctrl+K (Win) で開くコマンドパレット
 *
 * 機能:
 * - 都市検索
 * - テーマ切替
 * - 単位切替
 * - キーボードナビゲーション
 */

'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useKonamiCode } from '../hooks/useKonamiCode';

// コマンドの型定義
interface Command {
  id: string;
  label: string;
  category: 'city' | 'theme' | 'unit' | 'action';
  icon: string;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  /** 都市選択時のコールバック */
  onCitySelect?: (city: string) => void;
  /** テーマ変更時のコールバック */
  onThemeChange?: (theme: 'dark' | 'light' | 'cyber') => void;
  /** 単位変更時のコールバック */
  onUnitChange?: (unit: 'celsius' | 'fahrenheit') => void;
  /** リフレッシュ時のコールバック */
  onRefresh?: () => void;
  /** 現在のテーマ */
  currentTheme?: 'dark' | 'light' | 'cyber';
  /** 現在の単位 */
  currentUnit?: 'celsius' | 'fahrenheit';
}

// 都市リスト
const CITIES = [
  { name: 'Tokyo', country: 'Japan', icon: '🗼' },
  { name: 'London', country: 'UK', icon: '🎡' },
  { name: 'New York', country: 'USA', icon: '🗽' },
  { name: 'Paris', country: 'France', icon: '🗼' },
  { name: 'Sydney', country: 'Australia', icon: '🦘' },
  { name: 'Dubai', country: 'UAE', icon: '🏙️' },
  { name: 'Singapore', country: 'Singapore', icon: '🦁' },
  { name: 'Seoul', country: 'Korea', icon: '🇰🇷' },
  { name: 'Berlin', country: 'Germany', icon: '🇩🇪' },
  { name: 'Moscow', country: 'Russia', icon: '🏰' },
];

export default function CommandPalette({
  onCitySelect,
  onThemeChange,
  onUnitChange,
  onRefresh,
  currentTheme = 'cyber',
  currentUnit = 'celsius',
}: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hackModeActive, setHackModeActive] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // コナミコード検知
  const { isActivated: konamiActivated, progress: konamiProgress } = useKonamiCode({
    onSuccess: () => {
      setHackModeActive(true);
      // 10秒後に自動解除
      setTimeout(() => setHackModeActive(false), 10000);
    },
  });

  // コマンドリスト生成
  const commands = useMemo<Command[]>(() => {
    const cmds: Command[] = [];

    // 都市コマンド
    CITIES.forEach(city => {
      cmds.push({
        id: `city-${city.name.toLowerCase()}`,
        label: `${city.icon} ${city.name}, ${city.country}`,
        category: 'city',
        icon: city.icon,
        action: () => {
          onCitySelect?.(city.name);
          setIsOpen(false);
        },
      });
    });

    // テーマコマンド
    cmds.push(
      {
        id: 'theme-dark',
        label: '🌙 Dark Theme',
        category: 'theme',
        icon: '🌙',
        action: () => {
          onThemeChange?.('dark');
          setIsOpen(false);
        },
      },
      {
        id: 'theme-light',
        label: '☀️ Light Theme',
        category: 'theme',
        icon: '☀️',
        action: () => {
          onThemeChange?.('light');
          setIsOpen(false);
        },
      },
      {
        id: 'theme-cyber',
        label: '⚡ Cyberpunk Theme',
        category: 'theme',
        icon: '⚡',
        action: () => {
          onThemeChange?.('cyber');
          setIsOpen(false);
        },
      }
    );

    // 単位コマンド
    cmds.push(
      {
        id: 'unit-celsius',
        label: '🌡️ Celsius (°C)',
        category: 'unit',
        icon: '🌡️',
        action: () => {
          onUnitChange?.('celsius');
          setIsOpen(false);
        },
      },
      {
        id: 'unit-fahrenheit',
        label: '🌡️ Fahrenheit (°F)',
        category: 'unit',
        icon: '🌡️',
        action: () => {
          onUnitChange?.('fahrenheit');
          setIsOpen(false);
        },
      }
    );

    // アクションコマンド
    cmds.push({
      id: 'action-refresh',
      label: '🔄 Refresh Data',
      category: 'action',
      icon: '🔄',
      shortcut: 'R',
      action: () => {
        onRefresh?.();
        setIsOpen(false);
      },
    });

    return cmds;
  }, [onCitySelect, onThemeChange, onUnitChange, onRefresh]);

  // フィルタリング
  const filteredCommands = useMemo(() => {
    if (!searchQuery.trim()) return commands;

    const query = searchQuery.toLowerCase();
    return commands.filter(cmd =>
      cmd.label.toLowerCase().includes(query) ||
      cmd.category.toLowerCase().includes(query)
    );
  }, [commands, searchQuery]);

  // キーボードショートカット（Cmd+K / Ctrl+K）
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd+K または Ctrl+K
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setIsOpen(prev => !prev);
        setSearchQuery('');
        setSelectedIndex(0);
      }

      // ESCで閉じる
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // パレット内のキーボードナビゲーション
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setSelectedIndex(prev =>
            prev < filteredCommands.length - 1 ? prev + 1 : 0
          );
          break;
        case 'ArrowUp':
          event.preventDefault();
          setSelectedIndex(prev =>
            prev > 0 ? prev - 1 : filteredCommands.length - 1
          );
          break;
        case 'Enter':
          event.preventDefault();
          if (filteredCommands[selectedIndex]) {
            filteredCommands[selectedIndex].action();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex]);

  // 選択アイテムが見えるようにスクロール
  useEffect(() => {
    if (listRef.current && isOpen) {
      const selectedElement = listRef.current.children[selectedIndex] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex, isOpen]);

  // パレットが開いたらフォーカス
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // 検索クエリ変更時にインデックスリセット
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // カテゴリラベル
  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'city': return 'CITIES';
      case 'theme': return 'THEMES';
      case 'unit': return 'UNITS';
      case 'action': return 'ACTIONS';
      default: return category.toUpperCase();
    }
  };

  // カテゴリでグループ化
  const groupedCommands = useMemo(() => {
    const groups: Record<string, Command[]> = {};
    filteredCommands.forEach(cmd => {
      if (!groups[cmd.category]) {
        groups[cmd.category] = [];
      }
      groups[cmd.category].push(cmd);
    });
    return groups;
  }, [filteredCommands]);

  if (!isOpen && !hackModeActive) return null;

  return (
    <>
      {/* ハックモードオーバーレイ（コナミコード発動時） */}
      {hackModeActive && (
        <div className="fixed inset-0 z-[10000] pointer-events-none overflow-hidden">
          {/* レインボーボーダー */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(45deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #8f00ff)',
              backgroundSize: '400% 400%',
              animation: 'rainbow-border 2s linear infinite',
              opacity: 0.3,
            }}
          />

          {/* マトリックス風文字 */}
          <div className="absolute inset-0 overflow-hidden opacity-40">
            {Array.from({ length: 50 }).map((_, i) => (
              <div
                key={i}
                className="absolute text-green-400 font-mono text-sm whitespace-nowrap"
                style={{
                  left: `${(i / 50) * 100}%`,
                  animation: `matrix-fall ${2 + Math.random() * 3}s linear infinite`,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              >
                {Array.from({ length: 30 }).map((_, j) => (
                  <div key={j} style={{ opacity: 1 - j * 0.03 }}>
                    {String.fromCharCode(0x30A0 + Math.random() * 96)}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* HACK MODE テキスト */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="text-6xl md:text-8xl font-bold tracking-wider"
              style={{
                background: 'linear-gradient(45deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #8f00ff)',
                backgroundSize: '400% 400%',
                animation: 'rainbow-text 1s linear infinite',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: '0 0 50px rgba(0,255,0,0.5)',
              }}
            >
              HACK MODE
            </div>
          </div>

          {/* ACTIVATED サブテキスト */}
          <div className="absolute inset-0 flex items-center justify-center mt-32">
            <div className="text-2xl text-green-400 font-mono tracking-[0.5em] animate-pulse">
              ACTIVATED
            </div>
          </div>
        </div>
      )}

      {/* コマンドパレット本体 */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh]"
          onClick={() => setIsOpen(false)}
        >
          {/* バックドロップ */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* パレット本体 */}
          <div
            className="relative w-full max-w-2xl mx-4 rounded-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
            style={{
              background: 'linear-gradient(135deg, rgba(15,15,35,0.95) 0%, rgba(30,15,50,0.95) 100%)',
              boxShadow: '0 0 50px rgba(0,212,255,0.3), 0 0 100px rgba(168,85,247,0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
              border: '1px solid rgba(0,212,255,0.3)',
            }}
          >
            {/* ネオングロー上部 */}
            <div
              className="absolute top-0 left-0 right-0 h-px"
              style={{
                background: 'linear-gradient(90deg, transparent, #00d4ff, #a855f7, #ec4899, transparent)',
              }}
            />

            {/* 検索入力 */}
            <div className="relative p-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                {/* 検索アイコン */}
                <svg
                  className="w-5 h-5 text-cyan-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>

                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Type a command or search..."
                  className="flex-1 bg-transparent text-white placeholder-white/40 outline-none text-lg font-light"
                />

                {/* ショートカットヒント */}
                <div className="flex items-center gap-1.5">
                  <kbd className="px-2 py-1 text-xs font-mono bg-white/10 rounded border border-white/20 text-white/60">
                    ESC
                  </kbd>
                </div>
              </div>

              {/* コナミコード進捗インジケーター（隠し要素） */}
              {konamiProgress > 0 && konamiProgress < 10 && (
                <div className="absolute bottom-1 left-4 right-4 h-0.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-400 to-cyan-400 transition-all duration-200"
                    style={{ width: `${(konamiProgress / 10) * 100}%` }}
                  />
                </div>
              )}
            </div>

            {/* コマンドリスト */}
            <div
              ref={listRef}
              className="max-h-[50vh] overflow-y-auto py-2"
            >
              {Object.entries(groupedCommands).map(([category, cmds]) => (
                <div key={category}>
                  {/* カテゴリヘッダー */}
                  <div className="px-4 py-2">
                    <span className="text-[10px] font-bold tracking-[0.3em] text-white/30 uppercase">
                      {getCategoryLabel(category)}
                    </span>
                  </div>

                  {/* コマンドアイテム */}
                  {cmds.map(cmd => {
                    const globalIndex = filteredCommands.indexOf(cmd);
                    const isSelected = globalIndex === selectedIndex;

                    return (
                      <button
                        key={cmd.id}
                        onClick={() => cmd.action()}
                        onMouseEnter={() => setSelectedIndex(globalIndex)}
                        className={`w-full px-4 py-3 flex items-center gap-3 transition-all duration-150 ${
                          isSelected
                            ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20'
                            : 'hover:bg-white/5'
                        }`}
                      >
                        {/* 選択インジケーター */}
                        <div
                          className={`w-1 h-6 rounded-full transition-all duration-150 ${
                            isSelected
                              ? 'bg-gradient-to-b from-cyan-400 to-purple-500'
                              : 'bg-transparent'
                          }`}
                        />

                        {/* ラベル */}
                        <span
                          className={`flex-1 text-left transition-colors duration-150 ${
                            isSelected ? 'text-white' : 'text-white/70'
                          }`}
                        >
                          {cmd.label}
                        </span>

                        {/* ショートカット */}
                        {cmd.shortcut && (
                          <kbd className="px-2 py-0.5 text-xs font-mono bg-white/10 rounded text-white/40">
                            {cmd.shortcut}
                          </kbd>
                        )}

                        {/* 矢印 */}
                        {isSelected && (
                          <svg
                            className="w-4 h-4 text-cyan-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}

              {/* 結果なし */}
              {filteredCommands.length === 0 && (
                <div className="px-4 py-8 text-center text-white/40">
                  <div className="text-2xl mb-2">🔍</div>
                  <p>No commands found</p>
                </div>
              )}
            </div>

            {/* フッター */}
            <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-4 text-xs text-white/30">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">↑↓</kbd>
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">↵</kbd>
                  select
                </span>
              </div>

              <div className="text-xs text-white/20 font-mono">
                v1.0 CYBER
              </div>
            </div>

            {/* ネオングロー下部 */}
            <div
              className="absolute bottom-0 left-0 right-0 h-px"
              style={{
                background: 'linear-gradient(90deg, transparent, #ec4899, #a855f7, #00d4ff, transparent)',
              }}
            />
          </div>
        </div>
      )}

      {/* スタイル */}
      <style jsx>{`
        @keyframes matrix-fall {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(100vh);
          }
        }

        @keyframes rainbow-border {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes rainbow-text {
          0% {
            background-position: 0% 50%;
          }
          100% {
            background-position: 100% 50%;
          }
        }
      `}</style>
    </>
  );
}
