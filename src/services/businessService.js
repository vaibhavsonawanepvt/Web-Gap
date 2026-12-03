import { generateDemoBusinesses } from '../data/demoBusinesses';

const STORAGE_KEYS = {
  LEADS: 'bizpulse_leads_v1',
  SETTINGS: 'bizpulse_settings_v1',
};

export const DEFAULT_SETTINGS = {
  dataSource: 'auto', // 'auto' | 'google' | 'osm' | 'demo'
  googleApiKey: '',
  theme: 'light',
  defaultLocation: 'Pune, Maharashtra',
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

export function loadLeads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LEADS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLeads(leads) {
  localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
}

export function getDataCompleteness(biz) {
  let score = 0;
  if (biz.phone) score += 1;
  if (biz.email) score += 1;
  if (biz.website) score += 1;
  if (score === 3) return { label: 'Complete', level: 'high' };
  if (score === 2) return { label: 'Good', level: 'medium' };
  return { label: 'Partial', level: 'low' };
}

export function getCategoryColorClass(category = '') {
  const c = category.toLowerCase();
  if (c.includes('restaurant') || c.includes('cafe') || c.includes('food') || c.includes('bakery')) return 'cat-food';
  if (c.includes('dentist') || c.includes('clinic') || c.includes('health') || c.includes('pharmacy') || c.includes('hospital') || c.includes('doctor')) return 'cat-health';
  if (c.includes('real estate') || c.includes('estate') || c.includes('property')) return 'cat-realty';
  if (c.includes('salon') || c.includes('spa') || c.includes('beauty') || c.includes('hairdresser')) return 'cat-beauty';
  if (c.includes('it') || c.includes('digital') || c.includes('tech') || c.includes('company') || c.includes('office')) return 'cat-tech';
  if (c.includes('gym') || c.includes('fitness') || c.includes('sports')) return 'cat-fitness';
  if (c.includes('auto') || c.includes('motor') || c.includes('car')) return 'cat-auto';
  if (c.includes('hotel') || c.includes('resort') || c.includes('guest_house')) return 'cat-hotel';
  return 'cat-default';
}

function mapCategoryToOsmFilter(category) {
  switch (category) {
    case 'Restaurants & Cafes':
      return '["amenity"~"restaurant|cafe|fast_food|bakery"]';
    case 'Dentists & Clinics':
      return '["amenity"~"dentist|clinic|hospital|doctors|pharmacy"]';
    case 'Real Estate Agencies':
      return '["office"~"estate_agent|property|company"]';
    case 'Salons & Spas':
      return '["shop"~"hairdresser|beauty|massage|cosmetics"]';
    case 'IT & Digital Agencies':
      return '["office"~"it|company|telecommunication|coworking"]';
    case 'Gyms & Fitness':
      return '["leisure"~"fitness_centre|sports_centre"]';
    case 'Auto Repair & Dealers':
      return '["shop"~"car|car_repair|motorcycle|tyres"]';
    case 'Hotels & Resorts':
      return '["tourism"~"hotel|guest_house|resort|hostel"]';
    default:
      return null;
  }
}

async function geocodeLocation(location) {
  // 1. Try Photon (fast, CORS-friendly)
  try {
    const photonRes = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(location)}&limit=1`
    );
    if (photonRes.ok) {
      const data = await photonRes.json();
      const feature = data.features?.[0];
      if (feature?.geometry?.coordinates) {
        const [lon, lat] = feature.geometry.coordinates;
        return { lat, lon };
      }
    }
  } catch {
    // fall through to Nominatim
  }

  // 2. Fallback to Nominatim
  const nomRes = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
      location
    )}`,
    { headers: { Accept: 'application/json' } }
  );
  if (nomRes.ok) {
    const geoData = await nomRes.json();
    if (geoData && geoData.length > 0) {
      return { lat: geoData[0].lat, lon: geoData[0].lon };
    }
  }

  throw new Error(`Location "${location}" could not be found. Try adding city/country name.`);
}

async function queryOverpassMirrors(overpassQuery) {
  const mirrors = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
  ];

  const body = `data=${encodeURIComponent(overpassQuery)}`;

  for (const url of mirrors) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 14000);
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Try next mirror
    }
  }

  throw new Error('Live map servers are busy right now. Please try again in a moment.');
}

