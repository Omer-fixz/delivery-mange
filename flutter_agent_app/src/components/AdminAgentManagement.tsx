import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { FirebaseFunctions } from '@react-native-firebase/functions';
import functions from '@react-native-firebase/functions';

interface Agent {
  id: string;
  name: string;
  phone: string;
  status: 'active' | 'suspended' | 'deleted' | 'pending';
  createdAt: any;
}

interface AgentManagementProps {
  agent: Agent;
  onActionComplete?: () => void;
}

export default function AdminAgentManagement({
  agent,
  onActionComplete,
}: AgentManagementProps) {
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
      const callable = functions().httpsCallable(functionName);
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
    Alert.alert(
      'تأكيد الإيقاف',
      `هل تريد إيقاف المندوب ${agent.name}؟`,
      [
        {
          text: 'إلغاء',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'إيقاف',
          onPress: async () => {
            try {
              setLoading(true);
              setActionInProgress('suspend');

              const response = await callCloudFunction('suspendAgent', {
                agentId: agent.id,
              });

              if (response.success) {
                Alert.alert(
                  'نجح',
                  `تم إيقاف المندوب ${agent.name} بنجاح`,
                  [
                    {
                      text: 'حسناً',
                      onPress: () => {
                        onActionComplete?.();
                      },
                    },
                  ]
                );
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

              Alert.alert('خطأ', errorMessage);
            } finally {
              setLoading(false);
              setActionInProgress(null);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  /**
   * إعادة تشغيل المندوب
   */
  const handleActivateAgent = async () => {
    Alert.alert(
      'تأكيد إعادة التشغيل',
      `هل تريد إعادة تشغيل حساب ${agent.name}؟`,
      [
        {
          text: 'إلغاء',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'إعادة تشغيل',
          onPress: async () => {
            try {
              setLoading(true);
              setActionInProgress('activate');

              const response = await callCloudFunction('activateAgent', {
                agentId: agent.id,
              });

              if (response.success) {
                Alert.alert(
                  'نجح',
                  `تم إعادة تشغيل حساب ${agent.name} بنجاح`,
                  [
                    {
                      text: 'حسناً',
                      onPress: () => {
                        onActionComplete?.();
                      },
                    },
                  ]
                );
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

              Alert.alert('خطأ', errorMessage);
            } finally {
              setLoading(false);
              setActionInProgress(null);
            }
          },
          style: 'default',
        },
      ]
    );
  };

  /**
   * حذف المندوب
   */
  const handleDeleteAgent = async () => {
    Alert.alert(
      'تأكيد الحذف',
      `هل تريد حذف المندوب ${agent.name}؟ هذه العملية لا يمكن التراجع عنها.`,
      [
        {
          text: 'إلغاء',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'حذف',
          onPress: async () => {
            try {
              setLoading(true);
              setActionInProgress('delete');

              const response = await callCloudFunction('softDeleteAgent', {
                agentId: agent.id,
                reason: 'حذف من قبل Admin',
              });

              if (response.success) {
                Alert.alert(
                  'نجح',
                  `تم حذف المندوب ${agent.name} بنجاح`,
                  [
                    {
                      text: 'حسناً',
                      onPress: () => {
                        onActionComplete?.();
                      },
                    },
                  ]
                );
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

              Alert.alert('خطأ', errorMessage);
            } finally {
              setLoading(false);
              setActionInProgress(null);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>إدارة المندوب</Text>
      <Text style={styles.agentName}>{agent.name}</Text>
      <Text style={styles.agentPhone}>{agent.phone}</Text>

      {/* حالة المندوب */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>الحالة الحالية:</Text>
        <Text
          style={[
            styles.statusBadge,
            agent.status === 'active' && styles.statusActive,
            agent.status === 'suspended' && styles.statusSuspended,
            agent.status === 'deleted' && styles.statusDeleted,
          ]}
        >
          {agent.status === 'active' && 'نشط'}
          {agent.status === 'suspended' && 'موقوف'}
          {agent.status === 'deleted' && 'محذوف'}
          {agent.status === 'pending' && 'قيد الانتظار'}
        </Text>
      </View>

      {/* الأزرار */}
      <View style={styles.buttonsContainer}>
        {/* زر الإيقاف */}
        {agent.status === 'active' && (
          <TouchableOpacity
            style={[
              styles.button,
              styles.suspendButton,
              (loading || actionInProgress === 'suspend') && styles.buttonDisabled,
            ]}
            onPress={handleSuspendAgent}
            disabled={loading || actionInProgress === 'suspend'}
          >
            {actionInProgress === 'suspend' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>إيقاف المندوب</Text>
            )}
          </TouchableOpacity>
        )}

        {/* زر إعادة التشغيل */}
        {agent.status === 'suspended' && (
          <TouchableOpacity
            style={[
              styles.button,
              styles.activateButton,
              (loading || actionInProgress === 'activate') && styles.buttonDisabled,
            ]}
            onPress={handleActivateAgent}
            disabled={loading || actionInProgress === 'activate'}
          >
            {actionInProgress === 'activate' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>إعادة تشغيل</Text>
            )}
          </TouchableOpacity>
        )}

        {/* زر الحذف */}
        {agent.status !== 'deleted' && (
          <TouchableOpacity
            style={[
              styles.button,
              styles.deleteButton,
              (loading || actionInProgress === 'delete') && styles.buttonDisabled,
            ]}
            onPress={handleDeleteAgent}
            disabled={loading || actionInProgress === 'delete'}
          >
            {actionInProgress === 'delete' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>حذف المندوب</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* رسالة عند الحذف */}
      {agent.status === 'deleted' && (
        <View style={styles.deletedMessage}>
          <Text style={styles.deletedText}>تم حذف هذا المندوب</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginVertical: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'right',
  },
  agentName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'right',
  },
  agentPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    textAlign: 'right',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusLabel: {
    fontSize: 14,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    fontSize: 12,
    fontWeight: '600',
  },
  statusActive: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  statusSuspended: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  statusDeleted: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
  },
  buttonsContainer: {
    gap: 8,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  suspendButton: {
    backgroundColor: '#ffc107',
  },
  activateButton: {
    backgroundColor: '#28a745',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  deletedMessage: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f8d7da',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#721c24',
  },
  deletedText: {
    color: '#721c24',
    fontSize: 14,
    textAlign: 'right',
  },
});
