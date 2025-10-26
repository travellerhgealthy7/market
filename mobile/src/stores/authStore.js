import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist } from 'zustand/middleware';
import { setAuthToken } from '../services/httpClient';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      initializeFromStorage: () => {
        const { token } = get();
        setAuthToken(token);
        if (token) {
          set({ isAuthenticated: true });
        }
      },
      login: ({ token, user }) => {
        set({ token, user, isAuthenticated: true });
        setAuthToken(token);
      },
      logout: () => {
        set({ token: null, user: null, isAuthenticated: false });
        setAuthToken(null);
      },
      updateUser: (updatedUser) => set({ user: updatedUser }),
    }),
    {
      name: 'shopease-mobile-auth',
      getStorage: () => AsyncStorage,
      partialize: (state) => ({ token: state.token, user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export default useAuthStore;
