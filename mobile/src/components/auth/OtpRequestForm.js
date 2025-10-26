import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

const OtpRequestForm = ({ onSubmit, isLoading }) => {
  const [mobile, setMobile] = useState('');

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
        <Text style={{ fontSize: 24, fontWeight: '600', color: '#0f172a' }}>Mobile Login</Text>
        <Text style={{ marginTop: 4, fontSize: 14, color: '#64748b' }}>
          Enter your phone number to receive a one-time passcode.
        </Text>
      </View>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 14, fontWeight: '500', color: '#475569' }}>Mobile Number</Text>
        <TextInput
          value={mobile}
          onChangeText={setMobile}
          keyboardType="phone-pad"
          placeholder="e.g. +9779800000000"
          style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: '#cbd5f5',
            paddingVertical: 12,
            paddingHorizontal: 16,
            fontSize: 16,
            color: '#0f172a',
          }}
        />
      </View>
      <Pressable
        onPress={() => onSubmit(mobile)}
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
          <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>Send OTP</Text>
        )}
      </Pressable>
    </View>
  );
};

export default OtpRequestForm;
