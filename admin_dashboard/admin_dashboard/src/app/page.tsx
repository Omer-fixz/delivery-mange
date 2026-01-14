'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAdminStore } from '@/store/adminStore';
import AgentsList from '@/components/AgentsList';
import OrdersList from '@/components/OrdersList';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'agents' | 'orders' | 'financial'>('agents');
  const { setAgents } = useAdminStore();

  // تحميل البيانات الأولية
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const response = await fetch('/api/agents');
        if (response.ok) {
          const data = await response.json();
          setAgents(data);
        }
      } catch (error) {
        console.error('Error loading initial data:', error);
      }
    };
    fetchInitialData();
  }, [setAgents]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-green-700 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-right">وصلني - لوحة التحكم</h1>
          <p className="text-green-100 text-right mt-1">نظام إدارة المندوبين والطلبات</p>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex justify-end">
          <Link
            href="/financial"
            className="px-6 py-4 font-semibold border-b-2 border-transparent text-gray-600 hover:text-gray-900 transition"
          >
            النظام المالي
          </Link>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-4 font-semibold border-b-2 transition ${
              activeTab === 'orders'
                ? 'border-green-700 text-green-700'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            الطلبات
          </button>
          <button
            onClick={() => setActiveTab('agents')}
            className={`px-6 py-4 font-semibold border-b-2 transition ${
              activeTab === 'agents'
                ? 'border-green-700 text-green-700'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            المندوبون
          </button>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto">
        {activeTab === 'agents' && <AgentsList />}
        {activeTab === 'orders' && <OrdersList />}
      </main>
    </div>
  );
}
