/**
 * @platform/custom-elements - Web Components Layer
 * Implements Cart Widget and Vehicle Lookup using Shadow DOM for encapsulated styling
 */

import { eventBus } from '@platform/event-bus';

// ============================================================================
// Cart Widget Custom Element (<cart-widget>)
// ============================================================================

export class CartWidget extends HTMLElement {
  private countSpan: HTMLSpanElement | null = null;
  private itemCount: number = 0;
  private unsubscribeList: (() => void)[] = [];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.setupListeners();
  }

  disconnectedCallback() {
    this.unsubscribeList.forEach((unsub) => unsub());
    this.unsubscribeList = [];
  }

  private setupListeners() {
    // Listen to event bus events to update cart item count
    const unsubAdded = eventBus.subscribe('cart:item-added', (payload) => {
      this.itemCount += payload.item.quantity;
      this.updateBadge();
    });

    const unsubRemoved = eventBus.subscribe('cart:item-removed', () => {
      // In a real app we might request the full cart state. For mockup, keep decrementing.
      this.itemCount = Math.max(0, this.itemCount - 1);
      this.updateBadge();
    });

    const unsubCleared = eventBus.subscribe('cart:cleared', () => {
      this.itemCount = 0;
      this.updateBadge();
    });

    const unsubSynced = eventBus.subscribe('cart:synced', (payload) => {
      this.itemCount = payload.items.reduce((sum, item) => sum + item.quantity, 0);
      this.updateBadge();
    });

    this.unsubscribeList.push(unsubAdded, unsubRemoved, unsubCleared, unsubSynced);
  }

  private updateBadge() {
    if (this.countSpan) {
      this.countSpan.textContent = String(this.itemCount);
      if (this.itemCount > 0) {
        this.countSpan.classList.add('visible');
      } else {
        this.countSpan.classList.remove('visible');
      }
    }
  }

  private render() {
    const style = document.createElement('style');
    style.textContent = `
      :host {
        display: inline-block;
        font-family: system-ui, -apple-system, sans-serif;
      }
      .cart-container {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background-color: var(--cart-bg-color, #f3f4f6);
        cursor: pointer;
        transition: all 0.2s ease-in-out;
      }
      .cart-container:hover {
        background-color: var(--cart-bg-hover-color, #e5e7eb);
        transform: scale(1.05);
      }
      .cart-icon {
        width: 20px;
        height: 20px;
        fill: none;
        stroke: var(--cart-icon-color, #1f2937);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .badge {
        position: absolute;
        top: -2px;
        right: -2px;
        display: none;
        align-items: center;
        justify-content: center;
        min-width: 18px;
        height: 18px;
        padding: 0 4px;
        border-radius: 9px;
        background-color: var(--cart-badge-bg, #ef4444);
        color: white;
        font-size: 10px;
        font-weight: 700;
        box-shadow: 0 0 0 2px white;
      }
      .badge.visible {
        display: flex;
      }
    `;

    const container = document.createElement('div');
    container.className = 'cart-container';
    container.addEventListener('click', () => {
      eventBus.emit('ui:toast-shown', { message: 'Cart Widget Clicked', type: 'info' });
    });

    // SVG Shopping Cart Icon
    container.innerHTML = `
      <svg class="cart-icon" viewBox="0 0 24 24">
        <circle cx="9" cy="21" r="1"></circle>
        <circle cx="20" cy="21" r="1"></circle>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
      </svg>
      <span class="badge">0</span>
    `;

    this.countSpan = container.querySelector('.badge');
    
    this.shadowRoot!.appendChild(style);
    this.shadowRoot!.appendChild(container);
    this.updateBadge();
  }
}

// ============================================================================
// Vehicle Lookup Custom Element (<vehicle-lookup>)
// ============================================================================

