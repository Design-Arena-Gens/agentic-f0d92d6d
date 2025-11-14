import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PPT Insight Summaries',
  description: 'Upload a PowerPoint deck and get a concise AI-free analytical summary instantly.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
