/* ===================================================================
   ISS API Service (Production Hotfix: Cache-Busting)
   Primary: Open Notify API (via CORS proxies)
   =================================================================== */

function validateCoords(lat, lon) {
  const la = parseFloat(lat);
  const lo = parseFloat(lon);
  if (isNaN(la) || isNaN(lo)) return null;
  if (la < -90 || la > 90 || lo < -180 || lo > 180) return null;
  return { latitude: la, longitude: lo };
}

async function fetchWithTimeout(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

/**
 * Fetch current ISS position with CACHE-BUSTER to ensure fresh data
 */
export async function fetchISSPosition() {
  // Add timestamp to URL to bypass proxy/browser caching
  const cacheBuster = `?t=${Date.now()}`;
  const openNotifyUrl = `http://api.open-notify.org/iss-now.json${cacheBuster}`;
  
  const proxies = [
    `https://corsproxy.io/?${encodeURIComponent(openNotifyUrl)}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(openNotifyUrl)}`,
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(openNotifyUrl)}`
  ];

  for (const proxyUrl of proxies) {
    try {
      const res = await fetchWithTimeout(proxyUrl);
      if (res.ok) {
        const data = await res.json();
        const coords = validateCoords(
          data.iss_position?.latitude,
          data.iss_position?.longitude
        );
        if (coords) {
          return { 
            latitude: coords.latitude, 
            longitude: coords.longitude, 
            timestamp: data.timestamp || Math.floor(Date.now() / 1000) 
          };
        }
      }
    } catch (e) {
      continue;
    }
  }

  // Fallback direct call if proxies fail
  try {
    const res = await fetchWithTimeout(`https://api.wheretheiss.at/v1/satellites/25544${cacheBuster}`);
    if (res.ok) {
      const data = await res.json();
      const coords = validateCoords(data.latitude, data.longitude);
      if (coords) return { ...coords, timestamp: data.timestamp };
    }
  } catch (e) {}

  throw new Error("ISS data unavailable.");
}

export async function fetchAstronauts() {
  const cacheBuster = `?t=${Date.now()}`;
  const astrosUrl = `http://api.open-notify.org/astros.json${cacheBuster}`;
  
  const proxies = [
    `https://corsproxy.io/?${encodeURIComponent(astrosUrl)}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(astrosUrl)}`
  ];

  for (const proxyUrl of proxies) {
    try {
      const res = await fetchWithTimeout(proxyUrl);
      if (res.ok) {
        const data = await res.json();
        if (data.people) return { number: data.number, people: data.people };
      }
    } catch (e) {
      continue;
    }
  }

  return { number: 0, people: [] };
}

export async function fetchNearestLocation(lat, lon) {
  try {
    const res = await fetchWithTimeout(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
      5000
    );
    if (!res.ok) return 'Over Ocean';
    const data = await res.json();
    return data.locality || data.countryName || 'Over Ocean';
  } catch {
    return 'Over Ocean';
  }
}
