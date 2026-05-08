import { useEffect, useRef, useCallback, useState } from 'react';
import useStore from '../store/useStore';
import { fetchISSPosition, fetchAstronauts, fetchNearestLocation } from '../services/issApi';

/**
 * Custom hook for ISS data – polls every 15 seconds
 * 
 * Key fixes:
 * - Uses refs for callbacks to prevent useEffect re-firing and interval duplication
 * - Single interval guaranteed via ref guard
 * - Retains last valid data on fetch failure
 * - Nearest location tracked via state (not stale ref)
 */
export default function useISSData() {
  const {
    issPosition,
    issPositions,
    issSpeed,
    issSpeeds,
    issAstronauts,
    issLoading,
    issError,
    trackedCount,
    setISSData,
    setAstronauts,
    setISSLoading,
    setISSError,
  } = useStore();

  const intervalRef = useRef(null);
  const isMounted = useRef(true);
  const [nearestLocation, setNearestLocation] = useState('Calculating...');

  // Use refs for store actions to avoid stale closures and prevent
  // useCallback/useEffect dependency changes that cause interval duplication
  const setISSDataRef = useRef(setISSData);
  const setISSErrorRef = useRef(setISSError);
  const setAstronautsRef = useRef(setAstronauts);
  const setISSLoadingRef = useRef(setISSLoading);

  setISSDataRef.current = setISSData;
  setISSErrorRef.current = setISSError;
  setAstronautsRef.current = setAstronauts;
  setISSLoadingRef.current = setISSLoading;

  // Stable fetch function – never changes identity
  const fetchPosition = useCallback(async () => {
    try {
      const pos = await fetchISSPosition();
      if (!isMounted.current) return;
      setISSDataRef.current(pos);

      // Fetch nearest location (fire-and-forget, non-blocking)
      fetchNearestLocation(pos.latitude, pos.longitude)
        .then((loc) => {
          if (isMounted.current) setNearestLocation(loc);
        })
        .catch(() => {}); // silently ignore geocoding failures
    } catch (err) {
      if (!isMounted.current) return;
      setISSErrorRef.current(err.message);
    }
  }, []); // Empty deps – uses refs internally

  const fetchAstroData = useCallback(async () => {
    try {
      const data = await fetchAstronauts();
      if (!isMounted.current) return;
      setAstronautsRef.current(data.people);
    } catch (err) {
      // Non-critical – astronaut data failure shouldn't affect ISS tracking
      console.warn('Astronaut fetch failed (non-critical):', err.message);
    }
  }, []); // Empty deps – uses refs internally

  const manualRefresh = useCallback(() => {
    setISSLoadingRef.current(true);
    fetchPosition();
    fetchAstroData();
  }, [fetchPosition, fetchAstroData]);

  // Single effect – runs once, creates one interval, cleans up on unmount
  useEffect(() => {
    isMounted.current = true;

    // Initial fetches
    fetchPosition();
    fetchAstroData();

    // Guard: clear any existing interval before creating new one
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Poll ISS position every 15 seconds
    intervalRef.current = setInterval(fetchPosition, 15000);

    return () => {
      isMounted.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []); // Empty deps – runs exactly once

  return {
    position: issPosition,
    positions: issPositions,
    speed: issSpeed,
    speeds: issSpeeds,
    astronauts: issAstronauts,
    loading: issLoading,
    error: issError,
    trackedCount,
    nearestLocation,
    manualRefresh,
  };
}
