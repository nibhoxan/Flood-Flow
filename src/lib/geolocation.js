// Browser geolocation + reverse geocoding for the report form.

const ERRORS = {
  1: 'Location permission was denied. Allow location for this site in your browser settings, or type the location instead.',
  2: "Your location couldn't be determined. Check that location services are on, or type the location instead.",
  3: 'Finding your location took too long. Please try again.',
}

export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error("This browser doesn't support location. Please type the location instead."))
      return
    }
    if (!window.isSecureContext) {
      reject(new Error('Location only works on a secure (https) page or on localhost. Please type the location instead.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos.coords),
      (err) => reject(new Error(ERRORS[err.code] ?? "Your location couldn't be determined. Please type it instead.")),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  })
}

export const formatCoords = ({ latitude, longitude }) => `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`

// Turns coordinates into a readable place name using OpenStreetMap Nominatim.
// Returns null if the lookup fails, so callers can fall back to coordinates.
// For production traffic, swap this for a geocoder the CDRRMO has an agreement with
// (Nominatim's public server allows about 1 request per second).
export async function reverseGeocode({ latitude, longitude }, signal) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&addressdetails=1&lat=${latitude}&lon=${longitude}`
    const res = await fetch(url, { signal, headers: { Accept: 'application/json', 'Accept-Language': 'en' } })
    if (!res.ok) return null
    const data = await res.json()
    const a = data.address ?? {}
    const parts = [
      a.road || a.pedestrian || a.footway,
      a.neighbourhood || a.suburb || a.quarter || a.village || a.hamlet,
      a.city || a.town || a.municipality,
    ].filter(Boolean)
    const unique = [...new Set(parts)]
    return unique.length ? unique.join(', ') : data.display_name ?? null
  } catch {
    return null
  }
}
