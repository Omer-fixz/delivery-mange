import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useAgentStore } from '../store/agentStore';

export default function DeliveryProofScreen({ route, navigation }: any) {
  const { orderId } = route.params;
  const { currentOrder, submitDeliveryProof, currentLocation } = useAgentStore();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handlePickImage = async () => {
    // استخدام react-native-image-picker
    // هذا مثال مبسط
    Alert.alert('اختر صورة', 'اختر من المعرض أو الكاميرا', [
      { text: 'إلغاء', onPress: () => {} },
      { text: 'الكاميرا', onPress: () => console.log('Open camera') },
      { text: 'المعرض', onPress: () => console.log('Open gallery') },
    ]);
  };

  const handleSubmit = async () => {
    if (!currentOrder || !currentLocation) {
      Alert.alert('خطأ', 'لم يتم الحصول على الموقع');
      return;
    }

    try {
      setLoading(true);
      await submitDeliveryProof(
        currentOrder.id,
        selectedImage || '',
        currentLocation
      );
      Alert.alert('نجح', 'تم تسليم الطلب بنجاح');
      navigation.navigate('Dashboard');
    } catch (error: any) {
      Alert.alert('خطأ', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!currentOrder) {
    return (
      <View style={styles.container}>
        <Text>جاري التحميل...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>إثبات التسليم</Text>
        <Text style={styles.subtitle}>أكمل عملية التسليم</Text>
      </View>

      {/* Order Summary */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>ملخص الطلب</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>المطعم:</Text>
          <Text style={styles.value}>{currentOrder.restaurantName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>المبلغ:</Text>
          <Text style={styles.value}>{currentOrder.amount} ج.س</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>عمولتك:</Text>
          <Text style={[styles.value, { color: '#4caf50' }]}>
            +{currentOrder.commission} ج.س
          </Text>
        </View>
      </View>

      {/* Image Upload */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>صورة الفاتورة أو الموقع (اختياري)</Text>
        
        {selectedImage ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: selectedImage }} style={styles.image} />
            <TouchableOpacity
              style={styles.removeImageButton}
              onPress={() => setSelectedImage(null)}
            >
              <Text style={styles.removeImageButtonText}>حذف الصورة</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={handlePickImage}
          >
            <Text style={styles.uploadButtonText}>📷 اختر صورة</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Location Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>معلومات الموقع</Text>
        {currentLocation ? (
          <>
            <View style={styles.infoRow}>
              <Text style={styles.label}>الخط الطول:</Text>
              <Text style={styles.value}>{currentLocation.lat.toFixed(6)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>خط العرض:</Text>
              <Text style={styles.value}>{currentLocation.lng.toFixed(6)}</Text>
            </View>
            <Text style={styles.locationNote}>
              ✓ تم تسجيل موقعك الحالي تلقائياً
            </Text>
          </>
        ) : (
          <Text style={styles.locationError}>
            ⚠️ لم يتم الحصول على الموقع. تأكد من تفعيل GPS
          </Text>
        )}
      </View>

      {/* Confirmation */}
      <View style={styles.card}>
        <Text style={styles.confirmationText}>
          بتأكيدك على التسليم، فإنك تؤكد أن الطلب تم تسليمه بنجاح للعميل.
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.submitButton]}
          onPress={handleSubmit}
          disabled={loading || !currentLocation}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.actionButtonText}>تأكيد التسليم</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.cancelButton]}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.actionButtonText}>إلغاء</Text>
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
  header: {
    backgroundColor: '#1b5e20',
    padding: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#c8e6c9',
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
  imageContainer: {
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  uploadButton: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#1b5e20',
    borderRadius: 8,
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButtonText: {
    fontSize: 16,
    color: '#1b5e20',
    fontWeight: '600',
  },
  removeImageButton: {
    backgroundColor: '#f44336',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  removeImageButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  locationNote: {
    fontSize: 12,
    color: '#4caf50',
    marginTop: 8,
    fontWeight: '500',
  },
  locationError: {
    fontSize: 12,
    color: '#f44336',
    marginTop: 8,
    fontWeight: '500',
  },
  confirmationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    textAlign: 'right',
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
  submitButton: {
    backgroundColor: '#4caf50',
  },
  cancelButton: {
    backgroundColor: '#999',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
