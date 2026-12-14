/**
 * Utilidades geográficas para cálculos de ubicación
 */

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GeoPolygon {
  vertices: GeoPoint[];
}

/**
 * Verifica si un punto está dentro de un polígono usando el algoritmo Ray Casting
 */
export const isPointInPolygon = (point: GeoPoint, polygon: GeoPoint[]): boolean => {
  if (polygon.length < 3) return false;

  let inside = false;
  const x = point.lng;
  const y = point.lat;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;

    if (
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }

  return inside;
};

/**
 * Calcula la distancia entre dos puntos usando la fórmula de Haversine
 * @returns Distancia en metros
 */
export const haversineDistance = (point1: GeoPoint, point2: GeoPoint): number => {
  const R = 6371000; // Radio de la Tierra en metros
  const dLat = toRadians(point2.lat - point1.lat);
  const dLng = toRadians(point2.lng - point1.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(point1.lat)) *
      Math.cos(toRadians(point2.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

/**
 * Convierte grados a radianes
 */
const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

/**
 * Calcula el centro (centroide) de un polígono
 */
export const getPolygonCenter = (polygon: GeoPoint[]): GeoPoint => {
  if (polygon.length === 0) return { lat: 0, lng: 0 };

  const sum = polygon.reduce(
    (acc, point) => ({
      lat: acc.lat + point.lat,
      lng: acc.lng + point.lng,
    }),
    { lat: 0, lng: 0 }
  );

  return {
    lat: sum.lat / polygon.length,
    lng: sum.lng / polygon.length,
  };
};

/**
 * Calcula la distancia desde un punto al polígono más cercano
 * @returns Distancia en metros al centro del polígono más cercano
 */
export const distanceToNearestPolygon = (
  point: GeoPoint,
  polygons: GeoPolygon[]
): { distance: number; polygon: GeoPolygon | null; index: number } => {
  if (polygons.length === 0) {
    return { distance: Infinity, polygon: null, index: -1 };
  }

  let minDistance = Infinity;
  let nearestPolygon: GeoPolygon | null = null;
  let nearestIndex = -1;

  polygons.forEach((polygon, index) => {
    const center = getPolygonCenter(polygon.vertices);
    const distance = haversineDistance(point, center);

    if (distance < minDistance) {
      minDistance = distance;
      nearestPolygon = polygon;
      nearestIndex = index;
    }
  });

  return { distance: minDistance, polygon: nearestPolygon, index: nearestIndex };
};

/**
 * Formatea la distancia para mostrar
 */
export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
};

/**
 * Genera un enlace de Google Maps Directions para llegar a un punto
 * Si no se proporciona origen, Google Maps usará la ubicación actual del usuario
 */
export const getGoogleMapsDirectionsUrl = (
  destination: GeoPoint,
  origin?: GeoPoint
): string => {
  const destParam = `${destination.lat},${destination.lng}`;
  
  if (origin) {
    const originParam = `${origin.lat},${origin.lng}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${originParam}&destination=${destParam}&travelmode=driving`;
  }
  
  return `https://www.google.com/maps/dir/?api=1&destination=${destParam}&travelmode=driving`;
};

/**
 * Encuentra en qué polígono está un punto
 * @returns El índice del polígono que contiene el punto, o -1 si no está en ninguno
 */
export const findContainingPolygon = <T extends { vertices: GeoPoint[] }>(
  point: GeoPoint,
  polygons: T[]
): { polygon: T | null; index: number } => {
  for (let i = 0; i < polygons.length; i++) {
    if (isPointInPolygon(point, polygons[i].vertices)) {
      return { polygon: polygons[i], index: i };
    }
  }
  return { polygon: null, index: -1 };
};

