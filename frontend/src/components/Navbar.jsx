import { Link } from 'react-router-dom';
import tristarLogo from '../assets/tristar-logo.svg';

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center">
                <img 
                  src={tristarLogo} 
                  alt="Tristar SMS Logo" 
                  className="h-10 w-auto"
                />
              </Link>
            </div>
          </div>
          
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-gray-700 mr-4">
                Welcome, {user?.username || 'User'}
              </span>
              <button
                onClick={onLogout}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}













