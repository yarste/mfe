/**
 * @platform/types - Product Domain Types
 * Catalog product types for B2B/B2C
 */

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  brand: Brand;
  categories: Category[];
  primaryCategory: Category;
  images: ProductImage[];
  primaryImage?: ProductImage;
  attributes: ProductAttribute[];
  specifications: ProductSpecification[];
  variants?: ProductVariant[];
  status: ProductStatus;
  visibility: ProductVisibility;
  pricing: ProductPricing;
  inventory: ProductInventory;
  shipping: ProductShipping;
  seo: ProductSEO;
  tags: string[];
  relatedProducts?: string[];
  crossSellProducts?: string[];
  upSellProducts?: string[];
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export type ProductStatus = 'draft' | 'active' | 'inactive' | 'discontinued' | 'archived';
export type ProductVisibility = 'visible' | 'hidden' | 'catalog_only' | 'search_only';

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  path: string[];
  level: number;
  image?: string;
  description?: string;
  productCount?: number;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  position: number;
  type: 'main' | 'gallery' | 'thumbnail' | 'zoom';
}

export interface ProductAttribute {
  id: string;
  name: string;
  code: string;
  value: string | string[] | number | boolean;
  displayValue: string;
  filterable: boolean;
  searchable: boolean;
  position: number;
}

export interface ProductSpecification {
  group: string;
  items: Array<{
    label: string;
    value: string;
    unit?: string;
  }>;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  attributes: Record<string, string>;
  price?: number;
  compareAtPrice?: number;
  inventory: ProductInventory;
  image?: ProductImage;
  isDefault: boolean;
}

export interface ProductPricing {
  basePrice: number;
  compareAtPrice?: number;
  currency: string;
  taxRate: number;
  taxIncluded: boolean;
  minOrderQuantity: number;
  maxOrderQuantity?: number;
  quantityStep: number;
  tierPricing?: TierPrice[];
}

export interface TierPrice {
  minQuantity: number;
  maxQuantity?: number;
  price: number;
  discount: number;
}

export interface ProductInventory {
  sku: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  inStock: boolean;
  lowStockThreshold: number;
  isLowStock: boolean;
  backorderAllowed: boolean;
  backorderLimit?: number;
  leadTimeDays?: number;
  warehouses?: WarehouseStock[];
}

export interface WarehouseStock {
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  availableQuantity: number;
}

export interface ProductShipping {
  weight: number;
  weightUnit: 'kg' | 'lb';
  dimensions: {
    length: number;
    width: number;
    height: number;
    unit: 'cm' | 'in';
  };
  freeShipping: boolean;
  shippingClass?: string;
  requiresShipping: boolean;
  handlingTime?: number;
}

export interface ProductSEO {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
}

// Vehicle compatibility (automotive domain)
export interface VehicleCompatibility {
  productId: string;
  vehicles: VehicleApplication[];
}

export interface VehicleApplication {
  id: string;
  make: string;
  model: string;
  yearFrom: number;
  yearTo: number;
  engine?: string;
  bodyType?: string;
  transmission?: string;
  position?: string;
  notes?: string;
}

// Search & Filter types
export interface ProductSearchParams {
  query?: string;
  categoryId?: string;
  categoryPath?: string[];
  brandIds?: string[];
  priceMin?: number;
  priceMax?: number;
  inStock?: boolean;
  attributes?: Record<string, string[]>;
  sortBy?: ProductSortField;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  vehicleId?: string;
}

export type ProductSortField = 
  | 'relevance'
  | 'name'
  | 'price'
  | 'newest'
  | 'bestseller'
  | 'rating';

export interface ProductSearchResult {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  facets: SearchFacets;
  appliedFilters: AppliedFilter[];
  suggestions?: string[];
}

export interface SearchFacets {
  categories: FacetBucket[];
  brands: FacetBucket[];
  attributes: AttributeFacet[];
  priceRanges: PriceRangeFacet[];
}

export interface FacetBucket {
  id: string;
  name: string;
  count: number;
  selected: boolean;
}

export interface AttributeFacet {
  attributeCode: string;
  attributeName: string;
  type: 'checkbox' | 'range' | 'color' | 'size';
  buckets: FacetBucket[];
}

export interface PriceRangeFacet {
  min: number;
  max: number;
  count: number;
  selected: boolean;
}

export interface AppliedFilter {
  type: 'category' | 'brand' | 'attribute' | 'price' | 'stock';
  code: string;
  label: string;
  value: string | string[] | { min: number; max: number };
}
