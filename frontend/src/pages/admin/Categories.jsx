import { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = () => api.get('/categories').then((r) => setCategories(r.data || []));

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await api.post('/categories', { name, description });
      setName('');
      setDescription('');
      toast.success('Category added');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating category');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      load();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold text-neutral-900">Categories</h1>

        <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-neutral-200 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder="Category name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 px-3.5 py-2 border rounded-xl text-sm"
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-1 px-3.5 py-2 border rounded-xl text-sm"
          />
          <button type="submit" className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl text-sm">
            Add Category
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-neutral-200 divide-y">
          {categories.map((cat) => (
            <div key={cat._id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-neutral-900">{cat.name}</p>
                {cat.description && <p className="text-xs text-neutral-500">{cat.description}</p>}
              </div>
              <button onClick={() => handleDelete(cat._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
