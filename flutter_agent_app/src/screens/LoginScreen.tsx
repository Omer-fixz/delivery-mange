import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { auth } from '../config/firebase';
import { signInWithPhoneNumber, RecaptchaVerifier } from 'firebase/auth';

export default function LoginScreen({ navigation }: any) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOTP, setShowOTP] = useState(false);
  const [verificationId, setVerificationId] = useState('');

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) {
      Alert.alert('خطأ', 'أدخل رقم هاتف صحيح');
      return;
    }

    try {
      setLoading(true);
      
      // إنشاء reCAPTCHA verifier
      const recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
      });

      // إرسال OTP
      const confirmationResult = await signInWithPhoneNumber(
        auth,
        `+249${phone}`, // رمز السودان
        recaptchaVerifier
      );

      setVerificationId(confirmationResult.verificationId);
      setShowOTP(true);
      Alert.alert('نجح', 'تم إرسال رمز التحقق');
    } catch (error: any) {
      Alert.alert('خطأ', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert('خطأ', 'أدخل رمز التحقق الصحيح');
      return;
    }

    try {
      setLoading(true);
      // التحقق من OTP
      // سيتم إكمال هذا بعد الحصول على confirmationResult
      console.log('Verifying OTP:', otp);
      navigation.navigate('Registration');
    } catch (error: any) {
      Alert.alert('خطأ', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>وصلني</Text>
        <Text style={styles.subtitle}>تطبيق المندوبين</Text>
      </View>

      {/* Form */}
      <View style={styles.form}>
        {!showOTP ? (
          <>
            <Text style={styles.label}>رقم الهاتف</Text>
            <View style={styles.phoneInputContainer}>
              <Text style={styles.countryCode}>+249</Text>
              <TextInput
                style={styles.phoneInput}
                placeholder="9xxxxxxxxx"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                editable={!loading}
              />
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleSendOTP}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>إرسال رمز التحقق</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.label}>رمز التحقق</Text>
            <TextInput
              style={styles.otpInput}
              placeholder="000000"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
              editable={!loading}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleVerifyOTP}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>تحقق</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowOTP(false)}>
              <Text style={styles.backLink}>العودة</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* reCAPTCHA Container */}
      <View id="recaptcha-container" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'right',
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 20,
    backgroundColor: '#fafafa',
  },
  countryCode: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    textAlign: 'right',
  },
  otpInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    marginBottom: 20,
    textAlign: 'center',
    letterSpacing: 8,
    backgroundColor: '#fafafa',
  },
  button: {
    backgroundColor: '#1b5e20',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backLink: {
    color: '#1b5e20',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
});
