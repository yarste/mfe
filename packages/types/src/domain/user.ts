/**
 * @platform/types - User Domain Types
 * Core user entity types and related interfaces
 */

export interface User {
  id: string;
  email: string;
  name: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  phone?: string;
  locale: string;
  timezone: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  status: UserStatus;
  metadata?: Record<string, unknown>;
}

export type UserStatus = 'active' | 'inactive' | 'pending' | 'blocked' | 'deleted';

export interface UserPreferences {
  userId: string;
  theme: 'light' | 'dark' | 'system';
  language: string;
  currency: string;
  notifications: NotificationPreferences;
  display: DisplayPreferences;
}

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  orderUpdates: boolean;
  promotions: boolean;
  newsletter: boolean;
}

export interface DisplayPreferences {
  productsPerPage: number;
  defaultView: 'grid' | 'table' | 'list';
  showPricesWithTax: boolean;
  compactMode: boolean;
}

export interface UserSession {
  sessionId: string;
  userId: string;
  deviceInfo: DeviceInfo;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  lastActivityAt: string;
  isCurrentSession: boolean;
}

export interface DeviceInfo {
  type: 'desktop' | 'mobile' | 'tablet';
  os: string;
  browser: string;
  deviceId?: string;
}
