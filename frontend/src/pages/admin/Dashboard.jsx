import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import api from '../../api/axios';

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, categories: 0, newOrders: 0, recentOrders: [] });

  useEffect(() => {
    Promise.all([api.get('/products'), api.get('/categories'), api.get('/orders')])
      .then(([pRes, cRes, oRes]) => {
        const orders = oRes.data || [];
        setStats({
          products: (pRes.data || []).length,
          categories: (cRes.data || []).length,
          newOrders: orders.filter((o) => o.status === 'New').length,
          recentOrders: orders.slice(0, 6),
        });
      })
      .catch(() => {});
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900">Dashboard</h1>
          <p className="text-sm text-neutral-500">Overview of your AsiansTigers B2B catalog and orders.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-neutral-200">
            <p className="text-xs font-semibold uppercase text-neutral-500">Total Products</p>
            <p className="text-3xl font-extrabold text-neutral-900 mt-1">{stats.products}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-neutral-200">
            <p className="text-xs font-semibold uppercase text-neutral-500">Categories</p>
            <p className="text-3xl font-extrabold text-neutral-900 mt-1">{stats.categories}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-neutral-200">
            <p className="text-xs font-semibold uppercase text-neutral-500">New Purchase Orders</p>
            <p className="text-3xl font-extrabold text-orange-600 mt-1">{stats.newOrders}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-neutral-900">Recent Purchase Orders</h2>
            <Link to="/admin/orders" className="text-sm font-semibold text-orange-600 hover:underline">
              View All
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-neutral-500 py-6">No purchase orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b text-xs uppercase text-neutral-500">
                  <tr>
                    <th className="py-2 pr-4">PO #</th>
                    <th className="py-2 pr-4">Buyer</th>
                    <th className="py-2 pr-4">Total</th>
                    <th className="py-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {stats.recentOrders.map((o) => (
                    <tr key={o._id}>
                      <td className="py-3 pr-4 font-semibold">
                        <Link to={`/admin/orders/${o._id}`} className="text-orange-600 hover:underline">
                          {o.poNumber}
                        </Link>
                      </td>
                      <td className="py-3 pr-4">{o.buyer?.name}</td>
                      <td className="py-3 pr-4 font-medium">₹{Number(o.grandTotal).toLocaleString('en-IN')}</td>
                      <td className="py-3 pr-4">{o.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
