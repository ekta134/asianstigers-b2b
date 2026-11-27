import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Layers, Package, ClipboardList, Building2, LogOut, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout({ children }) {
  const { seller, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/categories', label: 'Categories', icon: Layers },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/orders', label: 'Purchase Orders', icon: ClipboardList },
    { to: '/admin/profile', label: 'Business Profile', icon: Building2 },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-neutral-100">
      <aside className="w-full md:w-64 bg-neutral-950 text-white flex flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center justify-between md:block border-b border-neutral-800 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-500">AsiansTigers</span>
              <h1 className="text-lg font-extrabold mt-0.5 truncate">{seller?.businessName || 'Admin Panel'}</h1>
            </div>
            {seller?.slug && (
              <Link
                to={`/store/${seller.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300 mt-2"
              >
                View Store <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active ? 'bg-orange-600 text-white' : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="mt-6 flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white transition"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </aside>

      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
