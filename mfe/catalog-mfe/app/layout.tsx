import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Product Catalog | Distribution Platform',
  description: 'Browse and search the product catalog',
};

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
