
export type BaseUnit = 'kg' | 'liter' | 'piece';

export interface Product {
  id: string;
  name: string;
  baseUnit: BaseUnit;
  pricePerUnit: number;
}

export interface BillItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  saleUnit: string;
  ratePerBaseUnit: number;
  totalPrice: number;
}

export interface Bill {
  id: string;
  customerName: string;
  date: string;
  items: BillItem[];
  totalAmount: number;
}
