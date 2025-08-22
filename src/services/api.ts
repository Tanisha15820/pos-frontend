import axios from 'axios';
import { Product, Customer, Invoice, User, DashboardStats } from '../types';

const API_BASE_URL = 'https://pos-backend-6lmf.onrender.com/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pos_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pos_token');
      localStorage.removeItem('pos_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  register: async (name: string, email: string, password: string) => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },
};

// Products API
export const productsAPI = {
  getAll: async (): Promise<Product[]> => {
    const response = await api.get('/products');
    return response.data.data || response.data;
  },
  create: async (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> => {
    const response = await api.post('/products', product);
    console.log(response.headers)
    console.log(response.data)


    return response.data.data || response.data;
  },
  update: async (id: string, product: Partial<Product>): Promise<Product> => {
    const response = await api.put(`/products/${id}`, product);
    return response.data.data || response.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
  },
};

// Customers API
export const customersAPI = {
  getAll: async (): Promise<Customer[]> => {
    const response = await api.get('/customers');
    const rawData = response.data.data || response.data;
    return rawData.map((c: any) => ({
      id: c.id.toString(),
      name: c.name,
      email: c.email,
      phone: c.phone,
      address: c.address || '',
      loyaltyPoints: c.loyalty_points,
      createdAt: c.created_at,
      updatedAt: c.updated_at, // if returned by backend
    }));
  },

  create: async (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer> => {
    const response = await api.post('/customers', customer);
    const c = response.data.data || response.data;
    return {
      id: c.id.toString(),
      name: c.name,
      email: c.email,
      phone: c.phone,
      address: c.address || '',
      loyaltyPoints: c.loyalty_points,
      createdAt: c.created_at
    };
  },

  update: async (id: string, customer: Partial<Customer>): Promise<Customer> => {
    const response = await api.put(`/customers/${id}`, customer);
    const c = response.data.data || response.data;
    return {
      id: c.id.toString(),
      name: c.name,
      email: c.email,
      phone: c.phone,
      address: c.address || '',
      loyaltyPoints: c.loyalty_points,
      createdAt: c.created_at
    };
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/customers/${id}`);
  },
};


// Invoices API
export const invoicesAPI = {
  getAll: async (): Promise<Invoice[]> => {
    const response = await api.get('/invoices');
    const rawInvoices = response.data.data || response.data;

    return rawInvoices.map((inv: any): Invoice => ({
      id: String(inv.id),
      invoiceNumber: `INV-${inv.id}`,
      customer: String(inv.customer_id || ''),
      customerName: inv.customer_name || 'Unknown',
      items: (inv.items || []).map((item: any) => ({
        product: String(item.product_id || ''),
        productName: item.product_name || 'Unknown',
        quantity: Number(item.quantity),
        price: Number(item.price),
        total: Number(item.total)
      })),
      subtotal: (inv.items || []).reduce((sum: number, i: any) => sum + Number(i.total), 0),
      discount: Number(inv.discount),
      total: Number(inv.total_amount || 0),
      paymentMethod: (inv.payment_method?.toLowerCase() as 'cash' | 'card' | 'online') || 'cash',
      status: 'pending',
      createdAt: inv.created_at,
      updatedAt: inv.updated_at || inv.created_at
    }));
  },

   create: async (invoice: {
    customer_id: string;
    total_amount: number;
    discount: number;
    payment_method: 'cash' | 'card' | 'online';
    items: { product_id: string; quantity: number; price: number }[];
  }): Promise<Invoice> => {
    const response = await api.post('/invoices', invoice);
    return response.data.data || response.data;
  },
};


export default api;