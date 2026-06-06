'use client';

import React from 'react';
import { usePlatform } from '@/lib/platform/provider';
import { useIdentity, useAuthState } from '@/lib/platform/contexts/identity-context';
import { useChannel } from '@/lib/platform/contexts/channel-context';
import { useOrganization } from '@/lib/platform/contexts/organization-context';
import { useCart, useCartActions } from '@/lib/platform/contexts/cart-context';
import { useRole, useHasPermission } from '@/lib/platform/contexts/role-context';
import { usePricing } from '@/lib/platform/contexts/pricing-context';
import { eventBus } from '@/lib/platform/event-bus';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function DemoPage() {
  return (
    <main className="min-h-screen p-8 bg-background">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Platform Foundation Demo</h1>
          <p className="text-lg text-muted-foreground">
            Testing all foundation packages: Types, Event Bus, Contexts, Auth, API Client
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <PlatformStatusCard />
          <IdentityCard />
          <ChannelCard />
          <OrganizationCard />
          <CartCard />
          <RoleCard />
          <PricingCard />
          <EventBusCard />
        </div>
      </div>
    </main>
  );
}

function PlatformStatusCard() {
  const { config, isReady } = usePlatform();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Platform Status
          <Badge variant={isReady ? 'default' : 'secondary'}>
            {isReady ? 'Ready' : 'Initializing...'}
          </Badge>
        </CardTitle>
        <CardDescription>Core platform configuration</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <InfoRow label="Channel" value={config.channel} />
        <InfoRow label="API URL" value={config.apiBaseUrl || 'N/A'} />
        <InfoRow label="Devtools" value={config.enableDevtools ? 'Enabled' : 'Disabled'} />
        <InfoRow label="Telemetry" value={config.enableTelemetry ? 'Enabled' : 'Disabled'} />
        <InfoRow label="AI Assistant" value={config.features?.aiAssistant ? 'Enabled' : 'Disabled'} />
      </CardContent>
    </Card>
  );
}

