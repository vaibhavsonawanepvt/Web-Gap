export const BUSINESS_CATEGORIES = [
  'All Businesses',
  'Restaurants & Cafes',
  'Dentists & Clinics',
  'Real Estate Agencies',
  'Salons & Spas',
  'IT & Digital Agencies',
  'Gyms & Fitness',
  'Auto Repair & Dealers',
  'Hotels & Resorts',
];

export const POPULAR_LOCATIONS = [
  'Andheri West, Mumbai',
  'Koregaon Park, Pune',
  'Connaught Place, Delhi',
  'Indiranagar, Bangalore',
  'Banjara Hills, Hyderabad',
  'SG Highway, Ahmedabad',
];

const DEMO_TEMPLATES = [
  {
    suffix: 'Hub & Bistro',
    category: 'Restaurants & Cafes',
    phonePrefix: '+91 98201',
    domainTag: 'bistro',
    rating: 4.7,
    reviews: 342,
  },
  {
    suffix: 'Dental Care & Implant Centre',
    category: 'Dentists & Clinics',
    phonePrefix: '+91 98204',
    domainTag: 'dentalcare',
    rating: 4.9,
    reviews: 218,
  },
  {
    suffix: 'Realty & Properties',
    category: 'Real Estate Agencies',
    phonePrefix: '+91 98190',
    domainTag: 'realty',
    rating: 4.5,
    reviews: 164,
  },
  {
    suffix: 'Luxe Studio & Salon',
    category: 'Salons & Spas',
    phonePrefix: '+91 97650',
    domainTag: 'luxesalon',
    rating: 4.6,
    reviews: 289,
  },
  {
    suffix: 'Tech Solutions Pvt Ltd',
    category: 'IT & Digital Agencies',
    phonePrefix: '+91 98230',
    domainTag: 'techsolutions',
    rating: 4.8,
    reviews: 127,
  },
  {
    suffix: 'IronFit Gym & CrossFit',
    category: 'Gyms & Fitness',
    phonePrefix: '+91 99201',
    domainTag: 'ironfit',
    rating: 4.4,
    reviews: 195,
  },
  {
    suffix: 'Motors & Detailing',
    category: 'Auto Repair & Dealers',
    phonePrefix: '+91 98900',
    domainTag: 'motors',
    rating: 4.3,
    reviews: 112,
  },
  {
    suffix: 'Grand Suites & Residency',
    category: 'Hotels & Resorts',
    phonePrefix: '+91 98111',
    domainTag: 'grandsuites',
    rating: 4.6,
    reviews: 410,
  },
  {
    suffix: 'Spice Kitchen & Grill',
    category: 'Restaurants & Cafes',
    phonePrefix: '+91 98670',
    domainTag: 'spicekitchen',
    rating: 4.5,
    reviews: 520,
  },
  {
    suffix: 'SmileCraft Orthodontics',
    category: 'Dentists & Clinics',
    phonePrefix: '+91 98332',
    domainTag: 'smilecraft',
    rating: 4.8,
    reviews: 176,
  },
  {
    suffix: 'Prime Estates Advisory',
    category: 'Real Estate Agencies',
    phonePrefix: '+91 98225',
    domainTag: 'primeestates',
    rating: 4.2,
    reviews: 88,
  },
  {
    suffix: 'CloudWave Digital',
    category: 'IT & Digital Agencies',
    phonePrefix: '+91 99600',
    domainTag: 'cloudwave',
    rating: 4.9,
    reviews: 94,
  },
];

const BRAND_PREFIXES = [
  'Apex',
  'Urban',
  'Royal',
  'Metro',
  'Zenith',
  'Nova',
  'Crown',
  'Elite',
  'Aura',
  'Prime',
  'Vibe',
  'Vista',
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function generateDemoBusinesses(location, category = 'All Businesses') {
  const cleanLoc = (location || 'Mumbai').trim();
  const citySlug = cleanLoc
    .split(',')[0]
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '') || 'city';
  const seed = hashString(cleanLoc.toLowerCase());

  const filteredTemplates =
    category && category !== 'All Businesses'
      ? DEMO_TEMPLATES.filter((t) => t.category === category)
      : DEMO_TEMPLATES;

  const list = filteredTemplates.length > 0 ? filteredTemplates : DEMO_TEMPLATES;

  return list.map((tpl, idx) => {
    const prefix = BRAND_PREFIXES[(seed + idx * 3) % BRAND_PREFIXES.length];
    const name = `${prefix} ${cleanLoc.split(',')[0]} ${tpl.suffix}`;
    const numTail = String(10000 + ((seed + idx * 7919) % 89999));
    const phone = `${tpl.phonePrefix} ${numTail}`;
    const domain = `${prefix.toLowerCase()}${tpl.domainTag}${citySlug}.in`;
    const hasEmail = (seed + idx) % 5 !== 4; // 80% have email for realistic color coding
    const email = hasEmail ? `contact@${domain}` : '';
    const website = `https://www.${domain}`;
    const streetNo = 12 + ((seed + idx * 17) % 180);

    return {
      id: `demo-${citySlug}-${idx}-${seed % 1000}`,
      name,
      category: tpl.category,
      phone,
      email,
      website,
      address: `Shop ${streetNo}, Main Commercial Road, ${cleanLoc}`,
      location: cleanLoc,
      rating: tpl.rating,
      reviews: tpl.reviews + (seed % 45),
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${name} ${cleanLoc}`
      )}`,
      source: 'Demo Directory',
    };
  });
}
