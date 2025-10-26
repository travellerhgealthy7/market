import httpClient from './httpClient';

export const requestOtp = async (mobile) => {
  const response = await httpClient.post('/auth/send-otp', { mobile });
  return response.data;
};

export const verifyOtp = async ({ mobile, otp }) => {
  const response = await httpClient.post('/auth/verify-otp', { mobile, otp });
  return response.data;
};

export const updateProfile = async ({ userType, profile }) => {
  const response = await httpClient.post('/auth/update-profile', {
    userType,
    profile,
  });

  return response.data.user;
};