function IdentityCard() {
  const identity = useIdentity();
  const authState = useAuthState();

  const handleMockSignIn = () => {
    // This would normally call identity.signIn()
    eventBus.emit('auth:state-changed', {
      userId: 'demo-user-123',
      authState: 'authenticated',
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Identity Context
          <Badge variant={authState === 'authenticated' ? 'default' : 'outline'}>
            {authState}
          </Badge>
        </CardTitle>
        <CardDescription>User authentication state</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <InfoRow label="User ID" value={identity.userId || 'Not authenticated'} />
          <InfoRow label="Email" value={identity.email || 'N/A'} />
          <InfoRow label="Name" value={identity.name || 'N/A'} />
        </div>
        <Separator />
        <div className="flex gap-2">
          <Button size="sm" onClick={handleMockSignIn} disabled={authState === 'authenticated'}>
            Mock Sign In
          </Button>
          <Button size="sm" variant="outline" onClick={() => identity.signOut()} disabled={authState !== 'authenticated'}>
            Sign Out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ChannelCard() {
  const { channel, isB2B, isB2C, capabilities } = useChannel();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Channel Context
          <Badge>{channel}</Badge>
        </CardTitle>
        <CardDescription>Current channel configuration</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <InfoRow label="Is B2B" value={isB2B ? 'Yes' : 'No'} />
        <InfoRow label="Is B2C" value={isB2C ? 'Yes' : 'No'} />
        <Separator className="my-2" />
        <p className="text-sm font-medium">Capabilities:</p>
        <div className="flex flex-wrap gap-1">
          {Object.entries(capabilities).map(([key, value]) => (
            <Badge key={key} variant={value ? 'default' : 'outline'} className="text-xs">
              {key}: {value ? 'Yes' : 'No'}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function OrganizationCard() {
  const org = useOrganization();

  const handleMockSwitch = () => {
    eventBus.emit('organization:switched', { organizationId: 'org-456' });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization Context</CardTitle>
        <CardDescription>Current organization and company</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <InfoRow label="Holding ID" value={org.holdingId || 'N/A'} />
          <InfoRow label="Organization ID" value={org.organizationId || 'N/A'} />
          <InfoRow label="Company ID" value={org.companyId || 'N/A'} />
          <InfoRow label="Is Holding Admin" value={org.isHoldingAdmin ? 'Yes' : 'No'} />
          <InfoRow label="Companies Count" value={String(org.companies.length)} />
        </div>
        <Separator />
        <Button size="sm" onClick={handleMockSwitch}>
          Mock Org Switch
        </Button>
      </CardContent>
    </Card>
  );
}

function CartCard() {
  const cart = useCart();
  const { addItem, removeItem, clearCart } = useCartActions();

  const handleAddMockItem = () => {
    addItem({
      id: `item-${Date.now()}`,
      productId: 'product-123',
      sku: 'SKU-001',
      name: 'Demo Product',
      quantity: 1,
      unitPrice: 99.99,
      totalPrice: 99.99,
      currency: 'UAH',
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Cart Context
          <Badge variant="secondary">{cart.itemCount} items</Badge>
        </CardTitle>
        <CardDescription>Shopping cart state (persisted to IndexedDB)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <InfoRow label="Items" value={String(cart.itemCount)} />
          <InfoRow label="Subtotal" value={`${cart.totals.subtotal.toFixed(2)} ${cart.totals.currency}`} />
          <InfoRow label="Tax" value={`${cart.totals.tax.toFixed(2)} ${cart.totals.currency}`} />
          <InfoRow label="Total" value={`${cart.totals.total.toFixed(2)} ${cart.totals.currency}`} />
          <InfoRow label="Pending Sync" value={cart.pendingSync ? 'Yes' : 'No'} />
        </div>
        <Separator />
        <div className="flex gap-2">
          <Button size="sm" onClick={handleAddMockItem}>
            Add Item
          </Button>
          <Button size="sm" variant="outline" onClick={clearCart} disabled={cart.itemCount === 0}>
            Clear Cart
          </Button>
        </div>
        {cart.items.length > 0 && (
          <div className="mt-2 space-y-1">
            <p className="text-sm font-medium">Cart Items:</p>
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm bg-muted p-2 rounded">
                <span>{item.name} x{item.quantity}</span>
                <Button size="sm" variant="ghost" onClick={() => removeItem(item.id)}>
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RoleCard() {
  const role = useRole();
  const canCreateOrders = useHasPermission('orders:create');
  const canApproveOrders = useHasPermission('orders:approve');
  const canViewAnalytics = useHasPermission('analytics:view');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Role Context</CardTitle>
        <CardDescription>Roles and permissions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium mb-2">Roles:</p>
          <div className="flex flex-wrap gap-1">
            {role.roles.length > 0 ? (
              role.roles.map((r) => (
                <Badge key={r} variant="secondary">{r}</Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">No roles assigned</span>
            )}
          </div>
        </div>
        <Separator />
        <div className="space-y-2">
          <p className="text-sm font-medium">Permission Checks:</p>
          <InfoRow label="Can Create Orders" value={canCreateOrders ? 'Yes' : 'No'} />
          <InfoRow label="Can Approve Orders" value={canApproveOrders ? 'Yes' : 'No'} />
          <InfoRow label="Can View Analytics" value={canViewAnalytics ? 'Yes' : 'No'} />
        </div>
      </CardContent>
    </Card>
  );
}

function PricingCard() {
  const pricing = usePricing();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pricing Context</CardTitle>
        <CardDescription>Pricing configuration for current context</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <InfoRow label="Price List ID" value={pricing.priceListId || 'N/A'} />
        <InfoRow label="Currency" value={pricing.currency} />
        <InfoRow label="Credit Limit" value={pricing.creditLimit ? `${pricing.creditLimit} ${pricing.currency}` : 'N/A'} />
        <InfoRow label="Available Credit" value={pricing.availableCredit ? `${pricing.availableCredit} ${pricing.currency}` : 'N/A'} />
        <InfoRow label="Payment Terms" value={pricing.paymentTerms || 'N/A'} />
      </CardContent>
    </Card>
  );
}

function EventBusCard() {
  const [events, setEvents] = React.useState<Array<{ type: string; timestamp: number }>>([]);

  React.useEffect(() => {
    // Subscribe to various events for demo
    const unsubscribers = [
      eventBus.subscribe('cart:item-added', () => {
        setEvents((prev) => [...prev.slice(-4), { type: 'cart:item-added', timestamp: Date.now() }]);
      }),
      eventBus.subscribe('cart:item-removed', () => {
        setEvents((prev) => [...prev.slice(-4), { type: 'cart:item-removed', timestamp: Date.now() }]);
      }),
      eventBus.subscribe('cart:cleared', () => {
        setEvents((prev) => [...prev.slice(-4), { type: 'cart:cleared', timestamp: Date.now() }]);
      }),
      eventBus.subscribe('organization:switched', () => {
        setEvents((prev) => [...prev.slice(-4), { type: 'organization:switched', timestamp: Date.now() }]);
      }),
      eventBus.subscribe('auth:state-changed', () => {
        setEvents((prev) => [...prev.slice(-4), { type: 'auth:state-changed', timestamp: Date.now() }]);
      }),
    ];

    return () => unsubscribers.forEach((unsub) => unsub());
  }, []);

  const handleEmitTestEvent = () => {
    eventBus.emit('analytics:interaction', {
      action: 'test_click',
      category: 'demo',
      label: 'Event Bus Test',
      value: Math.random(),
    });
    setEvents((prev) => [...prev.slice(-4), { type: 'analytics:interaction', timestamp: Date.now() }]);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Event Bus</CardTitle>
        <CardDescription>Real-time event monitoring</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button size="sm" onClick={handleEmitTestEvent}>
          Emit Test Event
        </Button>
        <Separator />
        <div>
          <p className="text-sm font-medium mb-2">Recent Events:</p>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {events.length > 0 ? (
              events.map((event, index) => (
                <div key={index} className="text-xs bg-muted p-2 rounded font-mono">
                  <Badge variant="outline" className="text-xs mr-2">{event.type}</Badge>
                  {new Date(event.timestamp).toLocaleTimeString()}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No events yet. Try interacting with other cards.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
