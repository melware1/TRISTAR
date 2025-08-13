import { Link, useLocation } from 'react-router-dom';
import tristarLogo from '../assets/tristar-logo.svg';

export default function Sidebar() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/sales', label: 'Sales', icon: '💰' },
    { path: '/customers', label: 'Customers', icon: '👥' },
    { path: '/invoices', label: 'Invoices', icon: '📄' },
    { path: '/workshop', label: 'Workshop', icon: '🔧' },
    { path: '/office-inventory', label: 'Inventory', icon: '📦' }
  ];

  return (
    <div className="w-64 bg-gray-800 min-h-screen p-4">
      {/* Logo Section */}
      <div className="mb-8 flex justify-center">
        <img 
          src={tristarLogo} 
          alt="Tristar SMS Logo" 
          className="h-16 w-auto"
        />
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-3 px-4 py-3 rounded-md transition-colors ${
              location.pathname === item.path
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
} 