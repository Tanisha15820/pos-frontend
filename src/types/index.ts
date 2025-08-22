export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  sku?: string;
  price: number;
  stock: number;
  category?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;                  // or number if backend sends number
  name: string;
  email: string;
  phone: string;
  address?: string;
  loyaltyPoints?: number | null;
  createdAt: string;
}


export interface InvoiceItem {
  product: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customer: string;
  customerName: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'online';
  status: 'paid' | 'pending' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProducts: number;
  totalCustomers: number;
  totalInvoices: number;
  totalRevenue: number;
  lowStockProducts: number;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}