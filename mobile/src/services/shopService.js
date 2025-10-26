import httpClient from './httpClient';

export const fetchNearbyShops = async ({ latitude, longitude, radius = 5 }) => {
  const response = await httpClient.get('/shops/nearby', {
    params: {
      lat: latitude,
      lng: longitude,
      radius,
    },
  });

  return response.data.shops ?? [];
};
