import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Agile Talent Recruitment',
  description: 'Talent recruitment platform for startups',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
