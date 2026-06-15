import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Settings from './pages/Settings';
import { Calendar, Settings as SettingsIcon, BarChart3 } from 'lucide-react';

function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-20 bg-white border-r border-gray-200 flex flex-col items-center py-6 space-y-6">
        <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-200">
          <Calendar className="w-6 h-6 text-white" />
        </div>

        <nav className="flex-1 flex flex-col space-y-4 w-full px-2">
          <Link to="/" className={`p-3 rounded-xl flex justify-center transition-all ${location.pathname === '/' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
            <Calendar className="w-6 h-6" />
          </Link>
          <Link to="/settings" className={`p-3 rounded-xl flex justify-center transition-all ${location.pathname === '/settings' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'}`}>
            <SettingsIcon className="w-6 h-6" />
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}

function App() {
  return (
    <Router basename="/calendar">
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
