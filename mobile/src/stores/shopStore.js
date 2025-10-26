import { create } from 'zustand';
import { fetchNearbyShops } from '../services/shopService';

const useShopStore = create((set) => ({
  shops: [],
  isLoading: false,
  error: '',
  fetchShops: async ({ latitude, longitude, radius }) => {
    try {
      set({ isLoading: true, error: '' });
      const shops = await fetchNearbyShops({ latitude, longitude, radius });
      set({ shops });
    } catch (err) {
      set({ error: err.response?.data?.message ?? 'Failed to load shops' });
    } finally {
      set({ isLoading: false });
    }
  },
}));

export default useShopStore;
