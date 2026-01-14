'use client';

import { useEffect, useState } from 'react';
import { useAdminStore, Agent } from '@/store/adminStore';

export default function AgentsList() {
  const { agents, setAgents, setSelectedAgent } = useAdminStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/agents');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setAgents(data);
    } catch (err) {
      console.error('Error fetching agents:', err);
      setError('فشل تحميل المندوبين');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (agentId: string) => {
    try {
      const response = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId, action: 'approve' }),
      });
      if (response.ok) {
        fetchAgents();
      }
    } catch (error) {
      console.error('Error approving agent:', error);
    }
  };

  const handleSuspend = async (agentId: string) => {
    try {
      const response = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId, action: 'suspend' }),
      });
      if (response.ok) {
        fetchAgents();
      }
    } catch (error) {
      console.error('Error suspending agent:', error);
    }
  };

  if (loading) {
    return <div className="p-4 text-center">جاري التحميل...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4 text-right">المندوبون</h2>
      
      <div className="space-y-4">
        {agents.map((agent: Agent) => (
          <div
            key={agent.id}
            className="bg-white p-4 rounded-lg border border-gray-200 cursor-pointer hover:shadow-lg transition"
            onClick={() => setSelectedAgent(agent)}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1 text-right">
                <h3 className="font-bold text-lg">{agent.name}</h3>
                <p className="text-gray-600">{agent.phone}</p>
                <p className="text-sm text-gray-500">{agent.area}</p>
                <p className="text-sm mt-2">
                  <span className="font-semibold">الرصيد:</span> {agent.balance} ج.س
                </p>
              </div>
              
              <div className="flex flex-col gap-2">
                <span
                  className={`px-3 py-1 rounded text-white text-sm font-semibold ${
                    agent.status === 'active'
                      ? 'bg-green-600'
                      : agent.status === 'pending'
                      ? 'bg-yellow-600'
                      : 'bg-red-600'
                  }`}
                >
                  {agent.status === 'active'
                    ? 'نشط'
                    : agent.status === 'pending'
                    ? 'قيد المراجعة'
                    : 'موقوف'}
                </span>
                
                {agent.status === 'pending' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApprove(agent.id);
                    }}
                    className="bg-green-600 text-white px-3 py-1 rounded text-sm font-semibold hover:bg-green-700"
                  >
                    موافقة
                  </button>
                )}
                
                {agent.status === 'active' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSuspend(agent.id);
                    }}
                    className="bg-red-600 text-white px-3 py-1 rounded text-sm font-semibold hover:bg-red-700"
                  >
                    إيقاف
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
