import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Orders | Distribution Platform',
  description: 'Manage and track your orders',
};

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
