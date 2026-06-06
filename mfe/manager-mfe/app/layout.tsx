import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Manager | Distribution Platform',
  description: 'Admin and manager control panel',
};

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
