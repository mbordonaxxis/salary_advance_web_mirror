'use client'

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Toaster } from '@/components/ui/sonner';
import Sidebar from './sidebar';
import Header from './header';
import { useAuthStore } from '@/stores/auth-store';
import { useSidebar } from '@/stores/ui-store';
import { BreadcrumbItem } from '@/types';

interface MainLayoutProps {
  children: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  showSearch?: boolean;
  className?: string;
}

export default function MainLayout({ 
  children, 
  breadcrumbs, 
  showSearch = true, 
  className = '' 
}: MainLayoutProps) {
  const { user, isAuthenticated, loading, checkAuth } = useAuthStore();
  const { collapsed } = useSidebar();
  const router = useRouter();

  useEffect(() => {
    console.log('🔍 MainLayout - Auth state:', { isAuthenticated, user: !!user, loading });
    
    // Only check auth if we're not already authenticated and not loading
    if (!isAuthenticated && !loading) {
      console.log('🔍 MainLayout - Checking auth...');
      checkAuth().then(() => {
        console.log('🔍 MainLayout - Auth check completed');
      }).catch((error) => {
        console.error('🔍 MainLayout - Auth check failed:', error);
        // Only redirect to login if we're not already there
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
          router.push('/login');
        }
      });
    }
  }, [isAuthenticated, loading, checkAuth, router]);

  // Show loading state while checking authentication
  if (loading || (!user && !isAuthenticated)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Carregando...</p>
        </div>
      </div>
    );
  }

  // If we have no user but also no loading, redirect to login
  if (!user || !isAuthenticated) {
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      router.push('/login');
    }
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Redirecionando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Header */}
      <Header breadcrumbs={breadcrumbs} showSearch={showSearch} />
      
      {/* Main Content */}
      <main className={`transition-all duration-300 ${
        collapsed ? 'lg:ml-16' : 'lg:ml-64'
      } pt-16`}>
        <div className={`min-h-[calc(100vh-4rem)] ${className}`}>
          <div className="p-6 lg:p-8">
            {children}
          </div>
        </div>
      </main>
      
      {/* Toast Notifications */}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'white',
            color: '#374151',
            border: '1px solid #e5e7eb',
            borderRadius: '0.75rem',
            fontSize: '14px',
            fontWeight: '500'
          }
        }}
      />
    </div>
  );
}

// Layout wrapper for pages that need authentication
export function AuthenticatedLayout({ 
  children, 
  ...props 
}: MainLayoutProps) {
  return (
    <MainLayout {...props}>
      {children}
    </MainLayout>
  );
}

// Layout wrapper for pages that don't need sidebar (like settings)
export function MinimalLayout({ 
  children, 
  breadcrumbs, 
  showSearch = false 
}: MainLayoutProps) {
  const { user, isAuthenticated } = useAuthStore();

  if (!user || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header only */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-background border-b border-border">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm" />
            </div>
            <span className="font-semibold text-lg">AxxisPay</span>
          </div>
          
          {/* User info */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">{user.name}</span>
          </div>
        </div>
      </header>
      
      {/* Content */}
      <main className="pt-16">
        <div className="p-6">
          {children}
        </div>
      </main>

      {/* Toast Notifications */}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          className: 'bg-background border-border',
        }}
      />
    </div>
  );
} 