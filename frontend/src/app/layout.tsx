import type { Metadata } from 'next';
import { Raleway, Roboto } from 'next/font/google';
import './globals.css';

const raleway = Raleway({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-raleway',
  display: 'swap',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Welfare Monitor — AI-Based Predictive Personnel Stress & Welfare Monitoring',
  description:
    'A voluntary, privacy-conscious platform that helps personnel reflect on their wellbeing and gives welfare teams a view of broader organisational patterns.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${raleway.variable} ${roboto.variable}`}>
      <body className="bg-[#F9F9F9] font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
