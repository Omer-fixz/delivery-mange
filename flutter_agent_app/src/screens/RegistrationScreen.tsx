import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, Card, RadioButton, Avatar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';

const RegistrationScreen: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    photoURL: '',
    idPhotoURL: '',
    vehicleType: '',
    area: '',
  });
  const [loading, setLoading] = useState(false);

  const { user, updateProfile } = useAuth();
  const navigation = useNavigation();

  const pickImage = async (type: 'photo' | 'id') => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('خطأ', 'يجب السماح بالوصول إلى الصور');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      const field = type === 'photo' ? 'photoURL' : 'idPhotoURL';
      setFormData(prev => ({
        ...prev,
        [field]: result.assets[0].uri,
      }));
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.vehicleType || !formData.area) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    if (!formData.photoURL || !formData.idPhotoURL) {
      Alert.alert('خطأ', 'يرجى رفع الصور المطلوبة');
      return;
    }

    setLoading(true);
    try {
      // Here you would upload images to Cloudinary and get URLs
      // For now, we'll use placeholder URLs
      const cloudinaryPhotoURL = formData.photoURL; // Replace with actual upload
      const cloudinaryIdPhotoURL = formData.idPhotoURL; // Replace with actual upload

      await updateProfile({
        name: formData.name,
        photoURL: cloudinaryPhotoURL,
        idPhotoURL: cloudinaryIdPhotoURL,
        vehicleType: formData.vehicleType,
        area: formData.area,
        status: 'pending', // Wait for admin approval
        escrowBalance: 0,
        isAgent: true,
      });

      Alert.alert(
        'تم التسجيل بنجاح',
        'سيتم مراجعة طلبك من قبل الإدارة. ستتلقى إشعاراً عند الموافقة.',
        [
          {
            text: 'موافق',
            onPress: () => navigation.navigate('Dashboard' as never),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل في حفظ البيانات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.title}>إكمال التسجيل</Text>
          <Text style={styles.subtitle}>يرجى ملء البيانات التالية</Text>

          <TextInput
            label="الاسم الكامل"
            value={formData.name}
            onChangeText={(value) => setFormData(prev => ({ ...prev, name: value }))}
            style={styles.input}
            right={<TextInput.Icon icon="account" />}
          />

          <Text style={styles.sectionTitle}>الصورة الشخصية</Text>
          <View style={styles.imageSection}>
            {formData.photoURL ? (
              <Avatar.Image size={80} source={{ uri: formData.photoURL }} />
            ) : (
              <Avatar.Icon size={80} icon="camera" />
            )}
            <Button
              mode="outlined"
              onPress={() => pickImage('photo')}
              style={styles.imageButton}
            >
              اختر صورة
            </Button>
          </View>

          <Text style={styles.sectionTitle}>صورة الهوية</Text>
          <View style={styles.imageSection}>
            {formData.idPhotoURL ? (
              <Avatar.Image size={80} source={{ uri: formData.idPhotoURL }} />
            ) : (
              <Avatar.Icon size={80} icon="card-account-details" />
            )}
            <Button
              mode="outlined"
              onPress={() => pickImage('id')}
              style={styles.imageButton}
            >
              اختر صورة الهوية
            </Button>
          </View>

          <Text style={styles.sectionTitle}>نوع المركبة</Text>
          <RadioButton.Group
            onValueChange={(value) => setFormData(prev => ({ ...prev, vehicleType: value }))}
            value={formData.vehicleType}
          >
            <View style={styles.radioOption}>
              <RadioButton value="motorcycle" />
              <Text>دراجة نارية</Text>
            </View>
            <View style={styles.radioOption}>
              <RadioButton value="car" />
              <Text>سيارة</Text>
            </View>
            <View style={styles.radioOption}>
              <RadioButton value="truck" />
              <Text>شاحنة صغيرة</Text>
            </View>
          </RadioButton.Group>

          <TextInput
            label="المنطقة"
            value={formData.area}
            onChangeText={(value) => setFormData(prev => ({ ...prev, area: value }))}
            placeholder="مثال: الخرطوم، بحري، أم درمان"
            style={styles.input}
            right={<TextInput.Icon icon="map-marker" />}
          />

          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
            style={styles.submitButton}
            buttonColor="#2E7D32"
          >
            إرسال الطلب
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#2E7D32',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
  },
  input: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    color: '#2E7D32',
  },
  imageSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  imageButton: {
    marginLeft: 16,
    flex: 1,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  submitButton: {
    marginTop: 24,
  },
});

export default RegistrationScreen;
