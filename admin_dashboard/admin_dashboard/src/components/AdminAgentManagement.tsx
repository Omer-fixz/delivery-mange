'use client';

import { useState } from 'react';
import { httpsCallable, functions } from '@/lib/firebase';
import { toast } from 'react-hot-toast';

interface Agent {
  id: string;
  name: string;
  phone: string;
  status: 'active' | 'suspended' | 'deleted' | 'pending';
  createdAt: any;
}

interface AdminAgentManagementProps {
  agent: Agent;
  onActionComplete?: () => void;
}

export default function AdminAgentManagement({
  agent,
  onActionComplete,
}: AdminAgentManagementProps) {
  const [loading, setLoading] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  /**
   * استدعاء Cloud Function
   */
  const callCloudFunction = async (
    functionName: string,
    params: any
  ): Promise<any> => {
    try {
      const callable = httpsCallable(functions, functionName);
      const result = await callable(params);
      return result.data;
    } catch (error: any) {
      console.error(`Error calling ${functionName}:`, error);
      throw error;
    }
  };

  /**
   * إيقاف المندوب
   */
  const handleSuspendAgent = async () => {
    if (!window.confirm(`هل تريد إيقاف المندوب ${agent.name}؟`)) {
      return;
    }

    try {
      setLoading(true);
      setActionInProgress('suspend');

      const response = await callCloudFunction('suspendAgent', {
        agentId: agent.id,
      });

      if (response.success) {
        toast.success(`تم إيقاف المندوب ${agent.name} بنجاح`);
        onActionComplete?.();
      }
    } catch (error: any) {
      console.error('Error suspending agent:', error);

      let errorMessage = 'حدث خطأ أثناء إيقاف المندوب';

      if (error.code === 'permission-denied') {
        errorMessage = 'ليس لديك صلاحيات كافية';
      } else if (error.code === 'not-found') {
        errorMessage = 'المندوب غير موجود';
      } else if (error.code === 'failed-precondition') {
        errorMessage = error.message || 'لا يمكن إيقاف هذا المندوب';
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
      setActionInProgress(null);
    }
  };

  /**
   * إعادة تشغيل المندوب
   */
  const handleActivateAgent = async () => {
    if (!window.confirm(`هل تريد إعادة تشغيل حساب ${agent.name}؟`)) {
      return;
    }

    try {
      setLoading(true);
      setActionInProgress('activate');

      const response = await callCloudFunction('activateAgent', {
        agentId: agent.id,
      });

      if (response.success) {
        toast.success(`تم إعادة تشغيل حساب ${agent.name} بنجاح`);
        onActionComplete?.();
      }
    } catch (error: any) {
      console.error('Error activating agent:', error);

      let errorMessage = 'حدث خطأ أثناء إعادة التشغيل';

      if (error.code === 'permission-denied') {
        errorMessage = 'ليس لديك صلاحيات كافية';
      } else if (error.code === 'not-found') {
        errorMessage = 'المندوب غير موجود';
      } else if (error.code === 'failed-precondition') {
        errorMessage = error.message || 'لا يمكن إعادة تشغيل هذا المندوب';
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
      setActionInProgress(null);
    }
  };

  /**
   * حذف المندوب
   */
  const handleDeleteAgent = async () => {
    if (
      !window.confirm(
        `هل تريد حذف المندوب ${agent.name}؟ هذه العملية لا يمكن التراجع عنها.`
      )
    ) {
      return;
    }

    try {
      setLoading(true);
      setActionInProgress('delete');

      const response = await callCloudFunction('softDeleteAgent', {
        agentId: agent.id,
        reason: 'حذف من قبل Admin',
      });

      if (response.success) {
        toast.success(`تم حذف المندوب ${agent.name} بنجاح`);
        onActionComplete?.();
      }
    } catch (error: any) {
      console.error('Error deleting agent:', error);

      let errorMessage = 'حدث خطأ أثناء حذف المندوب';

      if (error.code === 'permission-denied') {
        errorMessage = 'ليس لديك صلاحيات كافية';
      } else if (error.code === 'not-found') {
        errorMessage = 'المندوب غير موجود';
      } else if (error.code === 'failed-precondition') {
        errorMessage = error.message || 'لا يمكن حذف هذا المندوب';
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
      setActionInProgress(null);
    }
  };

  const getStatusBadge = () => {
    const badges: Record<string, { bg: string; text: string; label: string }> = {
      active: { bg: 'bg-green-100', text: 'text-green-800', label: 'نشط' },
      suspended: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'موقوف' },
      deleted: { bg: 'bg-red-100', text: 'text-red-800', label: 'محذوف' },
      pending: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'قيد الانتظار' },
    };
    const badge = badges[agent.status] || badges.pending;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow border border-gray-200">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-right mb-2">{agent.name}</h3>
        <p className="text-gray-600 text-right mb-3">{agent.phone}</p>
        <div className="flex justify-end items-center gap-2">
          <span className="text-sm text-gray-600">الحالة:</span>
          {getStatusBadge()}
        </div>
      </div>

      {/* الأزرار */}
      <div className="space-y-2">
        {/* زر الإيقاف */}
        {agent.status === 'active' && (
          <button
            onClick={handleSuspendAgent}
            disabled={loading || actionInProgress === 'suspend'}
            className="w-full px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {actionInProgress === 'suspend' ? 'جاري الإيقاف...' : 'إيقاف المندوب'}
          </button>
        )}

        {/* زر إعادة التشغيل */}
        {agent.status === 'suspended' && (
          <button
            onClick={handleActivateAgent}
            disabled={loading || actionInProgress === 'activate'}
            className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {actionInProgress === 'activate' ? 'جاري إعادة التشغيل...' : 'إعادة تشغيل'}
          </button>
        )}

        {/* زر الحذف */}
        {agent.status !== 'deleted' && (
          <button
            onClick={handleDeleteAgent}
            disabled={loading || actionInProgress === 'delete'}
            className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {actionInProgress === 'delete' ? 'جاري الحذف...' : 'حذف المندوب'}
          </button>
        )}
      </div>

      {/* رسالة عند الحذف */}
      {agent.status === 'deleted' && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-right">
          <p className="text-red-800 text-sm">تم حذف هذا المندوب</p>
        </div>
      )}
    </div>
  );
}
