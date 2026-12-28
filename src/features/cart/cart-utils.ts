import type { CartItem, OrderTotal } from '../../types/cart.types';
import { FREE_DELIVERY_FROM, DELIVERY_COST } from '../../constants';

export const calculateTotalPrice = (item: CartItem): number => {
  return item.product.price * item.quantity;
};

export const getIncreasedQuantity = (item: CartItem): number => item.quantity + 1;

export const getDecreasedQuantity = (item: CartItem): number => item.quantity - 1;

export const calculateTotalQuantity = (items: CartItem[]): number => {
  return items.reduce((total, item: CartItem) => total + item.quantity, 0);
};

export const validateQuantity = (quantity: number, stock: number): boolean => {
  return Number.isInteger(quantity) && quantity > 0 && quantity <= stock;
};

export const canIncreaseQuantity = (item: CartItem): boolean =>
  validateQuantity(getIncreasedQuantity(item), item.product.stock);

export const formatPrice = (cents: number): string => `${(cents / 100).toFixed(2)} BYN`;

export const calculateCartSubtotal = (items: CartItem[]): number => {
  return items.reduce((acc, item) => {
    return acc + calculateTotalPrice(item);
  }, 0);
};

export const calculateDeliveryCosts = (items: CartItem[], subtotal: number): number => {
  return items.length === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_COST;
};

export const calculateOrderTotal = (items: CartItem[]): OrderTotal => {
  const subtotal = calculateCartSubtotal(items);
  const delivery = calculateDeliveryCosts(items, subtotal);

  return {
    subtotal: subtotal,
    delivery: delivery,
    total: subtotal + delivery,
  };
};
