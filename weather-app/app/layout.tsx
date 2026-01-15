import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cyberpunk Weather | 未来的天気アプリ',
  description: 'サイバーパンクスタイルの美しい天気アプリケーション。オーロラUI、ネオングロー、グラスモーフィズムで彩られた未来的なデザイン。',
  keywords: ['weather', 'cyberpunk', 'aurora', 'neon', 'glassmorphism', '天気', 'サイバーパンク'],
  authors: [{ name: 'Weather Team' }],
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#0a0a1a',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="dark">
      <head>
        <meta name="color-scheme" content="dark" />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-cyber-dark text-white min-h-screen overflow-x-hidden`}
      >
        {/* グローバルオーロラ背景エフェクト */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          {/* オーロラレイヤー1 */}
          <div
            className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] opacity-30"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(0, 229, 255, 0.15) 0%, transparent 50%)',
              animation: 'aurora-shift 20s ease-in-out infinite',
            }}
          />
          {/* オーロラレイヤー2 */}
          <div
            className="absolute -top-1/2 -right-1/2 w-[200%] h-[200%] opacity-20"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(153, 69, 255, 0.15) 0%, transparent 50%)',
              animation: 'aurora-shift 25s ease-in-out infinite reverse',
            }}
          />
          {/* 星空エフェクト */}
          <div className="absolute inset-0 stars opacity-50" />
        </div>

        {/* メインコンテンツ */}
        {children}
      </body>
    </html>
  );
}
