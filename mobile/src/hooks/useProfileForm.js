import { useState } from 'react';
import { updateProfile } from '../services/authService';
import useAuthStore from '../stores/authStore';

const useProfileForm = () => {
  const { user, updateUser } = useAuthStore((state) => ({
    user: state.user,
    updateUser: state.updateUser,
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submitProfile = async (payload, onSuccess) => {
    try {
      setIsSubmitting(true);
      setError('');
      setSuccess('');
      const updatedUser = await updateProfile(payload);
      updateUser(updatedUser);
      setSuccess('Profile updated successfully!');
      if (onSuccess) {
        onSuccess(updatedUser);
      }
    } catch (err) {
      setError(err.response?.data?.message ?? 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    user,
    submitProfile,
    isSubmitting,
    error,
    success,
  };
};

export default useProfileForm;
