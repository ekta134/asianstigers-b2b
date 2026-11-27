import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');

  const loadOrders = () => {
    const query = filterStatus !== 'All' ? `?status=${filterStatus}` : '';
    api.get(`/orders${query}`).then((r) => setOrders(r.data || []));
  };

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success('Order status updated');
      loadOrders();
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-neutral-900">Purchase Orders</h1>
          <div className="flex gap-2">
            {['All', 'New', 'Processed', 'Completed'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3.5 py-1.5 rounded-xl text-sm font-semibold ${
                  filterStatus === st ? 'bg-orange-600 text-white' : 'bg-white border text-neutral-700'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="p-3">PO Number</th>
                <th className="p-3">Buyer</th>
                <th className="p-3">Date</th>
                <th className="p-3">Grand Total</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((o) => (
                <tr key={o._id}>
                  <td className="p-3 font-bold">
                    <Link to={`/admin/orders/${o._id}`} className="text-orange-600 hover:underline">
                      {o.poNumber}
                    </Link>
                  </td>
                  <td className="p-3">
                    <p className="font-medium text-neutral-900">{o.buyer?.name}</p>
                    <p className="text-xs text-neutral-500">{o.buyer?.company || o.buyer?.phone}</p>
                  </td>
                  <td className="p-3 text-neutral-600">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="p-3 font-bold">₹{Number(o.grandTotal).toLocaleString('en-IN')}</td>
                  <td className="p-3">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                      className="px-2.5 py-1 border rounded-lg text-xs font-semibold bg-white"
                    >
                      <option value="New">New</option>
                      <option value="Processed">Processed</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
