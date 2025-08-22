import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI, customersAPI, invoicesAPI } from '../services/api';
import { Product, Customer, Invoice } from '../types';
import { useToast } from '../hooks/useToast';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import {
  Package,
  Users,
  FileText,
  DollarSign,
  AlertTriangle,
  Receipt
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCustomers: 0,
    totalInvoices: 0,
    totalRevenue: 0,
    lowStockProducts: 0,
  });
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toasts, removeToast, showError } = useToast();

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const [products, customers, invoices] = await Promise.all([
          productsAPI.getAll(),
          customersAPI.getAll(),
          invoicesAPI.getAll(),
        ]);

        const totalRevenue = invoices.reduce((sum, invoice) => sum + (invoice.total ?? 0), 0);
        const lowStock = products.filter(product => product.stock < 10);

        setStats({
          totalProducts: products.length,
          totalCustomers: customers.length,
          totalInvoices: invoices.length,
          totalRevenue,
          lowStockProducts: lowStock.length,
        });

        setRecentInvoices(invoices.slice(-5).reverse());
        setLowStockProducts(lowStock.slice(0, 5));
      } catch (error: any) {
        showError('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [showError]);

  const statCards = [
    { name: 'Total Products', value: stats.totalProducts, icon: Package, textColor: 'text-blue-600', bgColor: 'bg-blue-50' },
    { name: 'Total Customers', value: stats.totalCustomers, icon: Users, textColor: 'text-teal-600', bgColor: 'bg-teal-50' },
    { name: 'Total Invoices', value: stats.totalInvoices, icon: FileText, textColor: 'text-orange-600', bgColor: 'bg-orange-50' },
    { name: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: DollarSign, textColor: 'text-green-600', bgColor: 'bg-green-50' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={stat.name + index} className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                <div className="p-6 flex items-center">
                  <div className={`flex-shrink-0 p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.textColor}`} />
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="bg-white shadow-sm rounded-xl border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/products" className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group">
              <Package className="h-8 w-8 text-blue-600 group-hover:text-blue-700" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-900">Manage Products</p>
                <p className="text-sm text-gray-500">Add, edit, or view products</p>
              </div>
            </Link>
            <Link to="/customers" className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group">
              <Users className="h-8 w-8 text-teal-600 group-hover:text-teal-700" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-900">Manage Customers</p>
                <p className="text-sm text-gray-500">Add or edit customer details</p>
              </div>
            </Link>
            <Link to="/invoices/create" className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group">
              <Receipt className="h-8 w-8 text-orange-600 group-hover:text-orange-700" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-900">Create Invoice</p>
                <p className="text-sm text-gray-500">Generate new sales invoice</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Invoices */}
          <div className="bg-white shadow-sm rounded-xl border border-gray-200">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Recent Invoices</h3>
              <Link to="/invoices" className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</Link>
            </div>
            <div className="p-6">
              {recentInvoices.length > 0 ? (
                <div className="space-y-4">
                  {recentInvoices.map((invoice, index) => (
                    <div key={invoice.id ?? index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{invoice.invoiceNumber}</p>
                        <p className="text-sm text-gray-500">{invoice.customerName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">${Number(invoice.total ?? 0).toFixed(2)}</p>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                          invoice.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>{invoice.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No recent invoices</p>
              )}
            </div>
          </div>

          {/* Low Stock Alert */}
          <div className="bg-white shadow-sm rounded-xl border border-gray-200">
            <div className="p-6 border-b border-gray-200 flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Low Stock Alert</h3>
              <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded-full">{stats.lowStockProducts}</span>
            </div>
            <div className="p-6">
              {lowStockProducts.length > 0 ? (
                <div className="space-y-4">
                  {lowStockProducts.map((product, index) => (
                    <div key={product.id ?? index} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{product.name}</p>
                        <p className="text-sm text-gray-500">Stock: {product.stock} units</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">${Number(product.price ?? 0).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">All products are well stocked</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Toasts */}
      {toasts.map((toast, index) => (
        <Toast key={toast.id ?? index} type={toast.type} message={toast.message} onClose={() => removeToast(toast.id)} />
      ))}
    </>
  );
};

export default Dashboard;
