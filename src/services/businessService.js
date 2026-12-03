import { generateDemoBusinesses } from '../data/demoBusinesses';

const STORAGE_KEYS = {
  LEADS: 'bizpulse_leads_v1',
  SETTINGS: 'bizpulse_settings_v1',
  LAST_SEARCH: 'bizpulse_last_search_v1',
};

export const DEFAULT_SETTINGS = {
  dataSource: 'auto', // 'auto' | 'google' | 'osm' | 'demo'
  googleApiKey: '',
  theme: 'light',
  defaultLocation: 'Andheri West, Mumbai',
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
  if (c.includes('restaurant') || c.includes('cafe') || c.includes('food')) return 'cat-food';
  if (c.includes('dentist') || c.includes('clinic') || c.includes('health') || c.includes('pharmacy')) return 'cat-health';
  if (c.includes('real estate') || c.includes('property')) return 'cat-realty';
  if (c.includes('salon') || c.includes('spa') || c.includes('beauty')) return 'cat-beauty';
  if (c.includes('it') || c.includes('digital') || c.includes('tech')) return 'cat-tech';
  if (c.includes('gym') || c.includes('fitness')) return 'cat-fitness';
  if (c.includes('auto') || c.includes('motor') || c.includes('car')) return 'cat-auto';
  if (c.includes('hotel') || c.includes('resort')) return 'cat-hotel';
  return 'cat-default';
}

function mapCategoryToOsmFilter(category) {
  switch (category) {
    case 'Restaurants & Cafes':
      return '["amenity"~"restaurant|cafe|fast_food|bakery"]';
    case 'Dentists & Clinics':
      return '["amenity"~"dentist|clinic|hospital|doctors|pharmacy"]';
    case 'Real Estate Agencies':
      return '["office"~"estate_agent|property"]';
    case 'Salons & Spas':
      return '["shop"~"hairdresser|beauty|massage"]';
    case 'IT & Digital Agencies':
      return '["office"~"it|company|telecommunication"]';
    case 'Gyms & Fitness':
      return '["leisure"~"fitness_centre|sports_centre"]';
    case 'Auto Repair & Dealers':
      return '["shop"~"car|car_repair|motorcycle"]';
    case 'Hotels & Resorts':
      return '["tourism"~"hotel|guest_house|resort"]';
    default:
      return '["name"]["shop"~".*"]';
  }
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
      source: 'Google Places API',
    };
  });
}

async function fetchFromOpenStreetMap(location, category) {
  const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
    location
  )}`;
  const geoRes = await fetch(geoUrl, {
    headers: { Accept: 'application/json' },
  });
  if (!geoRes.ok) {
    throw new Error('Could not geocode location via OpenStreetMap.');
  }
  const geoData = await geoRes.json();
  if (!geoData || geoData.length === 0) {
    throw new Error(`Location "${location}" not found.`);
  }

  const { lat, lon } = geoData[0];
  const radius = 3500;

  let overpassFilter = '';
  if (category && category !== 'All Businesses') {
    const tagFilter = mapCategoryToOsmFilter(category);
    overpassFilter = `
      node${tagFilter}["name"](around:${radius},${lat},${lon});
      way${tagFilter}["name"](around:${radius},${lat},${lon});
    `;
  } else {
    overpassFilter = `
      node["name"]["shop"](around:${radius},${lat},${lon});
      node["name"]["amenity"~"restaurant|cafe|clinic|dentist|bank|pharmacy"](around:${radius},${lat},${lon});
      node["name"]["office"](around:${radius},${lat},${lon});
    `;
  }

  const overpassQuery = `[out:json][timeout:15];(${overpassFilter});out center 25;`;
  const overRes = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: overpassQuery,
  });

  if (!overRes.ok) {
    throw new Error('OpenStreetMap Overpass API did not respond.');
  }

  const overData = await overRes.json();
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

    results.push({
      id: `osm-${el.type}-${el.id}`,
      name,
      category:
        tags.amenity || tags.shop || tags.office || tags.leisure || category || 'Business',
      phone,
      email,
      website,
      address: addrParts.length > 0 ? addrParts.join(', ') : location,
      location,
      rating: 0,
      reviews: 0,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${elLat},${elLon}`,
      source: 'OpenStreetMap Live',
    });

    if (results.length >= 20) break;
  }

  return results;
}

export async function searchBusinesses(location, category = 'All Businesses', settings) {
  const activeSettings = settings || loadSettings();
  const mode = activeSettings.dataSource || 'auto';

  if (mode === 'google') {
    if (!activeSettings.googleApiKey) {
      throw new Error('Please add your Google Places API Key in Settings first.');
    }
    const items = await fetchFromGooglePlaces(
      location,
      category,
      activeSettings.googleApiKey
    );
    return { items, usedSource: 'Google Places API', fallbackNote: '' };
  }

  if (mode === 'osm') {
    const items = await fetchFromOpenStreetMap(location, category);
    return { items, usedSource: 'OpenStreetMap Live', fallbackNote: '' };
  }

  if (mode === 'demo') {
    const items = generateDemoBusinesses(location, category);
    return { items, usedSource: 'Demo Directory', fallbackNote: '' };
  }

  // Auto mode: Google API Key -> OpenStreetMap Live -> Demo fallback
  if (activeSettings.googleApiKey) {
    try {
      const items = await fetchFromGooglePlaces(
        location,
        category,
        activeSettings.googleApiKey
      );
      if (items.length > 0) {
        return { items, usedSource: 'Google Places API', fallbackNote: '' };
      }
    } catch {
      // fall through to OSM
    }
  }

  try {
    const items = await fetchFromOpenStreetMap(location, category);
    if (items.length > 0) {
      return { items, usedSource: 'OpenStreetMap Live', fallbackNote: '' };
    }
  } catch {
    // fall through to Demo
  }

  const demoItems = generateDemoBusinesses(location, category);
  return {
    items: demoItems,
    usedSource: 'Demo Directory',
    fallbackNote:
      'Live API was unreachable or returned 0 results — showing instant Demo Business Profiles for this location.',
  };
}
