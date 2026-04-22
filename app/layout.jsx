// app/layout.jsx
import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import { Toaster } from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';

export const metadata = {
  title: 'NGO Admin Panel',
  description: 'Admin panel for NGO approval management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <DashboardLayout>
            {children}
          </DashboardLayout>
          <Toaster position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}