import { View, Text, SafeAreaView, ScrollView } from 'react-native';
import { useEffect } from 'react';
import OtpRequestForm from '../components/auth/OtpRequestForm';
import OtpVerifyForm from '../components/auth/OtpVerifyForm';
import useOtpFlow from '../hooks/useOtpFlow';
import useAuthStore from '../stores/authStore';

const LoginScreen = ({ navigation }) => {
  const { step, isLoading, error, message, requestOtp, verifyOtp, mobile } = useOtpFlow();
  const { isAuthenticated, user } = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    user: state.user,
  }));

  useEffect(() => {
    if (isAuthenticated && user) {
      navigation.reset({
        index: 0,
        routes: [{ name: user.isProfileComplete ? 'Shops' : 'Profile' }],
      });
    }
  }, [isAuthenticated, user, navigation]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: 'center', gap: 24 }}>
        <View style={{ gap: 12 }}>
          <Text style={{ fontSize: 32, fontWeight: '700', color: '#0f172a' }}>ShopEase</Text>
          <Text style={{ fontSize: 16, color: '#64748b' }}>
            Sign in with your mobile number to discover nearby pasals, virtual try-on options, and flexible delivery plans.
          </Text>
        </View>
        {message ? (
          <View style={{ backgroundColor: '#dcfce7', padding: 12, borderRadius: 12 }}>
            <Text style={{ color: '#166534' }}>{message}</Text>
          </View>
        ) : null}
        {error ? (
          <View style={{ backgroundColor: '#fee2e2', padding: 12, borderRadius: 12 }}>
            <Text style={{ color: '#991b1b' }}>{error}</Text>
          </View>
        ) : null}
        {step === 'verify' ? (
          <OtpVerifyForm isLoading={isLoading} mobile={mobile} onSubmit={verifyOtp} onResend={() => requestOtp(mobile)} />
        ) : (
          <OtpRequestForm isLoading={isLoading} onSubmit={requestOtp} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default LoginScreen;
