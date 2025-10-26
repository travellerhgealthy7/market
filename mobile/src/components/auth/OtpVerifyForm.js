import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

const OtpVerifyForm = ({ onSubmit, isLoading, mobile, onResend }) => {
  const [otp, setOtp] = useState('');

  return (
    <View
      style={{
        width: '100%',
        gap: 16,
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 16,
        shadowColor: '#1d4ed8',
        shadowOpacity: 0.15,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 12 },
      }}
    >
      <View>
        <Text style={{ fontSize: 24, fontWeight: '600', color: '#0f172a' }}>Verify OTP</Text>
        <Text style={{ marginTop: 4, fontSize: 14, color: '#64748b' }}>
          Enter the 6-digit code sent to {mobile}.
        </Text>
      </View>
      <TextInput
        value={otp}
        onChangeText={setOtp}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="••••••"
        style={{
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#cbd5f5',
          paddingVertical: 12,
          textAlign: 'center',
          letterSpacing: 12,
          fontSize: 20,
          fontWeight: '600',
          color: '#0f172a',
        }}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Pressable onPress={onResend}>
          <Text style={{ color: '#5a68ff', fontWeight: '600' }}>Resend code</Text>
        </Pressable>
        <Text style={{ fontSize: 12, color: '#64748b' }}>Expires in 5 minutes</Text>
      </View>
      <Pressable
        onPress={() => onSubmit(otp)}
        disabled={isLoading}
        style={{
          backgroundColor: '#5a68ff',
          paddingVertical: 12,
          borderRadius: 12,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>Verify & Continue</Text>
        )}
      </Pressable>
    </View>
  );
};

export default OtpVerifyForm;
