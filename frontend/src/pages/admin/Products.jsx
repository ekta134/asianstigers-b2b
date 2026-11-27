import { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import ProductModal from '../../components/admin/ProductModal';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadAll = async () => {
    const [p, c] = await Promise.all([api.get('/products'), api.get('/categories')]);
    setProducts(p.data || []);
    setCategories(c.data || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulk = async (action) => {
    if (!selectedIds.length) return;
    try {
      await api.post('/products/bulk', { ids: selectedIds, action });
      toast.success('Bulk action applied');
      setSelectedIds([]);
      loadAll();
    } catch {
      toast.error('Bulk action failed');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/products/${id}`);
    toast.success('Product removed');
    loadAll();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-neutral-900">Products</h1>
          <button
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl text-sm"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        {selectedIds.length > 0 && (
          <div className="bg-neutral-900 text-white px-4 py-3 rounded-xl flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>{selectedIds.length} selected</span>
            <div className="flex gap-2">
              <button onClick={() => handleBulk('active')} className="px-3 py-1 bg-emerald-600 rounded-lg">
                Set Active
              </button>
              <button onClick={() => handleBulk('hidden')} className="px-3 py-1 bg-neutral-700 rounded-lg">
                Set Hidden
              </button>
              <button onClick={() => handleBulk('delete')} className="px-3 py-1 bg-red-600 rounded-lg">
                Delete
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-neutral-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="p-3">Sel</th>
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p._id)}
                      onChange={() => toggleSelect(p._id)}
                    />
                  </td>
                  <td className="p-3 font-semibold text-neutral-900">{p.name}</td>
                  <td className="p-3 text-neutral-600">{p.category?.name || '-'}</td>
                  <td className="p-3 font-medium">₹{Number(p.price).toLocaleString('en-IN')}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        p.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-1">
                    <button
                      onClick={() => {
                        setEditingProduct(p);
                        setModalOpen(true);
                      }}
                      className="p-2 hover:bg-neutral-100 rounded-lg inline-flex"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg inline-flex"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {modalOpen && (
          <ProductModal
            product={editingProduct}
            categories={categories}
            onClose={() => setModalOpen(false)}
            onSaved={loadAll}
          />
        )}
      </div>
    </AdminLayout>
  );
}
