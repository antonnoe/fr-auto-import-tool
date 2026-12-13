import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mijn auto op Frans kenteken | Infofrankrijk',
  description: 'Je persoonlijke voorbereiding voor een Frans kenteken: voertuiggegevens, een eerste kostenraming (zonder malus) en een stappenplan voor je situatie.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
