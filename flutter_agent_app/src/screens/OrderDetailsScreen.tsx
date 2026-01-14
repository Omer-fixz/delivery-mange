import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Linking,
  Image,
} from 'react-native';
import { useAgentStore } from '../store/agentStore';

export default function OrderDetailsScreen({ route, navigation }: any) {
  const { orderId } = route.params;
  const { currentOrder, acceptOrder, updateOrderStatus, submitDeliveryProof } = useAgentStore();
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);

  // عداد الوقت المتبقي (20 ثانية)
  useEffect(() => {
    if (!currentOrder || currentOrder.status !== 'pending') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentOrder]);

  const handleAcceptOrder = async () => {
    if (!currentOrder) return;

    try {
      setLoading(true);
      await acceptOrder(currentOrder);
      Alert.alert('نجح', 'تم قبول الطلب');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('خطأ', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRejectOrder = async () => {
    if (!currentOrder) return;

    Alert.alert('تأكيد', 'هل تريد رفض هذا الطلب؟', [
      { text: 'إلغاء', onPress: () => {} },
      {
        text: 'رفض',
        onPress: async () => {
          try {
            setLoading(true);
            // رفض الطلب
            console.log('Rejecting order:', currentOrder.id);
            navigation.goBack();
          } catch (error: any) {
            Alert.alert('خطأ', error.message);
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleUpdateStatus = async (status: string) => {
    if (!currentOrder) return;

    try {
      setLoading(true);
      await updateOrderStatus(currentOrder.id, status as any);
      Alert.alert('نجح', 'تم تحديث حالة الطلب');
    } catch (error: any) {
      Alert.alert('خطأ', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCallCustomer = () => {
    // استدعاء العميل
    Linking.openURL('tel:+249XXXXXXXXX');
  };

  const handleCallRestaurant = () => {
    // استدعاء المطعم
    Linking.openURL('tel:+249XXXXXXXXX');
  };

  const handleSubmitDelivery = () => {
    navigation.navigate('DeliveryProof', { orderId: currentOrder?.id });
  };

  if (!currentOrder) {
    return (
      <View style={styles.container}>
        <Text>جاري التحميل...</Text>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: '#ff9800',
      accepted: '#2196f3',
      picked: '#9c27b0',
      delivered: '#4caf50',
      cancelled: '#f44336',
    };
    return colors[status] || '#999';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'قيد الانتظار',
      accepted: 'مقبول',
      picked: 'تم الاستلام',
      delivered: 'تم التسليم',
      cancelled: 'ملغى',
    };
    return labels[status] || status;
  };

  return (
    <ScrollView style={styles.container}>
      {/* Status Header */}
      <View style={[styles.statusHeader, { backgroundColor: getStatusColor(currentOrder.status) }]}>
        <Text style={styles.statusLabel}>{getStatusLabel(currentOrder.status)}</Text>
        {currentOrder.status === 'pending' && (
          <Text style={styles.timeLeft}>
            {timeLeft > 0 ? `${timeLeft} ثانية` : 'انتهت الصلاحية'}
          </Text>
        )}
      </View>

      {/* Restaurant Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>معلومات المطعم</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>المطعم:</Text>
          <Text style={styles.value}>{currentOrder.restaurantName}</Text>
        </View>
        <TouchableOpacity style={styles.callButton} onPress={handleCallRestaurant}>
          <Text style={styles.callButtonText}>اتصل بالمطعم</Text>
        </TouchableOpacity>
      </View>

      {/* Order Details */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>تفاصيل الطلب</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>المبلغ:</Text>
          <Text style={styles.value}>{currentOrder.amount} ج.س</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>عمولتك:</Text>
          <Text style={[styles.value, { color: '#4caf50', fontWeight: 'bold' }]}>
            +{currentOrder.commission} ج.س
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>صافي المبلغ:</Text>
          <Text style={styles.value}>{currentOrder.amount - currentOrder.commission} ج.س</Text>
        </View>
      </View>

      {/* Locations */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>المواقع</Text>
        <View style={styles.locationItem}>
          <Text style={styles.locationLabel}>📍 الاستلام من:</Text>
          <Text style={styles.locationValue}>{currentOrder.pickupLocation}</Text>
        </View>
        <View style={styles.locationItem}>
          <Text style={styles.locationLabel}>📍 التسليم إلى:</Text>
          <Text style={styles.locationValue}>{currentOrder.deliveryLocation}</Text>
        </View>
      </View>

      {/* Customer Contact */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>العميل</Text>
        <TouchableOpacity style={styles.callButton} onPress={handleCallCustomer}>
          <Text style={styles.callButtonText}>اتصل بالعميل</Text>
        </TouchableOpacity>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        {currentOrder.status === 'pending' && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={handleAcceptOrder}
              disabled={loading || timeLeft === 0}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.actionButtonText}>قبول الطلب</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={handleRejectOrder}
              disabled={loading}
            >
              <Text style={styles.actionButtonText}>رفض</Text>
            </TouchableOpacity>
          </>
        )}

        {currentOrder.status === 'accepted' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={() => handleUpdateStatus('picked')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.actionButtonText}>تم الاستلام من المطعم</Text>
            )}
          </TouchableOpacity>
        )}

        {currentOrder.status === 'picked' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={handleSubmitDelivery}
            disabled={loading}
          >
            <Text style={styles.actionButtonText}>تم التسليم</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statusHeader: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusLabel: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  timeLeft: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  card: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  callButton: {
    backgroundColor: '#1b5e20',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 12,
  },
  callButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  locationItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  locationLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    marginBottom: 4,
  },
  locationValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  actionContainer: {
    padding: 12,
    gap: 10,
    marginBottom: 20,
  },
  actionButton: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#4caf50',
  },
  rejectButton: {
    backgroundColor: '#f44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
