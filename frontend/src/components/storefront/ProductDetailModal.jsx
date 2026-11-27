import { useState } from 'react';
import { X, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function ProductDetailModal({ product, onClose }) {
  const { addItem, setIsOpen } = useCart();
  const [qty, setQty] = useState(product?.minOrderQty || 1);
  const [activeImg, setActiveImg] = useState(0);

  if (!product) return null;

  const images = product.images?.length ? product.images : ['https://via.placeholder.com/600x450?text=AsiansTigers'];

  const handleAdd = () => {
    addItem(product, qty);
    toast.success(`Added ${qty} × ${product.name} to PO Bag`);
    onClose();
    setIsOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
              {product.category?.name || 'Catalog Item'}
            </span>
            <h2 className="text-xl font-bold text-neutral-900">{product.name}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-neutral-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6 p-6">
          <div>
            <img
              src={images[activeImg] || images[0]}
              alt={product.name}
              className="w-full h-64 object-cover rounded-xl border border-neutral-200"
            />
            {images.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${
                      activeImg === i ? 'border-orange-600' : 'border-neutral-200'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-neutral-900">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-neutral-500">/ {product.unit || 'Unit'}</span>
              </div>
              {product.sku && <p className="text-xs text-neutral-500">SKU: {product.sku}</p>}
              <p className="text-sm text-neutral-700 leading-relaxed">
                {product.description || product.shortDescription}
              </p>

              {product.extraDetails?.length > 0 && (
                <div className="border-t border-neutral-200 pt-3 space-y-1.5">
                  <p className="text-xs font-semibold uppercase text-neutral-500">Specifications</p>
                  {product.extraDetails.map((d, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-neutral-500">{d.label}</span>
                      <span className="font-medium text-neutral-900">{d.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-neutral-200 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-neutral-700">Quantity:</span>
                <div className="flex items-center border border-neutral-300 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 hover:bg-neutral-100"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-16 text-center text-sm font-semibold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="p-2 hover:bg-neutral-100"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="w-full py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Purchase Order Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
