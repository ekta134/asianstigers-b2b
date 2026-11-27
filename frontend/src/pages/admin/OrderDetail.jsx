import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import api from '../../api/axios';
import { buildOrderWhatsAppMessage, openWhatsAppShare } from '../../utils/whatsapp';
import { Download, MessageCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [waPhone, setWaPhone] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => {
      setOrder(r.data);
      setWaPhone(r.data?.buyer?.phone || '');
    });
  }, [id]);

  const handleDownload = async (format) => {
    try {
      const res = await api.get(`/orders/${id}/export/${format}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${order.poNumber}.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error(`Failed to download ${format.toUpperCase()}`);
    }
  };

  if (!order) {
    return (
      <AdminLayout>
        <p className="text-sm text-neutral-500">Loading purchase order...</p>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/admin/orders" className="p-2 bg-white border rounded-xl hover:bg-neutral-50">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-extrabold text-neutral-900">{order.poNumber}</h1>
              <p className="text-xs text-neutral-500">
                Created {new Date(order.createdAt).toLocaleString('en-IN')} • Status: {order.status}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleDownload('pdf')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-neutral-900 text-white rounded-xl text-xs font-semibold"
            >
              <Download className="w-4 h-4" /> PDF
            </button>
            <button
              onClick={() => handleDownload('docx')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold"
            >
              <Download className="w-4 h-4" /> Word (.docx)
            </button>
            <button
              onClick={() => handleDownload('xlsx')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
            >
              <Download className="w-4 h-4" /> Excel (.xlsx)
            </button>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase text-neutral-500 mb-1">
              Target WhatsApp Number (with country code)
            </label>
            <input
              type="text"
              value={waPhone}
              onChange={(e) => setWaPhone(e.target.value)}
              placeholder="e.g. 919876543210"
              className="w-full px-3.5 py-2 border rounded-xl text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => openWhatsAppShare(waPhone, buildOrderWhatsAppMessage(order))}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl text-sm"
          >
            <MessageCircle className="w-4 h-4" /> Share on WhatsApp
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-neutral-200 space-y-4">
          <h2 className="font-bold text-neutral-900">Buyer Details</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <p><span className="text-neutral-500">Name:</span> <strong>{order.buyer?.name}</strong></p>
            <p><span className="text-neutral-500">Company:</span> {order.buyer?.company || '-'}</p>
            <p><span className="text-neutral-500">Phone:</span> {order.buyer?.phone}</p>
            <p><span className="text-neutral-500">Email:</span> {order.buyer?.email}</p>
            <p className="sm:col-span-2"><span className="text-neutral-500">Address:</span> {order.buyer?.address}</p>
            {order.buyer?.notes && (
              <p className="sm:col-span-2"><span className="text-neutral-500">Notes:</span> {order.buyer.notes}</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-neutral-200">
          <h2 className="font-bold text-neutral-900 mb-4">Itemized Purchase Order</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b text-xs uppercase text-neutral-500">
                <tr>
                  <th className="py-2">#</th>
                  <th className="py-2">Product</th>
                  <th className="py-2">Qty</th>
                  <th className="py-2">Rate</th>
                  <th className="py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {order.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3">{idx + 1}</td>
                    <td className="py-3 font-medium">{item.name}</td>
                    <td className="py-3">{item.quantity}</td>
                    <td className="py-3">₹{Number(item.price).toLocaleString('en-IN')}</td>
                    <td className="py-3 text-right font-semibold">
                      ₹{Number(item.subtotal).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end pt-4 mt-4 border-t">
            <p className="text-lg font-extrabold text-orange-600">
              Grand Total: ₹{Number(order.grandTotal).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
