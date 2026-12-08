import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mijn auto op Frans kenteken | Infofrankrijk',
  description: 'Uw persoonlijke voorbereiding voor een Frans kenteken: voertuiggegevens, een transparante kostenraming en een stappenplan voor uw situatie.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
