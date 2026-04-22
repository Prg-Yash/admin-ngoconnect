// app/login/page.jsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import LoginForm from '../../components/LoginForm';

export default function Login() {
  const { currentUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (currentUser && !loading) {
      router.push('/');
    }
  }, [currentUser, loading, router]);

  return <LoginForm />;
}