import type { Metadata, Viewport } from 'next';
import { Great_Vibes, Lora } from 'next/font/google';
import './globals.css';

const lora = Lora({ subsets: ['cyrillic', 'latin', 'latin-ext'], style: ['normal', 'italic'], variable: '--serif' });
const script = Great_Vibes({ subsets: ['cyrillic'], weight: '400', variable: '--script' });

export const metadata: Metadata = {
  title: 'Свадьба Глории и Сергея',
  description: '19 июня 2027, Jumurdas muiža',
};
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${lora.variable} ${script.variable}`}>
      <body>{children}</body>
    </html>
  );
}
