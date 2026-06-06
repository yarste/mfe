import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Content | Distribution Platform',
  description: 'Content management and AI-assisted editing',
};

export default function ContentLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
