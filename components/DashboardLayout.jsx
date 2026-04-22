'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  CheckCircle, 
  LogOut, 
  Menu, 
  X, 
  ShieldCheck,
  BarChart3,
  Search,
  Bell,
  Mail,
  Settings,
  HelpCircle,
  Calendar,
  Users
} from 'lucide-react';

export default function DashboardLayout({ children }) {
  const { currentUser, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  if (!currentUser) return <>{children}</>;

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (error) {
      console.error('Failed to logout', error);
    }
  };

  const menuItems = [
    { name: 'Dashboard', href: '/analytics', icon: LayoutDashboard },
    { name: 'Pending Approvals', href: '/', icon: CheckCircle },
    { name: 'Approved NGOs', href: '/approved', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7f4] flex overflow-hidden font-sans text-slate-800">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {!isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 z-20 lg:hidden backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-sm flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 rounded-r-3xl my-2 ml-2 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-24 flex items-center px-8">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg border-2 border-primary-500 flex items-center justify-center">
              <div className="h-3 w-3 bg-primary-500 rounded-full" />
            </div>
            <span className="text-xl font-bold text-slate-900">
              NgoConnect
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2 flex flex-col">
          <div className="px-8 pb-4 text-xs font-semibold text-slate-400 tracking-wider">MENU</div>
          <div className="px-4 space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={`relative flex items-center px-4 py-3 rounded-xl transition-all duration-200 group ${
                      isActive 
                        ? 'text-slate-900 font-bold bg-primary-50/50' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  >
                    {isActive && (
                      <motion.div 
                        layoutId="activeTab"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-primary-600 rounded-r-full"
                      />
                    )}
                    <Icon className={`h-5 w-5 mr-3 ${isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-auto px-4 pb-6">
            <button
              onClick={handleLogout}
              className="w-full flex items-center px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium transition-all duration-200 group"
            >
              <LogOut className="h-5 w-5 mr-3 text-slate-400 group-hover:text-slate-600" />
              Logout
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative h-screen">
        <header className="h-24 flex items-center justify-between px-8 z-10 sticky top-0">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-xl text-slate-500 bg-white shadow-sm hover:bg-slate-50 lg:hidden focus:outline-none"
            >
              {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            
            {/* Search Bar */}
            <div className="hidden md:flex relative max-w-md w-full">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input 
                type="text" 
                placeholder="Search task" 
                className="w-full pl-10 pr-4 py-2.5 bg-white rounded-full text-sm focus:outline-none shadow-sm text-slate-700 placeholder-slate-400 border-none"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <div className="flex items-center gap-1 bg-slate-100 rounded px-1.5 py-0.5 text-xs text-slate-400 font-medium">
                  <span>⌘</span><span>F</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto px-8 pb-8">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
