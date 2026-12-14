import type { Metadata } from 'next';
import { Quicksand } from 'next/font/google';
import './globals.css';

const quicksand = Quicksand({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-quicksand',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Welfare Monitor — AI-Based Predictive Personnel Stress & Welfare Monitoring',
  description:
    'A voluntary, privacy-conscious platform that helps personnel reflect on their wellbeing and gives welfare teams a view of broader organisational patterns.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={quicksand.variable}>
      <body suppressHydrationWarning className="bg-[#F9F9F9] font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
