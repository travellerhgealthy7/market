import { SafeAreaView, ScrollView, Text, View, ActivityIndicator } from 'react-native';
import { useEffect, useRef } from 'react';
import useAuthStore from '../stores/authStore';
import useCurrentLocation from '../hooks/useCurrentLocation';
import useShopStore from '../stores/shopStore';
import { logInteraction } from '../services/interactionService';

const ShopsScreen = ({ navigation }) => {
  const user = useAuthStore((state) => state.user);
  const { location, isLoading: locating, error: locationError } = useCurrentLocation();
  const { shops, isLoading, error, fetchShops } = useShopStore();

  const loggedShopsRef = useRef(new Set());

  useEffect(() => {
    if (user && !user.isProfileComplete) {
      navigation.reset({ index: 0, routes: [{ name: 'Profile' }] });
      return;
    }

    if (location) {
      fetchShops({ latitude: location.latitude, longitude: location.longitude, radius: 8 });
    }
  }, [location, fetchShops, user, navigation]);

  useEffect(() => {
    if (shops.length === 0) {
      return;
    }

    shops.slice(0, 10).forEach((shop) => {
      const shopId = shop._id ?? shop.id;
      if (!loggedShopsRef.current.has(shopId)) {
        loggedShopsRef.current.add(shopId);
        logInteraction({
          eventType: 'shop.view',
          metadata: { shopId, source: 'mobile:list' },
        });
      }
    });
  }, [shops]);

  useEffect(() => {
    if (locationError) {
      logInteraction({
        eventType: 'location.permission_denied',
        metadata: { message: locationError },
      });
    }
  }, [locationError]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 24 }}>
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 28, fontWeight: '700', color: '#0f172a' }}>Hello, {user?.mobile ?? 'ShopEase user'} 👋</Text>
          <Text style={{ fontSize: 15, color: '#64748b' }}>
            Discover pasals near you with virtual try-ons, home haul delivery, and shop trials.
          </Text>
          {locationError ? <Text style={{ color: '#991b1b' }}>{locationError}</Text> : null}
        </View>

        <View style={{ gap: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: '#0f172a' }}>Nearby pasals</Text>
          {locating || isLoading ? (
            <View style={{ padding: 32, alignItems: 'center' }}>
              <ActivityIndicator size="small" color="#5a68ff" />
              <Text style={{ marginTop: 12, color: '#64748b' }}>Finding the best options...</Text>
            </View>
          ) : shops.length === 0 ? (
            <View style={{ backgroundColor: '#FFFFFF', padding: 20, borderRadius: 16 }}>
              <Text style={{ color: '#64748b' }}>
                No pasals found within 8 km. Try widening your radius or explore curated recommendations coming soon.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 16 }}>
              {shops.map((shop) => (
                <View
                  key={shop._id ?? shop.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    padding: 20,
                    borderRadius: 16,
                    shadowColor: '#1d4ed8',
                    shadowOpacity: 0.1,
                    shadowRadius: 12,
                    shadowOffset: { width: 0, height: 10 },
                    gap: 8,
                  }}
                >
                  <Text style={{ fontSize: 18, fontWeight: '600', color: '#0f172a' }}>{shop.name}</Text>
                  <Text style={{ fontSize: 14, color: '#64748b' }}>{shop.location?.address ?? 'Address unavailable'}</Text>
                  <Text style={{ fontSize: 13, color: '#475569' }}>
                    {shop.deliveryEnabled
                      ? `Delivery available within ${shop.deliveryRadius} km`
                      : 'Visit in-store for trials and pickups'}
                  </Text>
                </View>
              ))}
            </View>
          )}
          {error ? <Text style={{ color: '#991b1b' }}>{error}</Text> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ShopsScreen;
