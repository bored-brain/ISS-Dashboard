import { useEffect, useRef } from 'react';
import L from 'leaflet';

// ISS icon SVG as data URL
const issIconUrl = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="48" height="48">
  <defs>
    <filter id="glow"><feGaussianBlur stdDeviation="2" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <circle cx="32" cy="32" r="28" fill="#7c3aed" opacity="0.2" filter="url(#glow)"/>
  <circle cx="32" cy="32" r="8" fill="#7c3aed"/>
  <circle cx="32" cy="32" r="5" fill="#a78bfa"/>
  <line x1="12" y1="32" x2="52" y2="32" stroke="#7c3aed" stroke-width="3" stroke-linecap="round"/>
  <line x1="32" y1="18" x2="32" y2="46" stroke="#7c3aed" stroke-width="2" stroke-linecap="round"/>
  <rect x="18" y="28" width="8" height="8" rx="1" fill="#a78bfa" opacity="0.7"/>
  <rect x="38" y="28" width="8" height="8" rx="1" fill="#a78bfa" opacity="0.7"/>
</svg>
`)}`;

const issIcon = L.icon({
  iconUrl: issIconUrl,
  iconSize: [48, 48],
  iconAnchor: [24, 24],
  popupAnchor: [0, -24],
});

/**
 * Validate a single coordinate pair – reject NaN/Infinity/undefined
 */
function isValidLatLng(lat, lng) {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    isFinite(lat) &&
    isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Split a trail into segments that don't cross the antimeridian.
 * When longitude jumps > 180° between consecutive points,
 * we start a new segment to prevent the line drawing across the map.
 */
function splitTrailAtAntimeridian(positions) {
  if (positions.length < 2) return [positions.map((p) => [p.latitude, p.longitude])];

  const segments = [];
  let current = [[positions[0].latitude, positions[0].longitude]];

  for (let i = 1; i < positions.length; i++) {
    const prevLng = positions[i - 1].longitude;
    const currLng = positions[i].longitude;

    // If longitude difference > 180°, it likely crossed the date line
    if (Math.abs(currLng - prevLng) > 180) {
      segments.push(current);
      current = [];
    }
    current.push([positions[i].latitude, positions[i].longitude]);
  }

  if (current.length > 0) segments.push(current);
  return segments;
}

export default function ISSMap({ position, positions }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const polylinesRef = useRef([]); // Array of polyline segments

  // Initialize map – runs once
  useEffect(() => {
    if (mapInstance.current || !mapRef.current) return;

    mapInstance.current = L.map(mapRef.current, {
      center: [0, 0],
      zoom: 2,
      zoomControl: true,
      attributionControl: false,
      worldCopyJump: true, // Smooth panning across the date line
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(mapInstance.current);

    L.control
      .attribution({ prefix: false })
      .addAttribution('© <a href="https://carto.com/">CARTO</a>')
      .addTo(mapInstance.current);

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        markerRef.current = null;
        polylinesRef.current = [];
      }
    };
  }, []);

  // Update marker and polyline on position change
  useEffect(() => {
    if (!mapInstance.current || !position) return;

    // Validate coordinates before passing to Leaflet
    if (!isValidLatLng(position.latitude, position.longitude)) {
      console.warn('Invalid ISS coordinates received, skipping map update');
      return;
    }

    const latlng = [position.latitude, position.longitude];

    // Update or create marker
    if (markerRef.current) {
      markerRef.current.setLatLng(latlng);
    } else {
      markerRef.current = L.marker(latlng, { icon: issIcon }).addTo(mapInstance.current);
    }

    // Update tooltip
    markerRef.current.unbindTooltip();
    markerRef.current.bindTooltip(
      `<div style="font-family:Inter,sans-serif;padding:4px 2px;">
        <strong>ISS Position</strong><br/>
        Lat: ${position.latitude.toFixed(4)}°<br/>
        Lon: ${position.longitude.toFixed(4)}°
      </div>`,
      { permanent: false, direction: 'top', offset: [0, -20] }
    );

    // Filter valid positions only
    const validPositions = (positions || []).filter((p) =>
      isValidLatLng(p.latitude, p.longitude)
    );

    // Update polyline trail – split at antimeridian to avoid cross-map lines
    if (validPositions.length > 1) {
      // Remove old polyline segments
      polylinesRef.current.forEach((pl) => {
        if (mapInstance.current) pl.remove();
      });
      polylinesRef.current = [];

      // Create new segments
      const segments = splitTrailAtAntimeridian(validPositions);
      segments.forEach((segment) => {
        if (segment.length > 1) {
          const pl = L.polyline(segment, {
            color: '#7c3aed',
            weight: 3,
            opacity: 0.7,
            dashArray: '8, 8',
            lineCap: 'round',
          }).addTo(mapInstance.current);
          polylinesRef.current.push(pl);
        }
      });
    }

    // Pan to ISS
    mapInstance.current.panTo(latlng, { animate: true, duration: 1 });
  }, [position, positions]);

  return (
    <div
      ref={mapRef}
      id="iss-map"
      style={{ width: '100%', height: '100%', borderRadius: '0 0 var(--radius) var(--radius)' }}
    />
  );
}
