import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { ShoppingBag, Search, Plus, Minus, X, CheckCircle2, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const DEMO_SELLER = {
  businessName: 'AsiansTigers',
  tagline: 'B2B Wholesale Catalog & PO Portal',
  slug: 'asianstigers',
};

const DEMO_CATEGORIES = [
  { _id: 'cat-1', name: 'Industrial Hardware' },
  { _id: 'cat-2', name: 'Packaging & Supplies' },
  { _id: 'cat-3', name: 'Commercial Tools' },
];

const DEMO_PRODUCTS = [
  {
    _id: 'prod-101',
    name: 'Heavy Duty Steel Fastener Kit (Box of 500)',
    sku: 'AT-HW-101',
    price: 2450,
    moq: 5,
    unit: 'Box',
    category: { _id: 'cat-1', name: 'Industrial Hardware' },
    description: 'High-tensile galvanized fasteners suitable for commercial and industrial assembly.',
    images: ['https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=80'],
  },
  {
    _id: 'prod-102',
    name: 'Corrugated Double-Wall Shipping Cartons (Bundle of 50)',
    sku: 'AT-PK-102',
    price: 3200,
    moq: 2,
    unit: 'Bundle',
    category: { _id: 'cat-2', name: 'Packaging & Supplies' },
    description: '5-ply heavy duty corrugated boxes built for bulk B2B dispatch and logistics.',
    images: ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80'],
  },
  {
    _id: 'prod-103',
    name: 'Precision Torque Wrench Set (Industrial Grade)',
    sku: 'AT-TL-103',
    price: 4850,
    moq: 3,
    unit: 'Set',
    category: { _id: 'cat-3', name: 'Commercial Tools' },
    description: 'Calibrated chrome-vanadium torque tools designed for repetitive workshop operations.',
    images: ['https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80'],
  },
  {
    _id: 'prod-104',
    name: 'Industrial Stretch Wrap Roll (6-Pack)',
    sku: 'AT-PK-104',
    price: 1890,
    moq: 4,
    unit: 'Pack',
    category: { _id: 'cat-2', name: 'Packaging & Supplies' },
    description: 'High-clarity, puncture-resistant pallet wrapping film for warehouse storage.',
    images: ['https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=800&q=80'],
  },
];

export default function Storefront() {
  const { sellerSlug } = useParams();
  const slug = sellerSlug || 'asianstigers';

  const { items, isOpen, setIsOpen, addItem, updateQty, removeItem, clearCart, grandTotal, totalCount } = useCart();

  const [seller, setSeller] = useState(DEMO_SELLER);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [usingDemoData, setUsingDemoData] = useState(false);

  const [activeProduct, setActiveProduct] = useState(null);
  const [modalQty, setModalQty] = useState(1);

  const [buyerName, setBuyerName] = useState('');
  const [buyerCompany, setBuyerCompany] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerNotes, setBuyerNotes] = useState('');
  const [submittingPO, setSubmittingPO] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStorefront() {
      setLoading(true);
      try {
        const res = await api.get(`/storefront/${slug}`);
        const data = res?.data || {};
        const apiProducts = Array.isArray(data.products) ? data.products : [];
        const apiCategories = Array.isArray(data.categories) ? data.categories : [];

        if (!cancelled) {
          if (data.seller) {
            setSeller(data.seller);
          } else {
            setSeller({ ...DEMO_SELLER, slug });
          }

          if (apiProducts.length > 0) {
            setProducts(apiProducts);
            setCategories(apiCategories);
            setUsingDemoData(false);
          } else {
            setProducts(DEMO_PRODUCTS);
            setCategories(DEMO_CATEGORIES);
            setUsingDemoData(true);
          }
        }
      } catch {
        if (!cancelled) {
          setSeller({ ...DEMO_SELLER, slug });
          setProducts(DEMO_PRODUCTS);
          setCategories(DEMO_CATEGORIES);
          setUsingDemoData(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadStorefront();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const filteredProducts = products.filter((prod) => {
    const catId = prod?.category?._id || prod?.category || '';
    const matchesCategory = selectedCategory === 'all' || catId === selectedCategory;

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (prod.name && prod.name.toLowerCase().includes(q)) ||
      (prod.sku && prod.sku.toLowerCase().includes(q)) ||
      (prod.description && prod.description.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const handleQuickAdd = (product) => {
    const initialQty = Number(product.moq) > 1 ? Number(product.moq) : 1;
    addItem(product, initialQty);
    toast.success(`${product.name} added to PO Bag (${initialQty})`);
  };

  const openProductModal = (product) => {
    setActiveProduct(product);
    setModalQty(Number(product.moq) > 1 ? Number(product.moq) : 1);
  };

  const handleModalAdd = () => {
    if (!activeProduct) return;
    addItem(activeProduct, modalQty);
    toast.success(`${activeProduct.name} added to PO Bag`);
    setActiveProduct(null);
    setIsOpen(true);
  };

  const handlePOSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your PO Bag is empty');
      return;
    }

    const poPayload = {
      sellerSlug: slug,
      buyer: {
        name: buyerName.trim(),
        company: buyerCompany.trim(),
        phone: buyerPhone.trim(),
        email: buyerEmail.trim(),
        notes: buyerNotes.trim(),
      },
      items,
      grandTotal,
      createdAt: new Date().toISOString(),
    };

    setSubmittingPO(true);
    try {
      const res = await api.post(`/storefront/${slug}/orders`, poPayload);
      const orderRef = res?.data?.orderNumber || res?.data?._id || `PO-${Date.now().toString().slice(-6)}`;
      clearCart();
      setSubmittedOrder({
        ...poPayload,
        orderNumber: orderRef,
        mode: 'live',
      });
      toast.success('Purchase Order submitted!');
    } catch {
      const demoRef = `DEMO-PO-${Date.now().toString().slice(-6)}`;
      clearCart();
      setSubmittedOrder({
        ...poPayload,
        orderNumber: demoRef,
        mode: 'demo',
      });
      toast.success('Demo PO preview generated (connect backend for real DB save)');
    } finally {
      setSubmittingPO(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-neutral-950 text-white border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-orange-600 text-white font-bold flex items-center justify-center shrink-0">
              AT
            </div>
            <div className="truncate">
              <div className="font-bold text-base sm:text-lg leading-tight truncate">
                {seller?.businessName || 'AsiansTigers'}
              </div>
              <div className="text-xs text-neutral-400 truncate">
                {seller?.tagline || 'B2B Wholesale Catalog & PO Portal'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/admin/login"
              className="hidden sm:inline-flex items-center px-3 py-2 rounded-lg text-xs font-medium text-neutral-300 hover:text-white hover:bg-neutral-800 transition"
            >
              Admin Login
            </Link>

            <button
              type="button"
              onClick={() => {
                setSubmittedOrder(null);
                setIsOpen(true);
              }}
              className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>PO Bag</span>
              {totalCount > 0 && (
                <span className="ml-0.5 px-2 py-0.5 text-xs rounded-full bg-neutral-950 text-white font-bold">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {usingDemoData && (
          <div className="mb-6 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs sm:text-sm text-orange-950 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Sample Preview Mode:</strong> Backend API abhi connected nahi hai, isliye demo catalog products dikh rahe hain.
            </span>
            <span className="text-orange-700 font-medium">Cart & PO Bag flow test karne ke liye ready</span>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-orange-600 text-white'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              All Products
            </button>

            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setSelectedCategory(cat._id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat._id
                    ? 'bg-orange-600 text-white'
                    : 'bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or SKU..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-neutral-200 text-sm focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-neutral-200 p-4 animate-pulse h-80" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center text-neutral-500">
            No catalog products matched your filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const imgUrl = product.images?.[0] || 'https://via.placeholder.com/600x400?text=AsiansTigers+B2B';
              return (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl border border-neutral-200 overflow-hidden flex flex-col justify-between hover:border-orange-400 transition"
                >
                  <div>
                    <div
                      onClick={() => openProductModal(product)}
                      className="h-44 bg-neutral-100 overflow-hidden cursor-pointer relative"
                    >
                      <img
                        src={imgUrl}
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                      {product.sku && (
                        <span className="absolute top-2.5 left-2.5 bg-neutral-950/85 text-white text-[11px] font-medium px-2.5 py-1 rounded-md">
                          SKU: {product.sku}
                        </span>
                      )}
                    </div>

                    <div className="p-4">
                      <div className="text-xs font-medium text-orange-600 mb-1">
                        {product.category?.name || 'Wholesale Item'}
                      </div>
                      <h3
                        onClick={() => openProductModal(product)}
                        className="font-semibold text-neutral-900 text-sm sm:text-base line-clamp-2 cursor-pointer hover:text-orange-600"
                      >
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="text-xs text-neutral-500 mt-1.5 line-clamp-2">{product.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-base font-bold text-neutral-950">
                        â‚¹{Number(product.price || 0).toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-neutral-500">
                        MOQ: {product.moq || 1} {product.unit || 'Unit'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickAdd(product)}
                      className="inline-flex items-center gap-1.5 bg-neutral-950 hover:bg-orange-600 text-white px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to PO</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Product Detail Modal */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-xl">
            <div className="relative h-56 bg-neutral-100">
              <img
                src={activeProduct.images?.[0] || 'https://via.placeholder.com/600x400?text=AsiansTigers+B2B'}
                alt={activeProduct.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-neutral-900 flex items-center justify-center hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              <div className="text-xs font-semibold text-orange-600 uppercase">
                {activeProduct.category?.name || 'Catalog Product'} {activeProduct.sku ? `â€¢ ${activeProduct.sku}` : ''}
              </div>
              <h2 className="text-lg font-bold text-neutral-900 mt-1">{activeProduct.name}</h2>
              <p className="text-sm text-neutral-600 mt-2">{activeProduct.description}</p>

              <div className="mt-4 flex items-center justify-between bg-neutral-50 p-3 rounded-xl border border-neutral-200">
                <div>
                  <div className="text-xs text-neutral-500">Wholesale Rate</div>
                  <div className="text-lg font-bold text-neutral-950">
                    â‚¹{Number(activeProduct.price || 0).toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-lg border border-neutral-300 bg-white flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={modalQty}
                    onChange={(e) => setModalQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-16 text-center py-1 border border-neutral-300 rounded-lg text-sm font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => q + 1)}
                    className="w-8 h-8 rounded-lg border border-neutral-300 bg-white flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveProduct(null)}
                  className="px-4 py-2 rounded-lg border border-neutral-300 text-sm font-medium text-neutral-700 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleModalAdd}
                  className="px-5 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold cursor-pointer"
                >
                  Add to PO Bag (â‚¹{(Number(activeProduct.price || 0) * modalQty).toLocaleString('en-IN')})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PO Bag Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl">
            <div className="px-5 py-4 bg-neutral-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-orange-500" />
                <h2 className="font-bold text-base">Purchase Order (PO) Bag</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-5">
              {submittedOrder ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="font-bold text-emerald-950 text-base">PO Draft Ready!</h3>
                  <p className="text-xs text-emerald-800">
                    Reference: <strong>{submittedOrder.orderNumber}</strong>
                  </p>
                  {submittedOrder.mode === 'demo' && (
                    <p className="text-xs text-neutral-600">
                      Backend connect hone ke baad yeh PO database me save hoga aur admin panel me dikhega.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setSubmittedOrder(null)}
                    className="mt-2 px-4 py-2 rounded-lg bg-neutral-950 text-white text-xs font-semibold cursor-pointer"
                  >
                    Create Another PO
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-12 text-neutral-500 text-sm">
                  Aapka PO Bag abhi khali hai. Kisi bhi product par <strong>Add to PO</strong> click karein.
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-neutral-200 bg-neutral-50"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-neutral-900 truncate">{item.name}</div>
                          <div className="text-xs text-neutral-500">
                            â‚¹{Number(item.price || 0).toLocaleString('en-IN')} each
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateQty(item.productId, item.quantity - 1)}
                            className="w-7 h-7 rounded border border-neutral-300 bg-white flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.productId, item.quantity + 1)}
                            className="w-7 h-7 rounded border border-neutral-300 bg-white flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="ml-1 text-xs text-red-600 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handlePOSubmit} className="space-y-3 pt-3 border-t border-neutral-200">
                    <div className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                      Buyer Details
                    </div>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Buyer Name *"
                      className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={buyerCompany}
                      onChange={(e) => setBuyerCompany(e.target.value)}
                      placeholder="Company / Firm Name *"
                      className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="tel"
                        required
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="Phone Number *"
                        className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
                      />
                      <input
                        type="email"
                        value={buyerEmail}
                        onChange={(e) => setBuyerEmail(e.target.value)}
                        placeholder="Email (optional)"
                        className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={buyerNotes}
                      onChange={(e) => setBuyerNotes(e.target.value)}
                      placeholder="Delivery instructions or notes..."
                      className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
                    />

                    <div className="pt-2 flex items-center justify-between text-base font-bold text-neutral-950">
                      <span>Estimated Total</span>
                      <span>â‚¹{Number(grandTotal || 0).toLocaleString('en-IN')}</span>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingPO}
                      className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm transition cursor-pointer disabled:opacity-60"
                    >
                      {submittingPO ? 'Submitting PO...' : 'Submit Purchase Order'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

