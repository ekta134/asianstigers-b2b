import { useState } from 'react';
import { X, Trash2, Plus, Minus, FileCheck2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function CartDrawer({ sellerSlug, onOrderCreated }) {
  const { items, isOpen, setIsOpen, updateQty, removeItem, clearCart, grandTotal } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [buyer, setBuyer] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    notes: '',
  });

  if (!isOpen) return null;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!items.length) return toast.error('Your PO bag is empty');
    if (!buyer.name || !buyer.email || !buyer.phone || !buyer.address) {
      return toast.error('Please fill all required buyer details');
    }

    try {
      setSubmitting(true);
      const res = await api.post('/orders/public', {
        sellerSlug,
        buyer,
        items,
      });
      clearCart();
      setIsOpen(false);
      toast.success(`Purchase Order ${res.data.poNumber} sent!`);
      if (onOrderCreated) onOrderCreated(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send purchase order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60">
      <div className="bg-white w-full max-w-lg h-full flex flex-col justify-between shadow-2xl overflow-y-auto">
        <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-950 text-white">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-orange-500" />
            <h2 className="font-bold text-lg">Purchase Order Bag ({items.length})</h2>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg hover:bg-neutral-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-6 flex-1">
          {items.length === 0 ? (
            <div className="text-center py-12 text-neutral-500">
              Your PO bag is empty. Select catalog products to build a purchase order.
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-neutral-200 bg-neutral-50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-neutral-900 truncate">{item.name}</p>
                      <p className="text-xs text-neutral-500">
                        ₹{Number(item.price).toLocaleString('en-IN')} each
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.quantity - 1)}
                        className="p-1 rounded bg-white border border-neutral-300"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.quantity + 1)}
                        className="p-1 rounded bg-white border border-neutral-300"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded ml-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between py-3 border-y border-neutral-200">
                <span className="font-semibold text-neutral-700">Estimated Total</span>
                <span className="text-xl font-extrabold text-orange-600">
                  ₹{Number(grandTotal).toLocaleString('en-IN')}
                </span>
              </div>

              <form onSubmit={handleSubmitOrder} className="space-y-3">
                <h3 className="font-bold text-neutral-900 text-sm uppercase tracking-wider">
                  Buyer Checkout Details (No Login Required)
                </h3>
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={buyer.name}
                  onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={buyer.email}
                    onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl text-sm"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone / WhatsApp *"
                    value={buyer.phone}
                    onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl text-sm"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Company Name (Optional)"
                  value={buyer.company}
                  onChange={(e) => setBuyer({ ...buyer, company: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl text-sm"
                />
                <textarea
                  rows="2"
                  required
                  placeholder="City / Delivery Address *"
                  value={buyer.address}
                  onChange={(e) => setBuyer({ ...buyer, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl text-sm"
                />
                <textarea
                  rows="2"
                  placeholder="Order Notes / Delivery Instructions (Optional)"
                  value={buyer.notes}
                  onChange={(e) => setBuyer({ ...buyer, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-xl text-sm"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-bold rounded-xl transition"
                >
                  {submitting ? 'Sending Purchase Order...' : 'Send Purchase Order'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
