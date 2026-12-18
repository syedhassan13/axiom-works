import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo';
import '@fontsource-variable/space-grotesk';
import './globals.css';
import './arcade.css';
import { Shell } from '@/components/Shell';

export const metadata: Metadata = {
  title: 'Axiom Works — learn FBISE HSSC-I by operating the machines',
  description: 'Educational games for FBISE HSSC-I Physics, Mathematics and Computer Science: operate real instruments, build circuits, program robots — and learn the syllabus by playing.',
  icons: { icon: '/icon.svg' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#faf8f0' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
