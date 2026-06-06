import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Documents | Distribution Platform',
  description: 'Invoices, certificates and document archive',
};

export default function DocumentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