async function fetchFromGooglePlaces(location, category, apiKey) {
  const queryText =
    category && category !== 'All Businesses'
      ? `${category} in ${location}`
      : `businesses in ${location}`;

  const response = await fetch(
    'https://places.googleapis.com/v1/places:searchText',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount,places.primaryTypeDisplayName,places.googleMapsUri',
      },
      body: JSON.stringify({
        textQuery: queryText,
        maxResultCount: 20,
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google Places API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const places = data.places || [];

  return places.map((p) => {
    const website = p.websiteUri || '';
    let suggestedEmail = '';
    if (website) {
      try {
        const host = new URL(website).hostname.replace(/^www\./, '');
        if (host && !host.includes('facebook.com') && !host.includes('instagram.com')) {
          suggestedEmail = `info@${host}`;
        }
      } catch {
        suggestedEmail = '';
      }
    }

    return {
      id: `gplace-${p.id}`,
      name: p.displayName?.text || 'Unnamed Business',
      category: p.primaryTypeDisplayName?.text || category || 'Business',
      phone: p.internationalPhoneNumber || p.nationalPhoneNumber || '',
      email: suggestedEmail,
      emailIsInferred: Boolean(suggestedEmail),
      website,
      address: p.formattedAddress || location,
      location,
      rating: p.rating || 0,
      reviews: p.userRatingCount || 0,
      mapsUrl:
        p.googleMapsUri ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${p.displayName?.text || ''} ${location}`
        )}`,
      source: 'Google Places API (Live)',
    };
  });
}

async function fetchFromOpenStreetMap(location, category) {
  const { lat, lon } = await geocodeLocation(location);
  const radius = 5000;
  const tagFilter = mapCategoryToOsmFilter(category);

  let overpassFilter = '';
  if (tagFilter) {
    overpassFilter = `
      nwr${tagFilter}["name"](around:${radius},${lat},${lon});
    `;
  } else {
    overpassFilter = `
      nwr["name"]["phone"](around:${radius},${lat},${lon});
      nwr["name"]["contact:phone"](around:${radius},${lat},${lon});
      nwr["name"]["email"](around:${radius},${lat},${lon});
      nwr["name"]["shop"](around:${radius},${lat},${lon});
      nwr["name"]["amenity"~"restaurant|cafe|clinic|dentist|hospital|pharmacy|bank"](around:${radius},${lat},${lon});
      nwr["name"]["office"](around:${radius},${lat},${lon});
    `;
  }

  const overpassQuery = `[out:json][timeout:15];(${overpassFilter});out center 40;`;
  const overData = await queryOverpassMirrors(overpassQuery);
  const elements = overData.elements || [];

  const seen = new Set();
  const results = [];

  for (const el of elements) {
    const tags = el.tags || {};
    const name = tags.name;
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());

    const phone =
      tags.phone || tags['contact:phone'] || tags['contact:mobile'] || '';
    const email = tags.email || tags['contact:email'] || '';
    const website = tags.website || tags['contact:website'] || '';
    const addrParts = [
      tags['addr:housenumber'],
      tags['addr:street'],
      tags['addr:suburb'],
      tags['addr:city'] || location,
    ].filter(Boolean);

    const elLat = el.lat || el.center?.lat || lat;
    const elLon = el.lon || el.center?.lon || lon;

    const rawCat =
      tags.amenity || tags.shop || tags.office || tags.leisure || tags.tourism || 'Business';
    const formattedCat = rawCat
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    results.push({
      id: `osm-${el.type}-${el.id}`,
      name,
      category: formattedCat,
      phone,
      email,
      website,
      address: addrParts.length > 0 ? addrParts.join(', ') : location,
      location,
      rating: 0,
      reviews: 0,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${elLat},${elLon}`,
      source: 'OpenStreetMap (Live)',
    });
  }

  // Prioritize businesses that have phone / email / website first
  results.sort((a, b) => {
    const scoreA = (a.phone ? 2 : 0) + (a.email ? 2 : 0) + (a.website ? 1 : 0);
    const scoreB = (b.phone ? 2 : 0) + (b.email ? 2 : 0) + (b.website ? 1 : 0);
    return scoreB - scoreA;
  });

  return results.slice(0, 30);
}

export async function searchBusinesses(location, category = 'All Businesses', settings) {
  const activeSettings = settings || loadSettings();
  const mode = activeSettings.dataSource || 'auto';

  if (mode === 'google') {
    if (!activeSettings.googleApiKey) {
      throw new Error('Please add your Google Places API Key in API & Settings first.');
    }
    const items = await fetchFromGooglePlaces(
      location,
      category,
      activeSettings.googleApiKey
    );
    return { items, usedSource: 'Google Places API (Live)', fallbackNote: '' };
  }

  if (mode === 'osm') {
    const items = await fetchFromOpenStreetMap(location, category);
    return { items, usedSource: 'OpenStreetMap (Live)', fallbackNote: '' };
  }

  if (mode === 'demo') {
    const items = generateDemoBusinesses(location, category);
    return { items, usedSource: 'Demo Directory', fallbackNote: '' };
  }

  // Auto mode: Google Places API (if key set) -> OpenStreetMap Live (no silent fake data)
  if (activeSettings.googleApiKey) {
    try {
      const items = await fetchFromGooglePlaces(
        location,
        category,
        activeSettings.googleApiKey
      );
      if (items.length > 0) {
        return { items, usedSource: 'Google Places API (Live)', fallbackNote: '' };
      }
    } catch (err) {
      // If Google fails, try OpenStreetMap Live
      console.warn('Google Places fallback to OSM:', err.message);
    }
  }

  const items = await fetchFromOpenStreetMap(location, category);
  if (items.length === 0) {
    throw new Error(
      `No live businesses found for "${category}" near "${location}". Try "All Businesses" or a broader city name.`
    );
  }

  return { items, usedSource: 'OpenStreetMap (Live)', fallbackNote: '' };
}

export function loadDemoSample(location, category) {
  return generateDemoBusinesses(location, category);
}
