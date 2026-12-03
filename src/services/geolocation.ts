import type { Coordinates } from '../types/weather';

export class GeolocationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeolocationError';
  }
}

/** Promise wrapper around navigator.geolocation with friendly error messages. */
export function getCurrentPosition(timeout = 10000): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      reject(new GeolocationError('Geolocation is not supported by your browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => {
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Allow access or search for a city instead.'
            : err.code === err.TIMEOUT
              ? 'Getting your location timed out. Please try again.'
              : 'Your location is currently unavailable.';
        reject(new GeolocationError(msg));
      },
      { timeout, maximumAge: 5 * 60 * 1000 },
    );
  });
}
