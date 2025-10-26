import { useEffect, useState } from 'react';
import * as Location from 'expo-location';

const DEFAULT_LOCATION = {
  latitude: 27.7172,
  longitude: 85.324,
};

const useCurrentLocation = () => {
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('Location permission denied. Showing popular pasals nearby.');
          setIsLoading(false);
          return;
        }

        const currentLocation = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        if (isMounted) {
          setLocation({
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
          });
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError('Unable to fetch your location right now.');
          setIsLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  return { location, isLoading, error };
};

export default useCurrentLocation;
