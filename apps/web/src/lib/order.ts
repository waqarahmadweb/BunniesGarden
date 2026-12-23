// Order form rules, shared by the form and the server action. The server
// always checks again: the browser check is only for speed.

export type OrderField = 'item' | 'boy' | 'girl' | 'name' | 'phone' | 'city';
export type OrderErrorCode = 'required' | 'name' | 'phone' | 'item' | 'pair';

export type OrderInput = {
  item: string;
  boy: string;
  girl: string;
  name: string;
  phone: string;
  city: string;
  note: string;
};

// Pakistani mobile numbers in any common form: 0300..., +92300..., 92300...
const pakMobile = /^(?:\+92|0092|92|0)(3\d{9})$/;

// "0300-123 4567" and "+92 300 1234567" both become "03001234567".
export function normalizePhone(phone: string): string | null {
  const match = phone.replace(/[\s\-()]/g, '').match(pakMobile);
  return match ? `0${match[1]}` : null;
}

export function validateOrder(
  input: OrderInput,
): Partial<Record<OrderField, OrderErrorCode>> {
  const errors: Partial<Record<OrderField, OrderErrorCode>> = {};
  const name = input.name.trim();

  if (!input.item) errors.item = 'item';
  if (input.item === 'custom' && (!input.boy || !input.girl)) {
    errors.boy = 'pair';
  }
  if (name.length < 2 || name.length > 60) errors.name = 'name';
  if (!normalizePhone(input.phone)) errors.phone = 'phone';
  if (!input.city.trim()) errors.city = 'required';

  return errors;
}

export type OrderStatus = 'new' | 'confirmed' | 'done' | 'cancelled';

// Where an order can go next (AGENTS.md, "Buying"). Sold and cancelled are
// the end. An order can be marked sold straight away, after a WhatsApp chat.
export const orderNext: Record<OrderStatus, OrderStatus[]> = {
  new: ['confirmed', 'done', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: [],
  cancelled: [],
};

// A short number to name an order by, from the start of its id.
export const orderNumber = (id: string) => `#${id.slice(0, 6).toUpperCase()}`;
