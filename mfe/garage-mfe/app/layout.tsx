import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Garage | Distribution Platform',
  description: 'Vehicle management and parts compatibility',
};

export default function GarageLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