export class VehicleLookup extends HTMLElement {
  private input: HTMLInputElement | null = null;
  private button: HTMLButtonElement | null = null;
  private message: HTMLDivElement | null = null;
  private unsubscribeList: (() => void)[] = [];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.setupListeners();
  }

  disconnectedCallback() {
    this.unsubscribeList.forEach(unsub => unsub());
    this.unsubscribeList = [];
  }

  private setupListeners() {
    const unsubSelected = eventBus.subscribe('vehicle:selected', (payload) => {
      if (this.message) {
        this.message.className = 'message success';
        this.message.textContent = `Active Vehicle: ${payload.year} ${payload.make} ${payload.model}`;
      }
    });

    const unsubCleared = eventBus.subscribe('vehicle:cleared', () => {
      if (this.message) {
        this.message.className = 'message';
        this.message.textContent = '';
      }
      if (this.input) {
        this.input.value = '';
      }
    });

    this.unsubscribeList.push(unsubSelected, unsubCleared);
  }

  private async handleLookup() {
    if (!this.input || !this.message) return;
    const vin = this.input.value.trim().toUpperCase();

    if (vin.length !== 17) {
      this.message.className = 'message error';
      this.message.textContent = 'VIN must be exactly 17 characters';
      eventBus.emit('vehicle:vin-decode-failed', { vin, error: 'Invalid length' });
      return;
    }

    this.message.className = 'message info';
    this.message.textContent = 'Decoding VIN...';

    // Mock API Decode call - wait 1s and trigger event
    setTimeout(() => {
      const mockVehicle = {
        vehicleId: 'v-' + Math.random().toString(36).substring(2, 6),
        make: 'BMW',
        model: '530i',
        year: 2021,
      };

      eventBus.emit('vehicle:vin-decoded', { vin, vehicleId: mockVehicle.vehicleId });
      eventBus.emit('vehicle:selected', mockVehicle);
      
      eventBus.emit('ui:toast-shown', { 
        message: `Decoded VIN: ${mockVehicle.year} ${mockVehicle.make}`, 
        type: 'success' 
      });
    }, 1000);
  }

  private render() {
    const style = document.createElement('style');
    style.textContent = `
      :host {
        display: block;
        font-family: system-ui, -apple-system, sans-serif;
        background-color: var(--widget-bg, white);
        padding: 16px;
        border-radius: 8px;
        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
        border: 1px solid var(--widget-border, #e5e7eb);
      }
      h3 {
        margin: 0 0 12px 0;
        font-size: 16px;
        color: #111827;
      }
      .input-group {
        display: flex;
        gap: 8px;
      }
      input {
        flex: 1;
        padding: 8px 12px;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        font-size: 14px;
        outline: none;
      }
      input:focus {
        border-color: #3b82f6;
        box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
      }
      button {
        padding: 8px 16px;
        background-color: #3b82f6;
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 0.2s;
      }
      button:hover {
        background-color: #2563eb;
      }
      .message {
        margin-top: 10px;
        font-size: 13px;
      }
      .message.error { color: #ef4444; }
      .message.success { color: #10b981; font-weight: 500; }
      .message.info { color: #6b7280; }
    `;

    const container = document.createElement('div');
    container.innerHTML = `
      <h3>VIN Compatibility Check</h3>
      <div class="input-group">
        <input type="text" placeholder="Enter 17-char VIN..." maxlength="17" />
        <button>Verify</button>
      </div>
      <div class="message"></div>
    `;

    this.input = container.querySelector('input');
    this.button = container.querySelector('button');
    this.message = container.querySelector('.message');

    this.button!.addEventListener('click', () => this.handleLookup());
    this.input!.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleLookup();
    });

    this.shadowRoot!.appendChild(style);
    this.shadowRoot!.appendChild(container);
  }
}

// ============================================================================
// Register Custom Elements
// ============================================================================

if (typeof window !== 'undefined') {
  if (!customElements.get('cart-widget')) {
    customElements.define('cart-widget', CartWidget);
  }
  if (!customElements.get('vehicle-lookup')) {
    customElements.define('vehicle-lookup', VehicleLookup);
  }
}
