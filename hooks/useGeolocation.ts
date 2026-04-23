'use client';

import { useCallback, useState } from 'react';

export type GeoLocationState = {
  latitude: number;
  longitude: number;
  accuracy?: number;
};

export default function useGeolocation() {
  const [location, setLocation] = useState<GeoLocationState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = useCallback(() => {
    setError(null);

    if (typeof window === 'undefined' || !navigator.geolocation) {
      setError('Geolocation is not available in this browser.');
      return Promise.resolve(null);
    }

    setLoading(true);

    return new Promise<GeoLocationState | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const nextLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          };
          setLocation(nextLocation);
          setLoading(false);
          resolve(nextLocation);
        },
        (geoError) => {
          const message = geoError.message || 'Unable to fetch location.';
          setError(message);
          setLoading(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    });
  }, []);

  return { location, loading, error, requestLocation, setLocation };
}