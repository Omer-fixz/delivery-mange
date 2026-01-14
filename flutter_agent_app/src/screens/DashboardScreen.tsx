import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAgentStore } from '../store/agentStore';

export default function DashboardScreen({ navigation }: any) {
  const {
    currentAgent,
    isOnline,
    setIsOnline,
    currentOrder,
    pendingOrders,
    completedOrders,
    transactions,
  } = useAgentStore();

  const [loading, setLoading] = useState(false);

  const handleToggleOnline = async (value: boolean) => {
    try {
      setLoading(true);
      setIsOnline(value);
      // تحديث الحالة في Firestore
      console.log('Agent status:', value ? 'متاح' : 'غير متاح');
    } catch (error) {
      Alert.alert('خطأ', 'فشل تحديث الحالة');
    } finally {
      setLoading(false);
    }
  };

  if (!currentAgent) {
    return (
      <View style={styles.container}>
        <Text>جاري التحميل...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.agentName}>{currentAgent.name}</Text>
            <Text style={styles.agentPhone}>{currentAgent.phone}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              isOnline ? styles.statusOnline : styles.statusOffline,
            ]}
          >
            <Text style={styles.statusText}>
              {isOnline ? 'متاح' : 'غير متاح'}
            </Text>
          </View>
        </View>

        {/* Toggle Online Status */}
        <View style={styles.toggleContainer}>
          <Text style={styles.toggleLabel}>
            {isOnline ? 'أنت متاح لاستقبال الطلبات' : 'أنت غير متاح'}
          </Text>
          <Switch
            value={isOnline}
            onValueChange={handleToggleOnline}
            disabled={loading}
            trackColor={{ false: '#ccc', true: '#81c784' }}
            thumbColor={isOnline ? '#1b5e20' : '#999'}
          />
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{completedOrders.length}</Text>
          <Text style={styles.statLabel}>الطلبات اليوم</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{currentAgent.balance}</Text>
          <Text style={styles.statLabel}>الرصيد (ج.س)</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{currentAgent.rating.toFixed(1)}</Text>
          <Text style={styles.statLabel}>التقييم</Text>
        </View>
      </View>

      {/* Current Order */}
      {currentOrder && (
        <View style={styles.currentOrderCard}>
          <Text style={styles.sectionTitle}>الطلب الحالي</Text>
          <View style={styles.orderDetails}>
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>المطعم:</Text>
              <Text style={styles.orderValue}>{currentOrder.restaurantName}</Text>
            </View>
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>المبلغ:</Text>
              <Text style={styles.orderValue}>{currentOrder.amount} ج.س</Text>
            </View>
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>عمولتك:</Text>
              <Text style={styles.orderValue}>{currentOrder.commission} ج.س</Text>
            </View>
            <View style={styles.orderRow}>
              <Text style={styles.orderLabel}>الحالة:</Text>
              <Text style={styles.orderValue}>{currentOrder.status}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.viewOrderButton}
            onPress={() => navigation.navigate('OrderDetails', { orderId: currentOrder.id })}
          >
            <Text style={styles.viewOrderButtonText}>عرض التفاصيل</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Pending Orders */}
      {pendingOrders.length > 0 && (
        <View style={styles.pendingOrdersCard}>
          <Text style={styles.sectionTitle}>
            طلبات قيد الانتظار ({pendingOrders.length})
          </Text>
          {pendingOrders.slice(0, 3).map((order) => (
            <TouchableOpacity
              key={order.id}
              style={styles.pendingOrderItem}
              onPress={() => navigation.navigate('OrderDetails', { orderId: order.id })}
            >
              <View>
                <Text style={styles.pendingOrderName}>{order.restaurantName}</Text>
                <Text style={styles.pendingOrderAmount}>{order.amount} ج.س</Text>
              </View>
              <Text style={styles.pendingOrderTime}>
                {Math.round((order.expiresAt || 0 - Date.now()) / 1000)}ث
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Recent Transactions */}
      {transactions.length > 0 && (
        <View style={styles.transactionsCard}>
          <Text style={styles.sectionTitle}>آخر العمليات</Text>
          {transactions.slice(0, 5).map((transaction) => (
            <View key={transaction.id} style={styles.transactionItem}>
              <View>
                <Text style={styles.transactionDesc}>{transaction.description}</Text>
                <Text style={styles.transactionTime}>
                  {new Date(transaction.createdAt).toLocaleTimeString('ar-SA')}
                </Text>
              </View>
              <Text
                style={[
                  styles.transactionAmount,
                  transaction.type === 'credit'
                    ? styles.creditAmount
                    : styles.debitAmount,
                ]}
              >
                {transaction.type === 'credit' ? '+' : '-'}{transaction.amount}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.actionButtonText}>الملف الشخصي</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('History')}
        >
          <Text style={styles.actionButtonText}>السجل</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerCard: {
    backgroundColor: '#1b5e20',
    padding: 20,
    paddingTop: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  agentName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  agentPhone: {
    fontSize: 14,
    color: '#c8e6c9',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusOnline: {
    backgroundColor: '#4caf50',
  },
  statusOffline: {
    backgroundColor: '#f44336',
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  toggleLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  currentOrderCard: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 8,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  orderDetails: {
    marginBottom: 12,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  orderLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  orderValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  viewOrderButton: {
    backgroundColor: '#1b5e20',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  viewOrderButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  pendingOrdersCard: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 8,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  pendingOrderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  pendingOrderName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  pendingOrderAmount: {
    fontSize: 12,
    color: '#666',
  },
  pendingOrderTime: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ff9800',
  },
  transactionsCard: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 8,
    padding: 16,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  transactionDesc: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginBottom: 4,
  },
  transactionTime: {
    fontSize: 12,
    color: '#999',
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  creditAmount: {
    color: '#4caf50',
  },
  debitAmount: {
    color: '#f44336',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 12,
    gap: 10,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#1b5e20',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
