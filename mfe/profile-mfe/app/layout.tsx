import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Profile | Distribution Platform',
  description: 'Account settings and preferences',
};

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
