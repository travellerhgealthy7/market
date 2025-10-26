import { useState } from 'react';
import { requestOtp, verifyOtp } from '../services/authService';
import useAuthStore from '../stores/authStore';

const useOtpFlow = () => {
  const [step, setStep] = useState('request');
  const [mobile, setMobile] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const login = useAuthStore((state) => state.login);

  const handleRequestOtp = async (mobileNumber) => {
    try {
      setIsLoading(true);
      setError('');
      const response = await requestOtp(mobileNumber);
      setMessage(response.message ?? 'OTP sent successfully');
      setMobile(mobileNumber);
      setStep('verify');
    } catch (err) {
      setError(err.response?.data?.message ?? 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (otp) => {
    try {
      setIsLoading(true);
      setError('');
      const response = await verifyOtp({ mobile, otp });
      login({ token: response.token, user: response.user });
      setStep('completed');
    } catch (err) {
      setError(err.response?.data?.message ?? 'Failed to verify OTP');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    step,
    mobile,
    isLoading,
    message,
    error,
    requestOtp: handleRequestOtp,
    verifyOtp: handleVerifyOtp,
  };
};

export default useOtpFlow;
