import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Analytics | Distribution Platform',
  description: 'Sales analytics and business intelligence',
};

export default function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
