import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ネオンカラー
        'neon-blue': '#00d4ff',
        'neon-purple': '#a855f7',
        'neon-pink': '#ec4899',
        'neon-green': '#00ff87',
        'neon-yellow': '#ffd700',

        // サイバーダーク
        'cyber-dark': '#0a0a1a',
        'cyber-darker': '#050510',
        'cyber-light': '#1a1a2e',

        // オーロラカラー
        'aurora-green': '#00ff87',
        'aurora-cyan': '#00e5ff',
        'aurora-blue': '#0066ff',
        'aurora-purple': '#9945ff',
        'aurora-pink': '#ff00aa',

        // グラス用
        'glass-white': 'rgba(255, 255, 255, 0.1)',
        'glass-border': 'rgba(255, 255, 255, 0.2)',
      },

      animation: {
        // 浮遊アニメーション
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'float-fast': 'float 4s ease-in-out infinite',

        // 発光パルス
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'pulse-glow-slow': 'pulse-glow 4s ease-in-out infinite',

        // キラキラ
        'shimmer': 'shimmer 2s linear infinite',
        'twinkle': 'twinkle 3s ease-in-out infinite',

        // オーロラ
        'aurora': 'aurora-shift 15s ease-in-out infinite',
        'aurora-fast': 'aurora-shift 8s ease-in-out infinite',

        // 回転
        'spin-slow': 'spin 20s linear infinite',
        'spin-slower': 'spin 40s linear infinite',

        // 揺らぎ
        'sway': 'sway 4s ease-in-out infinite',

        // 天気エフェクト
        'rain-fall': 'rain-fall 1s linear infinite',
        'snow-fall': 'snow-fall 5s linear infinite',
        'lightning': 'lightning 0.5s ease-out',
      },

      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0) translateX(0)' },
          '25%': { transform: 'translateY(-10px) translateX(5px)' },
          '50%': { transform: 'translateY(-20px) translateX(0)' },
          '75%': { transform: 'translateY(-10px) translateX(-5px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.5', filter: 'blur(20px)' },
          '50%': { opacity: '1', filter: 'blur(30px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.2)' },
        },
        'aurora-shift': {
          '0%': { transform: 'translateX(-25%) translateY(-25%) rotate(0deg)' },
          '25%': { transform: 'translateX(25%) translateY(-50%) rotate(90deg)' },
          '50%': { transform: 'translateX(25%) translateY(25%) rotate(180deg)' },
          '75%': { transform: 'translateX(-25%) translateY(50%) rotate(270deg)' },
          '100%': { transform: 'translateX(-25%) translateY(-25%) rotate(360deg)' },
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        'rain-fall': {
          '0%': { transform: 'translateY(-100vh) translateX(0)' },
          '100%': { transform: 'translateY(100vh) translateX(20px)' },
        },
        'snow-fall': {
          '0%': { transform: 'translateY(-10vh) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(100vh) rotate(360deg)', opacity: '0.3' },
        },
        lightning: {
          '0%': { opacity: '0' },
          '10%': { opacity: '1' },
          '20%': { opacity: '0' },
          '30%': { opacity: '0.8' },
          '40%': { opacity: '0' },
          '100%': { opacity: '0' },
        },
      },

      backdropBlur: {
        '3xl': '64px',
        '4xl': '96px',
      },

      boxShadow: {
        'neon-blue': '0 0 20px rgba(0, 212, 255, 0.5), 0 0 40px rgba(0, 212, 255, 0.3)',
        'neon-purple': '0 0 20px rgba(168, 85, 247, 0.5), 0 0 40px rgba(168, 85, 247, 0.3)',
        'neon-pink': '0 0 20px rgba(236, 72, 153, 0.5), 0 0 40px rgba(236, 72, 153, 0.3)',
        'neon-green': '0 0 20px rgba(0, 255, 135, 0.5), 0 0 40px rgba(0, 255, 135, 0.3)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.3)',
        'glass-strong': '0 8px 32px rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.1)',
      },

      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'aurora-gradient': 'linear-gradient(135deg, #00ff87 0%, #00e5ff 25%, #0066ff 50%, #9945ff 75%, #ff00aa 100%)',
        'cyber-gradient': 'linear-gradient(180deg, #0a0a1a 0%, #1a1a2e 50%, #0a0a1a 100%)',
        'neon-gradient': 'linear-gradient(90deg, #00d4ff 0%, #a855f7 50%, #ec4899 100%)',
      },

      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
