import type { CartItem, Customer, Product } from '../types';
import { formatPrice } from './format';

/** Mantém apenas dígitos e adiciona o DDI 55 quando o número parece brasileiro sem DDI. */
export function normalizeWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

export function isValidWhatsApp(phone: string): boolean {
  const d = normalizeWhatsApp(phone);
  return d.length >= 12 && d.length <= 15;
}

export function buildWhatsAppLink(phone: string, message?: string): string {
  const number = normalizeWhatsApp(phone);
  return message ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : `https://wa.me/${number}`;
}

export function optionsLabel(options: Record<string, string>): string {
  return Object.entries(options)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join(' | ');
}

export interface QuoteLine {
  product: Product;
  item: CartItem;
}

export function buildQuoteMessage(params: {
  storeName: string;
  lines: QuoteLine[];
  customer: Customer;
  showPrices: boolean;
}): string {
  const { storeName, lines, customer, showPrices } = params;
  const out: string[] = [];
  out.push(`Olá, ${storeName}! Gostaria de solicitar um orçamento.`);
  out.push('');
  out.push(`*Nome:* ${customer.name.trim()}`);
  if (customer.phone.trim()) out.push(`*Telefone:* ${customer.phone.trim()}`);
  out.push('');
  out.push('*Produtos de interesse:*');

  let total = 0;
  let hasUnpriced = false;
  lines.forEach(({ product, item }, index) => {
    const opts = optionsLabel(item.selectedOptions);
    out.push(`${index + 1}. ${product.name}${opts ? ` (${opts})` : ''}`);
    const parts = [`Qtd: ${item.quantity}`];
    if (product.sku) parts.push(`Cód: ${product.sku}`);
    if (showPrices && product.price !== null) {
      const subtotal = product.price * item.quantity;
      total += subtotal;
      parts.push(`Unit.: ${formatPrice(product.price)}`);
      parts.push(`Subtotal: ${formatPrice(subtotal)}`);
    } else {
      hasUnpriced = true;
      parts.push('Valor: sob consulta');
    }
    out.push(`   ${parts.join(' - ')}`);
  });

  if (showPrices && total > 0) {
    out.push('');
    out.push(`*Total estimado:* ${formatPrice(total)}${hasUnpriced ? ' (+ itens sob consulta)' : ''}`);
  }

  if (customer.notes.trim()) {
    out.push('');
    out.push(`*Observações:* ${customer.notes.trim()}`);
  }

  out.push('');
  out.push('Aguardo retorno. Obrigado!');
  return out.join('\n');
}

export function buildProductInterestMessage(params: {
  storeName: string;
  product: Product;
  options: Record<string, string>;
  quantity: number;
  showPrices: boolean;
  url?: string;
  quote?: boolean;
}): string {
  const { storeName, product, options, quantity, showPrices, url, quote } = params;
  const opts = optionsLabel(options);
  const lines = [
    quote
      ? `Olá, ${storeName}! Gostaria de solicitar um orçamento para:`
      : `Olá, ${storeName}! Tenho interesse no produto:`,
    '',
    `*${product.name}*${opts ? ` (${opts})` : ''}`,
    `Quantidade: ${quantity}`,
  ];
  if (product.sku) lines.push(`Código: ${product.sku}`);
  if (showPrices) lines.push(`Valor: ${formatPrice(product.price)}`);
  if (url) lines.push(`Link: ${url}`);
  lines.push('', quote ? 'Aguardo o orçamento. Obrigado!' : 'Poderia me passar mais informações?');
  return lines.join('\n');
}
