const state = {
  agent: null,
  buyer: null,
  invite: null,
  surveyAnswers: null,
  matches: [],
  matchContext: 'city',
  liveError: null,
  resultsMap: null,
  savedMap: null,
  savedMatches: [],
  offers: []
};

const tabs = Array.from(document.querySelectorAll('.tab'));
const tabPanels = {
  agent: document.getElementById('agent-view'),
  buyer: document.getElementById('buyer-view')
};
const landingScreen = document.getElementById('landing-screen');
const roleScreen = document.getElementById('role-screen');
const appHero = document.getElementById('app-hero');
const appShell = document.getElementById('app-shell');
const getStartedBtn = document.getElementById('get-started-btn');
const landingAgentBtn = document.getElementById('landing-agent-btn');
const landingBuyerBtn = document.getElementById('landing-buyer-btn');
const backToHomeBtn = document.getElementById('back-to-home-btn');
const introBackBtn = document.getElementById('intro-back-btn');
const enterAgentBtn = document.getElementById('enter-agent-btn');
const enterBuyerBtn = document.getElementById('enter-buyer-btn');
const agentLoginBtn = document.getElementById('agent-login-btn');
const buyerLoginBtn = document.getElementById('buyer-login-btn');
const introModal = document.getElementById('intro-modal');
const introTitle = document.getElementById('intro-title');
const introCaption = document.getElementById('intro-caption');
const continueAfterIntroBtn = document.getElementById('continue-after-intro-btn');

const listings = [
  { id: 1, state: 'Texas', city: 'Austin', neighborhood: 'Mueller', street: 'Aldrich Street', title: 'Maple Crest Modern', price: 695000, beds: 4, baths: 3, sqft: 2480, type: 'Single Family', year: 2020, intent: 'buy', features: ['Office', 'Backyard', 'Garage', 'Smart Home'], listingUrl: 'https://www.zillow.com/homedetails/1811-Aldrich-St-Austin-TX-78723/' },
  { id: 2, state: 'Texas', city: 'Austin', neighborhood: 'East Cesar Chavez', street: 'Comal Street', title: 'Parkline Townhome', price: 515000, beds: 3, baths: 2.5, sqft: 1820, type: 'Townhome', year: 2019, intent: 'buy', features: ['Rooftop Deck', 'Garage', 'Walkable'], listingUrl: 'https://www.redfin.com/TX/Austin/1401-Comal-St-78702/home/31593083' },
  { id: 3, state: 'Texas', city: 'Austin', neighborhood: 'South Lamar', street: 'South Lamar Boulevard', title: 'South Lamar Loft', price: 2850, beds: 2, baths: 2, sqft: 1210, type: 'Apartment', year: 2022, intent: 'rent', features: ['Gym', 'Doorman', 'Walkable'], listingUrl: 'https://www.apartments.com/south-lamar-village-austin-tx/yx3fsyr/' },
  { id: 4, state: 'Texas', city: 'Dallas', neighborhood: 'Lakewood', street: 'La Vista Drive', title: 'Oakwater Bungalow', price: 745000, beds: 4, baths: 3, sqft: 2620, type: 'Single Family', year: 2018, intent: 'buy', features: ['Pool', 'Backyard', 'Fireplace'], listingUrl: 'https://www.realtor.com/realestateandhomes-detail/7106-La-Vista-Dr_Dallas_TX_75214_M89042-55126' },
  { id: 5, state: 'Texas', city: 'Dallas', neighborhood: 'Uptown', street: 'McKinney Avenue', title: 'Vista Ridge Condo', price: 430000, beds: 2, baths: 2, sqft: 1310, type: 'Condo', year: 2022, intent: 'buy', features: ['Gym', 'Doorman', 'Walkable'], listingUrl: 'https://www.redfin.com/TX/Dallas/3225-McKinney-Ave-75204/unit-907/home/30890653' },
  { id: 6, state: 'Texas', city: 'Dallas', neighborhood: 'Uptown', street: 'Cole Avenue', title: 'The Katy Trail Residences', price: 2490, beds: 2, baths: 2, sqft: 1115, type: 'Apartment', year: 2021, intent: 'rent', features: ['Gym', 'Walkable', 'Pool'], listingUrl: 'https://www.apartments.com/the-katy-dallas-tx/36p1q9d/' },
  { id: 7, state: 'Texas', city: 'Houston', neighborhood: 'The Heights', street: 'Yale Street', title: 'Harbor Lights Colonial', price: 620000, beds: 4, baths: 3, sqft: 2410, type: 'Single Family', year: 2017, intent: 'buy', features: ['Office', 'Backyard', 'Garage'], listingUrl: 'https://www.redfin.com/TX/Houston/1037-Yale-St-77008/home/29931946' },
  { id: 8, state: 'Texas', city: 'Houston', neighborhood: 'Memorial', street: 'Memorial Drive', title: 'Riverstone Garden Home', price: 890000, beds: 5, baths: 4, sqft: 3380, type: 'Home', year: 2016, intent: 'buy', features: ['Pool', 'Guest Suite', 'Outdoor Kitchen'], listingUrl: 'https://www.realtor.com/realestateandhomes-detail/1509-Memorial-Dr_Houston_TX_77007_M84621-22710' },
  { id: 9, state: 'Florida', city: 'Miami', neighborhood: 'Brickell', street: 'Brickell Avenue', title: 'Sunset Terrace Condo', price: 650000, beds: 2, baths: 2, sqft: 1400, type: 'Condo', year: 2020, intent: 'buy', features: ['Water View', 'Gym', 'Doorman'], listingUrl: 'https://www.realtor.com/realestateandhomes-detail/1300-Brickell-Bay-Dr-APT-1401_Miami_FL_33131_M65588-15973' },
  { id: 10, state: 'Florida', city: 'Miami', neighborhood: 'Coral Gables', street: 'Alhambra Circle', title: 'Coral Springs Retreat', price: 1125000, beds: 5, baths: 4.5, sqft: 3660, type: 'Home', year: 2019, intent: 'buy', features: ['Pool', 'Guest Suite', 'Backyard'], listingUrl: 'https://www.zillow.com/homedetails/4100-Alhambra-Cir-Coral-Gables-FL-33146/43800583_zpid/' },
  { id: 11, state: 'Florida', city: 'Miami', neighborhood: 'Brickell', street: 'SW 10th Street', title: 'Brickell Skyline Apartments', price: 3195, beds: 2, baths: 2, sqft: 1090, type: 'Apartment', year: 2023, intent: 'rent', features: ['Gym', 'Doorman', 'Water View'], listingUrl: 'https://www.apartments.com/solitair-brickell-miami-fl/1s76v46/' },
  { id: 12, state: 'Washington', city: 'Seattle', neighborhood: 'Ballard', street: 'Market Street', title: 'Beacon Harbor Townhome', price: 740000, beds: 3, baths: 2.5, sqft: 1760, type: 'Townhome', year: 2021, intent: 'buy', features: ['Rooftop Deck', 'Office', 'Walkable'], listingUrl: 'https://www.redfin.com/WA/Seattle/1753-NW-56th-St-98107/home/132219' },
  { id: 13, state: 'Washington', city: 'Seattle', neighborhood: 'Queen Anne', street: 'Queen Anne Avenue', title: 'Rainier View Cottage', price: 980000, beds: 4, baths: 3, sqft: 2520, type: 'Single Family', year: 2017, intent: 'buy', features: ['Backyard', 'Garage', 'Fireplace'], listingUrl: 'https://www.realtor.com/realestateandhomes-detail/2201-Queen-Anne-Ave-N_Seattle_WA_98109_M29837-61209' },
  { id: 14, state: 'Washington', city: 'Seattle', neighborhood: 'Queen Anne', street: '1st Avenue N', title: 'Queen Anne Residences', price: 2890, beds: 2, baths: 2, sqft: 1040, type: 'Apartment', year: 2022, intent: 'rent', features: ['Doorman', 'Gym', 'Walkable'], listingUrl: 'https://www.apartments.com/marq-queen-anne-seattle-wa/gf6ehsz/' },
  { id: 15, state: 'Tennessee', city: 'Nashville', neighborhood: 'Green Hills', street: 'Hillsboro Pike', title: 'Capitol Heights Home', price: 799000, beds: 4, baths: 3, sqft: 2700, type: 'Home', year: 2020, intent: 'buy', features: ['Office', 'Backyard', 'Garage'], listingUrl: 'https://www.realtor.com/realestateandhomes-detail/3905-Hillsboro-Pike_Nashville_TN_37215_M79448-13803' },
  { id: 16, state: 'Tennessee', city: 'Nashville', neighborhood: 'Green Hills', street: 'Abbott Martin Road', title: 'Green Hills Flats', price: 2390, beds: 2, baths: 2, sqft: 980, type: 'Apartment', year: 2024, intent: 'rent', features: ['Walkable', 'Gym', 'Doorman'], listingUrl: 'https://www.apartments.com/the-abbott-nashville-tn/4k3d8pk/' },
  { id: 17, state: 'California', city: 'Laguna Niguel', neighborhood: 'Bear Brand Ranch', street: 'Peppertree Bend', title: 'Bear Brand Estate', price: 2485000, beds: 5, baths: 4.5, sqft: 4200, type: 'Home', year: 2016, intent: 'buy', features: ['Pool', 'Backyard', 'Garage'], listingUrl: 'https://www.realtor.com/realestateandhomes-detail/1-Peppertree-Bnd_Laguna-Niguel_CA_92677' },
  { id: 18, state: 'California', city: 'Laguna Niguel', neighborhood: 'Marina Hills', street: 'Parc Vista', title: 'Marina Hills View Home', price: 1549000, beds: 4, baths: 3, sqft: 2810, type: 'Single Family', year: 1998, intent: 'buy', features: ['Office', 'Backyard', 'Fireplace'], listingUrl: 'https://www.redfin.com/CA/Laguna-Niguel/15-Parc-Vista-92677/home/5018237' },
  { id: 19, state: 'California', city: 'Laguna Niguel', neighborhood: 'Rancho Niguel', street: 'La Paz Road', title: 'Rancho Niguel Townhome', price: 899000, beds: 3, baths: 2.5, sqft: 1650, type: 'Townhome', year: 2001, intent: 'buy', features: ['Garage', 'Walkable', 'Office'], listingUrl: 'https://www.zillow.com/homedetails/28947-La-Paz-Rd-Laguna-Niguel-CA-92677/' },
  { id: 20, state: 'California', city: 'Laguna Niguel', neighborhood: 'Beacon Hill', street: 'Ridgeway Avenue', title: 'Beacon Hill Condo', price: 765000, beds: 2, baths: 2, sqft: 1220, type: 'Condo', year: 1989, intent: 'buy', features: ['Water View', 'Gym', 'Doorman'], listingUrl: 'https://www.realtor.com/realestateandhomes-detail/2-Ridgeway-Ave_Laguna-Niguel_CA_92677' },
  { id: 21, state: 'California', city: 'Laguna Niguel', neighborhood: 'Crown Valley', street: 'Crown Valley Parkway', title: 'Crown Valley Apartments', price: 3295, beds: 2, baths: 2, sqft: 1105, type: 'Apartment', year: 2022, intent: 'rent', features: ['Pool', 'Gym', 'Walkable'], listingUrl: 'https://www.apartments.com/crown-valley-apartments-laguna-niguel-ca/' },
  { id: 22, state: 'California', city: 'Laguna Niguel', neighborhood: 'Niguel Summit', street: 'Pacific Island Drive', title: 'Niguel Summit Rental', price: 4100, beds: 3, baths: 2.5, sqft: 1750, type: 'Home', year: 1995, intent: 'rent', features: ['Backyard', 'Garage', 'Water View'], listingUrl: 'https://www.zillow.com/homedetails/29336-Pacific-Island-Dr-Laguna-Niguel-CA-92677/' },
  { id: 23, state: 'California', city: 'Laguna Niguel', neighborhood: 'Laguna Heights', street: 'Golden Lantern', title: 'Laguna Heights Condo Lease', price: 2895, beds: 2, baths: 2, sqft: 1010, type: 'Condo', year: 1997, intent: 'rent', features: ['Walkable', 'Gym', 'Doorman'], listingUrl: 'https://www.realtor.com/apartments/Laguna-Niguel_CA' },
  { id: 24, state: 'California', city: 'Laguna Niguel', neighborhood: 'Kite Hill', street: 'Kite Hill Drive', title: 'Kite Hill Family Home', price: 1395000, beds: 4, baths: 3, sqft: 2490, type: 'Home', year: 1987, intent: 'buy', features: ['Backyard', 'Pool', 'Garage'], listingUrl: 'https://www.redfin.com/CA/Laguna-Niguel/28912-Kite-Hill-Dr-92677/home/4996588' }
];

const surveyQuestions = [
  { id: 'desiredState', label: "1) What's your desired state?", type: 'text', required: true },
  { id: 'desiredCity', label: "2) What's your desired city?", type: 'text', required: true },
  { id: 'propertyCategory', label: '3) Residential or commercial real estate?', type: 'select', required: true, options: ['Residential', 'Commercial'] },
  { id: 'commercialFocus', label: '4) Commercial focus area (submarket, corridor, ZIP, or intersection)', type: 'text', required: true, className: 'commercial-only', placeholder: 'e.g., Downtown Loop, 78701, I-35 corridor' },
  { id: 'locationPriority', label: '5) How important is location convenience?', type: 'select', required: true, options: ['Extremely important', 'Moderately important', 'Not important'] },
  { id: 'locationAnchors', label: '6) What places should this home be close to?', type: 'multi', className: 'residential-only', options: ['Work', 'School', 'Activities', 'Shopping'] },
  { id: 'workAddress', label: '6a) Work location address', type: 'text', className: 'location-address residential-only', anchorFor: 'Work' },
  { id: 'schoolAddress', label: '6b) School location address', type: 'text', className: 'location-address residential-only', anchorFor: 'School' },
  { id: 'activitiesAddress', label: '6c) Activities location address', type: 'text', className: 'location-address residential-only', anchorFor: 'Activities' },
  { id: 'shoppingAddress', label: '6d) Shopping location address', type: 'text', className: 'location-address residential-only', anchorFor: 'Shopping' },
  { id: 'budgetMin', label: '7) Minimum budget (USD)', type: 'number', min: 500, required: true },
  { id: 'budgetMax', label: '8) Maximum budget (USD)', type: 'number', min: 1000, required: true },
  { id: 'propertyType', label: '9) Residential property type', type: 'select', required: true, className: 'residential-only', options: ['Apartment', 'Townhome', 'Condo', 'Home', 'Single Family', 'Loft', 'Duplex', 'Any'] },
  { id: 'commercialType', label: '9) Commercial property type', type: 'select', required: true, className: 'commercial-only', options: ['Office', 'Retail', 'Industrial', 'Warehouse', 'Flex', 'Mixed Use', 'Medical', 'Land', 'Commercial Any'] },
  { id: 'purchaseGoal', label: '10) Renting or buying?', type: 'select', required: true, options: ['Renting', 'Buying'] },
  { id: 'paymentPlan', label: '11) If buying, how are you planning to pay?', type: 'select', options: ['Not buying (renting)', 'Cash', 'Pre-approved mortgage', 'Mortgage - in progress', 'Need financing help'] },
  { id: 'bedsMin', label: '12) Minimum bedrooms (optional)', type: 'number', min: 1, max: 8, className: 'residential-only' },
  { id: 'bathsMin', label: '13) Minimum bathrooms (optional)', type: 'number', min: 1, max: 8, step: 0.5, className: 'residential-only' },
  { id: 'sqftMin', label: '14) Minimum square footage', type: 'number', min: 400, required: true },
  { id: 'yearBuiltMin', label: '15) Oldest acceptable build year', type: 'number', min: 1900, max: 2026, required: true },
  { id: 'mustHaveFeatures', label: '16) Additional features (optional)', type: 'multi', className: 'residential-only', options: ['Office', 'Backyard', 'Pool', 'Garage', 'Smart Home', 'Rooftop Deck', 'Guest Suite', 'Gym', 'Doorman', 'Walkable', 'Fireplace', 'Water View'] },
  { id: 'commercialFeatures', label: '16) Commercial features (optional)', type: 'multi', className: 'commercial-only', options: ['Loading Dock', 'Drive-In Doors', 'High Ceilings', 'Dock-High', 'Cold Storage', 'Outdoor Storage', 'Heavy Power', '3-Phase Power', 'Fiber Ready', 'Large Parking Lot', 'Corner Lot', 'Signage Rights', 'Elevators', 'Truck Access', 'Medical Buildout', 'Flex Space'] },
  { id: 'timeline', label: '17) Purchase timeline', type: 'select', required: true, options: ['0-3 months', '3-6 months', '6-12 months', '12+ months'] },
  { id: 'notes', label: '18) Any additional details?', type: 'textarea' }
];

const agentForm = document.getElementById('agent-form');
const inviteForm = document.getElementById('invite-form');
const buyerForm = document.getElementById('buyer-form');
const surveyForm = document.getElementById('survey-form');

const agentStatus = document.getElementById('agent-status');
const buyerStatus = document.getElementById('buyer-status');
const inviteStatus = document.getElementById('invite-status');
const surveyStatus = document.getElementById('survey-status');
const resultsStatus = document.getElementById('results-status');

const inviteHint = document.getElementById('invite-hint');
const surveyLocked = document.getElementById('survey-locked');
const surveyPanel = document.getElementById('survey-panel');
const resultsPanel = document.getElementById('results-panel');
const resultsEmpty = document.getElementById('results-empty');
const resultsEl = document.getElementById('results');
const saveListingsBtn = document.getElementById('save-listings-btn');
const historyStatus = document.getElementById('history-status');
const historyEmpty = document.getElementById('history-empty');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const savedViewPanel = document.getElementById('saved-view-panel');
const backToResultsBtn = document.getElementById('back-to-results-btn');
const savedViewMeta = document.getElementById('saved-view-meta');
const savedViewList = document.getElementById('saved-view-list');
const resultsMapEl = document.getElementById('results-map');
const savedMapEl = document.getElementById('saved-map');
const offersPanel = document.getElementById('offers-panel');
const offersStatus = document.getElementById('offers-status');
const offersEmpty = document.getElementById('offers-empty');
const offersList = document.getElementById('offers-list');
const offerModal = document.getElementById('offer-modal');
const offerForm = document.getElementById('offer-form');
const offerProperty = document.getElementById('offer-property');
const offerRecommendation = document.getElementById('offer-recommendation');
const offerResult = document.getElementById('offer-result');
const offerAcceptance = document.getElementById('offer-acceptance');
const offerImprove = document.getElementById('offer-improve');
const closeOfferBtn = document.getElementById('close-offer-btn');
const HISTORY_KEY = 'estaterank_history_v2';
const OFFERS_KEY = 'estaterank_offers_v1';
const ACCOUNTS_KEY = 'estaterank_accounts_v1';
const SESSION_KEY = 'estaterank_session_v1';
const geocodeCache = new Map();
let activeOfferMatch = null;
let pendingRole = null;
const roleIntroConfig = {
  agent: {
    title: 'Agent Workspace Overview',
    continueLabel: 'Continue as Agent',
    description: 'Agents use EstateRank to onboard buyers fast, collect intent data, and deliver ranked listings with offer-ready insights. Create an account, send a survey invite, and manage offers in one command center.'
  },
  buyer: {
    title: 'Buyer Workspace Overview',
    continueLabel: 'Continue as Buyer',
    description: 'Buyers use EstateRank to define priorities, get AI-ranked listings, and build an offer packet quickly. Complete the survey, review ranked matches, and move from shortlist to offer with clarity.'
  }
};

function setBadge(element, text, tone = 'default') {
  element.textContent = text;
  if (tone === 'good') {
    element.style.color = '#136c4f';
    element.style.background = 'rgba(24, 160, 114, 0.15)';
    element.style.borderColor = 'rgba(24, 160, 114, 0.3)';
    return;
  }
  if (tone === 'warning') {
    element.style.color = '#9a590b';
    element.style.background = 'rgba(255, 187, 86, 0.2)';
    element.style.borderColor = 'rgba(255, 187, 86, 0.35)';
    return;
  }
  element.style.color = '#1f56ba';
  element.style.background = 'rgba(22, 112, 255, 0.13)';
  element.style.borderColor = 'rgba(22, 112, 255, 0.24)';
}

function switchTab(tab) {
  tabs.forEach((node) => {
    const isActive = node.dataset.tab === tab;
    node.classList.toggle('is-active', isActive);
    node.setAttribute('aria-selected', String(isActive));
  });

  Object.entries(tabPanels).forEach(([key, panel]) => {
    panel.classList.toggle('is-active', key === tab);
  });
}

tabs.forEach((tabButton) => {
  tabButton.addEventListener('click', () => switchTab(tabButton.dataset.tab));
});

function showLanding() {
  landingScreen.classList.remove('hidden');
  introModal.classList.add('hidden');
  roleScreen.classList.add('hidden');
  appHero.classList.add('hidden');
  appShell.classList.add('hidden');
}

function showRoleSelection() {
  landingScreen.classList.add('hidden');
  introModal.classList.add('hidden');
  roleScreen.classList.remove('hidden');
  appHero.classList.add('hidden');
  appShell.classList.add('hidden');
}

function showWorkspace(role) {
  landingScreen.classList.add('hidden');
  introModal.classList.add('hidden');
  roleScreen.classList.add('hidden');
  appHero.classList.remove('hidden');
  appShell.classList.remove('hidden');
  switchTab(role);
}

function openIntroExperience(role) {
  const selectedRole = roleIntroConfig[role] ? role : 'buyer';
  pendingRole = selectedRole;
  const config = roleIntroConfig[selectedRole];
  introModal.classList.remove('hidden');
  continueAfterIntroBtn.disabled = false;
  continueAfterIntroBtn.textContent = config.continueLabel;
  introTitle.textContent = config.title;
  introCaption.textContent = config.description;
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function loadAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
  } catch (_error) {
    return {};
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function accountStorageKey(role, email) {
  return `${role}:${normalizeEmail(email)}`;
}

function loginAccount(role, email, password) {
  const key = accountStorageKey(role, email);
  const accounts = loadAccounts();
  const existing = accounts[key];
  if (!existing) {
    throw new Error('No account found for this email.');
  }
  if (existing.password !== password) {
    throw new Error('Incorrect password for this email. Use the original password.');
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify({ role, email }));
  return existing;
}

function upsertAccount(role, payload) {
  const email = normalizeEmail(payload.email);
  const key = accountStorageKey(role, email);
  const accounts = loadAccounts();
  const existing = accounts[key];
  if (existing && existing.password !== payload.password) {
    throw new Error('Incorrect password for this email. Use the original password.');
  }
  accounts[key] = {
    role,
    email,
    name: payload.name,
    phone: payload.phone || '',
    brokerage: payload.brokerage || '',
    password: payload.password
  };
  saveAccounts(accounts);
  localStorage.setItem(SESSION_KEY, JSON.stringify({ role, email }));
  return accounts[key];
}

function currentHistoryKey() {
  const buyerEmail = normalizeEmail(state.buyer?.email || '');
  return buyerEmail ? `${HISTORY_KEY}_${buyerEmail}` : HISTORY_KEY;
}

function currentOffersKey() {
  const buyerEmail = normalizeEmail(state.buyer?.email || '');
  return buyerEmail ? `${OFFERS_KEY}_${buyerEmail}` : OFFERS_KEY;
}

function clearMap(mapRef, element) {
  if (!mapRef) return null;
  mapRef.remove();
  if (element) element.innerHTML = '';
  return null;
}

async function geocodeAddress(raw) {
  const query = String(raw || '').trim();
  if (!query) return null;
  if (geocodeCache.has(query)) return geocodeCache.get(query);
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`);
    if (!response.ok) return null;
    const rows = await response.json();
    const first = rows[0];
    const point = first ? { lat: Number(first.lat), lng: Number(first.lon) } : null;
    geocodeCache.set(query, point);
    return point;
  } catch (_error) {
    return null;
  }
}

async function renderMapInto(element, mapSlot, matches, answers) {
  if (!window.L || !element || !matches.length) {
    if (element) element.classList.add('hidden');
    return mapSlot;
  }
  element.classList.remove('hidden');
  if (mapSlot) {
    mapSlot.remove();
    element.innerHTML = '';
  }

  const map = window.L.map(element).setView([39.5, -98.35], 4);
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const bounds = [];
  const propertyIcon = window.L.divIcon({
    className: 'map-pin property-pin',
    html: '<span>P</span>',
    iconSize: [26, 26]
  });
  const targetIcon = window.L.divIcon({
    className: 'map-pin target-pin',
    html: '<span>T</span>',
    iconSize: [26, 26]
  });

  for (const home of matches) {
    const address = `${home.street || ''}, ${home.city || answers?.desiredCity || ''}, ${home.state || answers?.desiredState || ''}`;
    const point = await geocodeAddress(address);
    if (!point) continue;
    bounds.push([point.lat, point.lng]);
    window.L.marker([point.lat, point.lng], { icon: propertyIcon })
      .addTo(map)
      .bindPopup(`<strong>${home.title || 'Property'}</strong><br>${home.city || ''} ${home.state || ''}`);
  }

  const targets = Array.isArray(answers?.locationTargets) ? answers.locationTargets : [];
  for (const target of targets) {
    const point = await geocodeAddress(target.address);
    if (!point) continue;
    bounds.push([point.lat, point.lng]);
    window.L.marker([point.lat, point.lng], { icon: targetIcon })
      .addTo(map)
      .bindPopup(`<strong>${target.name}</strong><br>${target.address}`);
  }

  if (bounds.length) {
    map.fitBounds(bounds, { padding: [30, 30] });
  }
  return map;
}

function createQuestionNode(q) {
  const wrapper = document.createElement('div');
  wrapper.className = q.type === 'textarea' ? 'question full' : 'question';
  if (q.className) {
    q.className.split(' ').filter(Boolean).forEach((name) => wrapper.classList.add(name));
  }
  if (q.anchorFor) wrapper.dataset.anchorFor = q.anchorFor;

  const title = document.createElement('p');
  title.textContent = q.label;
  wrapper.appendChild(title);

  if (q.type === 'text' || q.type === 'number') {
    const input = document.createElement('input');
    input.type = q.type;
    input.name = q.id;
    if (q.placeholder) input.placeholder = q.placeholder;
    if (q.required) {
      input.required = true;
      input.dataset.required = 'true';
    }
    if (q.min !== undefined) input.min = String(q.min);
    if (q.max !== undefined) input.max = String(q.max);
    if (q.step !== undefined) input.step = String(q.step);
    wrapper.appendChild(input);
    return wrapper;
  }

  if (q.type === 'textarea') {
    const input = document.createElement('textarea');
    input.name = q.id;
    if (q.required) {
      input.required = true;
      input.dataset.required = 'true';
    }
    wrapper.appendChild(input);
    return wrapper;
  }

  if (q.type === 'select') {
    const select = document.createElement('select');
    select.name = q.id;
    if (q.required) {
      select.required = true;
      select.dataset.required = 'true';
    }

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Select an option';
    placeholder.disabled = true;
    placeholder.selected = true;
    select.appendChild(placeholder);

    q.options.forEach((opt) => {
      const option = document.createElement('option');
      option.value = opt;
      option.textContent = opt;
      select.appendChild(option);
    });

    wrapper.appendChild(select);
    return wrapper;
  }

  if (q.type === 'multi') {
    const options = document.createElement('div');
    options.className = 'inline-options';

    q.options.forEach((opt) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = q.id;
      input.value = opt;
      label.appendChild(input);
      label.appendChild(document.createTextNode(opt));
      options.appendChild(label);
    });

    wrapper.appendChild(options);
    return wrapper;
  }

  return wrapper;
}

function renderSurvey() {
  surveyForm.innerHTML = '';
  surveyQuestions.forEach((q) => surveyForm.appendChild(createQuestionNode(q)));

  const actions = document.createElement('div');
  actions.className = 'survey-actions';
  actions.innerHTML = '<button type="submit" class="btn btn-primary">Submit Survey + Find Homes</button>';
  surveyForm.appendChild(actions);

  const anchors = surveyForm.querySelectorAll('input[name="locationAnchors"]');
  anchors.forEach((checkbox) => checkbox.addEventListener('change', updateLocationAddressVisibility));
  const categorySelect = surveyForm.querySelector('select[name="propertyCategory"]');
  if (categorySelect) {
    categorySelect.addEventListener('change', updateSurveyVisibility);
  }
  updateSurveyVisibility();
  updateLocationAddressVisibility();
}

function formDataToObject(form) {
  const data = new FormData(form);
  const out = {};
  surveyQuestions.forEach((q) => {
    if (q.type === 'multi') {
      out[q.id] = data.getAll(q.id);
    } else if (q.type === 'number') {
      const raw = data.get(q.id);
      out[q.id] = raw ? Number(raw) : null;
    } else {
      out[q.id] = data.get(q.id);
    }
  });
  const selected = out.locationAnchors || [];
  const selectedTargets = selected.map((name) => {
    const key = `${name.toLowerCase()}Address`;
    return { name, address: String(out[key] || '').trim() };
  }).filter((x) => x.address);
  const addressFields = [
    { name: 'Work', key: 'workAddress' },
    { name: 'School', key: 'schoolAddress' },
    { name: 'Activities', key: 'activitiesAddress' },
    { name: 'Shopping', key: 'shoppingAddress' }
  ];
  const explicitTargets = addressFields
    .map((field) => ({ name: field.name, address: String(out[field.key] || '').trim() }))
    .filter((x) => x.address);
  const mergedTargets = [...selectedTargets];
  explicitTargets.forEach((target) => {
    if (!mergedTargets.some((existing) => existing.name === target.name && existing.address === target.address)) {
      mergedTargets.push(target);
    }
  });
  const isCommercial = normalizeText(out.propertyCategory) === 'commercial';
  if (out.bedsMin == null) out.bedsMin = 0;
  if (out.bathsMin == null) out.bathsMin = 0;
  if (isCommercial) {
    out.locationTargets = [];
    out.propertyType = out.commercialType === 'Commercial Any' ? 'Any' : out.commercialType;
    out.targetArea = String(out.commercialFocus || out.desiredCity || '').trim();
    out.mustHaveFeatures = Array.isArray(out.commercialFeatures) ? out.commercialFeatures : [];
  } else {
    out.locationTargets = mergedTargets;
    out.targetArea = out.locationPriority === 'Not important'
      ? ''
      : (out.locationTargets[0]?.address || String(out.desiredCity || ''));
    if (!Array.isArray(out.mustHaveFeatures)) out.mustHaveFeatures = [];
  }
  return out;
}

function updateLocationAddressVisibility() {
  const categorySelect = surveyForm.querySelector('select[name="propertyCategory"]');
  const category = normalizeText(categorySelect ? categorySelect.value : 'Residential');
  const isCommercial = category === 'commercial';
  if (isCommercial) {
    surveyForm.querySelectorAll('.location-address').forEach((node) => {
      node.style.display = 'none';
      const input = node.querySelector('input');
      if (input) input.required = false;
    });
    return;
  }
  const selected = new Set(Array.from(surveyForm.querySelectorAll('input[name="locationAnchors"]:checked')).map((n) => n.value));
  surveyForm.querySelectorAll('.location-address').forEach((node) => {
    const shouldShow = selected.has(node.dataset.anchorFor);
    node.style.display = shouldShow ? '' : 'none';
    const input = node.querySelector('input');
    if (input) input.required = shouldShow;
  });
}

function updateSurveyVisibility() {
  const categorySelect = surveyForm.querySelector('select[name="propertyCategory"]');
  const category = normalizeText(categorySelect ? categorySelect.value : 'Residential');
  const isCommercial = category === 'commercial';
  const toggleGroup = (selector, visible) => {
    surveyForm.querySelectorAll(selector).forEach((node) => {
      node.style.display = visible ? '' : 'none';
      node.querySelectorAll('input, select, textarea').forEach((input) => {
        if (!visible) {
          input.required = false;
          if (input.type === 'checkbox') input.checked = false;
        } else if (input.dataset.required === 'true') {
          input.required = true;
        }
      });
    });
  };
  toggleGroup('.residential-only', !isCommercial);
  toggleGroup('.commercial-only', isCommercial);
  updateLocationAddressVisibility();
}

function scoreListing(listing, answers) {
  let score = 0;
  const reasons = [];
  const isBuying = answers.purchaseGoal === 'Buying';
  const listingIntentMatches = isBuying ? listing.intent === 'buy' : listing.intent === 'rent';
  const stateOk = stateMatchesInput(listing.state, answers.desiredState);
  const cityOk = cityMatchesInput(listing.city, answers.desiredCity);
  const areaInput = normalizeText(answers.targetArea);
  const areaOk = normalizeText(listing.neighborhood).includes(areaInput) || normalizeText(listing.street).includes(areaInput);

  if (stateOk) score += 22;
  if (cityOk) score += 24;
  if (areaOk) {
    score += 26;
    reasons.push(`Area match (${listing.neighborhood})`);
  }

  if (listingIntentMatches) {
    score += 28;
    reasons.push(isBuying ? 'For-sale listing' : 'Rental listing');
  } else {
    score -= 14;
  }

  if (listing.price >= answers.budgetMin && listing.price <= answers.budgetMax) {
    score += 30;
    reasons.push('Within budget range');
  }

  const propertyAliases = {
    Home: ['Home', 'Single Family'],
    Homes: ['Home', 'Single Family'],
    Apartment: ['Apartment'],
    Condo: ['Condo'],
    Townhome: ['Townhome'],
    'Single Family': ['Single Family'],
    Loft: ['Loft'],
    Duplex: ['Duplex'],
    Office: ['Office'],
    Retail: ['Retail'],
    Industrial: ['Industrial'],
    Warehouse: ['Warehouse'],
    Flex: ['Flex'],
    'Mixed Use': ['Mixed Use'],
    Medical: ['Medical'],
    Land: ['Land']
  };
  const desiredTypes = propertyAliases[answers.propertyType] || [answers.propertyType];
  if (answers.propertyType === 'Any' || desiredTypes.includes(listing.type)) {
    score += 12;
    reasons.push(`Property type fit (${listing.type})`);
  }

  if (listing.beds >= answers.bedsMin) score += 10;
  if (listing.baths >= answers.bathsMin) score += 10;
  if (listing.sqft >= answers.sqftMin) score += 8;
  if (listing.year >= answers.yearBuiltMin) score += 5;

  const mustHave = answers.mustHaveFeatures || [];
  const matched = mustHave.filter((feature) => listing.features.includes(feature));
  score += matched.length * 6;
  if (matched.length) {
    reasons.push(`Features matched: ${matched.join(', ')}`);
  }

  return { score, reasons };
}

function propertyTypeMatches(listing, answers) {
  const propertyAliases = {
    Home: ['Home', 'Single Family'],
    Homes: ['Home', 'Single Family'],
    Apartment: ['Apartment'],
    Condo: ['Condo'],
    Townhome: ['Townhome'],
    'Single Family': ['Single Family'],
    Loft: ['Loft'],
    Duplex: ['Duplex'],
    Office: ['Office'],
    Retail: ['Retail'],
    Industrial: ['Industrial'],
    Warehouse: ['Warehouse'],
    Flex: ['Flex'],
    'Mixed Use': ['Mixed Use'],
    Medical: ['Medical'],
    Land: ['Land']
  };
  if (answers.propertyType === 'Any') return true;
  const desiredTypes = propertyAliases[answers.propertyType] || [answers.propertyType];
  return desiredTypes.includes(listing.type);
}

function listingMatchesAnswers(listing, answers, mode = 'strict') {
  const isBuying = answers.purchaseGoal === 'Buying';
  const areaInput = normalizeText(answers.targetArea);
  const areaOk = !areaInput || normalizeText(listing.neighborhood).includes(areaInput) || normalizeText(listing.street).includes(areaInput);
  const intentOk = isBuying ? listing.intent === 'buy' : listing.intent === 'rent';
  const typeOk = propertyTypeMatches(listing, answers);
  const bedsOk = listing.beds >= answers.bedsMin;
  const bathsOk = listing.baths >= answers.bathsMin;
  const sqftOk = listing.sqft >= answers.sqftMin;
  const yearOk = listing.year >= answers.yearBuiltMin;
  const mustHave = answers.mustHaveFeatures || [];
  const matchedCount = mustHave.filter((feature) => listing.features.includes(feature)).length;
  const allMustHaveOk = mustHave.length ? matchedCount === mustHave.length : true;

  let budgetOk = listing.price >= answers.budgetMin && listing.price <= answers.budgetMax;
  if (mode === 'relaxed_budget') {
    const min = Math.max(0, Math.floor(answers.budgetMin * 0.85));
    const max = Math.ceil(answers.budgetMax * 1.15);
    budgetOk = listing.price >= min && listing.price <= max;
  }

  if (mode === 'strict') {
    return areaOk && intentOk && typeOk && budgetOk && bedsOk && bathsOk && sqftOk && yearOk && allMustHaveOk;
  }
  if (mode === 'relaxed_area') {
    return intentOk && typeOk && budgetOk && bedsOk && bathsOk && sqftOk && yearOk && allMustHaveOk;
  }
  if (mode === 'relaxed_budget') {
    return intentOk && typeOk && budgetOk && bedsOk && bathsOk && sqftOk && yearOk && allMustHaveOk;
  }
  if (mode === 'relaxed_features') {
    const featureThreshold = mustHave.length ? Math.ceil(mustHave.length * 0.6) : 0;
    return intentOk && typeOk && budgetOk && bedsOk && bathsOk && sqftOk && yearOk && matchedCount >= featureThreshold;
  }
  return false;
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatMoney(value) {
  if (!Number.isFinite(Number(value))) return 'N/A';
  return `$${Number(value).toLocaleString()}`;
}

function toInputDate(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

function addDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function resolvePurchaseGoal(match) {
  if (state.surveyAnswers?.purchaseGoal) return state.surveyAnswers.purchaseGoal;
  if (match?.intent === 'rent') return 'Renting';
  if (match?.intent === 'buy') return 'Buying';
  return 'Buying';
}

function offerDefaults(match) {
  const goal = resolvePurchaseGoal(match);
  const isBuying = normalizeText(goal) === 'buying';
  const price = Number(match?.price || 0);
  const fallback = Number(state.surveyAnswers?.budgetMax || 0);
  const base = price || fallback || 0;
  const earnest = base ? Math.round(base * 0.01) : 0;
  const down = isBuying ? Math.round(base * 0.2) : 0;
  return {
    offerPrice: base,
    earnestMoney: earnest,
    downPayment: down,
    financingType: isBuying ? 'Conventional Loan' : 'Other',
    closingDate: toInputDate(addDays(30)),
    expirationDate: toInputDate(addDays(2)),
    inspectionDays: 10,
    sellerCredits: 0
  };
}

function offerImproveText(acceptanceProbability) {
  const score = Number(acceptanceProbability || 0);
  if (score >= 75) {
    return 'High probability. Keep terms clean, include proof of funds, and stay flexible on close date.';
  }
  if (score >= 55) {
    return 'Moderate probability. Increase earnest money, shorten inspection timelines, or offer flexible close windows.';
  }
  return 'Low probability. Consider improving price, larger earnest money, tighter contingencies, or stronger financing proof.';
}

function hashString(value) {
  const input = String(value || '');
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash << 5) - hash) + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function cityMatchesInput(listingCity, desiredCity) {
  const listing = normalizeText(listingCity);
  const desired = normalizeText(desiredCity);
  if (!listing || !desired) return false;
  if (listing === desired) return true;
  if (desired.includes(',')) {
    const primary = desired.split(',')[0].trim();
    if (listing === primary) return true;
  }
  return desired.includes(listing) || listing.includes(desired);
}

function stateMatchesInput(listingState, desiredState) {
  const aliases = {
    tx: 'texas',
    texas: 'texas',
    ca: 'california',
    california: 'california',
    fl: 'florida',
    florida: 'florida',
    wa: 'washington',
    washington: 'washington',
    tn: 'tennessee',
    tennessee: 'tennessee'
  };
  const listing = aliases[normalizeText(listingState)] || normalizeText(listingState);
  const desiredRaw = normalizeText(desiredState);
  const desired = aliases[desiredRaw] || desiredRaw;
  if (!listing || !desired) return false;
  return listing === desired || desired.includes(listing) || listing.includes(desired);
}

function rankListings(answers) {
  const inStateCity = listings.filter((listing) => {
    return stateMatchesInput(listing.state, answers.desiredState) && cityMatchesInput(listing.city, answers.desiredCity);
  });

  if (!inStateCity.length) {
    state.matchContext = 'none';
    return [];
  }

  const stages = [
    { key: 'strict', mode: 'strict', label: 'all' },
    { key: 'relaxed_area', mode: 'relaxed_area', label: 'area-relaxed' },
    { key: 'relaxed_budget', mode: 'relaxed_budget', label: 'budget-relaxed' },
    { key: 'relaxed_features', mode: 'relaxed_features', label: 'features-relaxed' }
  ];

  for (const stage of stages) {
    const filtered = inStateCity.filter((listing) => listingMatchesAnswers(listing, answers, stage.mode));
    if (filtered.length) {
      state.matchContext = stage.label;
      return filtered
        .map((listing) => ({ ...listing, ...scoreListing(listing, answers) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);
    }
  }

  state.matchContext = 'none';
  return [];
}

function renderResults(matches) {
  if (!matches.length) {
    resultsMapEl.classList.add('hidden');
    state.resultsMap = clearMap(state.resultsMap, resultsMapEl);
    saveListingsBtn.classList.add('hidden');
    resultsEl.classList.add('hidden');
    resultsEmpty.classList.remove('hidden');
    if (state.liveError) {
      setBadge(resultsStatus, 'Live search failed', 'warning');
      resultsEmpty.textContent = `Live search error: ${state.liveError}`;
      return;
    }
    setBadge(resultsStatus, 'No matches for this state/city', 'warning');
    resultsEmpty.textContent = `No listings found in ${state.surveyAnswers.desiredCity}, ${state.surveyAnswers.desiredState}. Try a nearby neighborhood, adjust budget, or a different city in the same state.`;
    return;
  }

  resultsEmpty.classList.add('hidden');
  resultsEl.classList.remove('hidden');
  saveListingsBtn.classList.remove('hidden');
  resultsMapEl.classList.remove('hidden');

  const surveyState = state.surveyAnswers.desiredState;
  const surveyCity = state.surveyAnswers.desiredCity;
  const surveyArea = state.surveyAnswers.targetArea || 'city-wide';
  const modeText = state.matchContext === 'live'
    ? 'Advanced live web matching from listing sites.'
    : state.matchContext === 'fallback'
    ? `Live provider unavailable. Showing local sample listings instead. ${state.liveError ? `Issue: ${state.liveError}` : ''}`
    : state.matchContext === 'all'
    ? 'Matched against all survey requirements.'
    : state.matchContext === 'area-relaxed'
      ? 'Matched all survey requirements, with area relaxed to city-wide.'
      : state.matchContext === 'budget-relaxed'
        ? 'Matched all requirements with a small budget flexibility.'
        : state.matchContext === 'features-relaxed'
          ? 'Matched requirements with partial must-have feature flexibility.'
          : 'No valid in-city inventory matched.';

  resultsEl.innerHTML = `<p class="result-head">Filtered by state: ${surveyState}, city: ${surveyCity}, location focus: ${surveyArea}. ${modeText}</p>`;

  matches.forEach((home, i) => {
    const hasDetails = Number.isFinite(home.price) && Number.isFinite(home.beds) && Number.isFinite(home.baths) && Number.isFinite(home.sqft);
    const details = hasDetails
      ? ` • $${home.price.toLocaleString()} • ${home.beds} bd / ${home.baths} ba • ${home.sqft.toLocaleString()} sqft`
      : '';
    const commute = Number.isFinite(home.commuteScore)
      ? ` • Commute/Location Fit: ${home.commuteScore}/100`
      : '';
    const intentLabel = home.intent === 'rent' ? 'For Rent' : home.intent === 'buy' ? 'For Sale' : 'Listing';
    const reasonsText = Array.isArray(home.reasons) ? home.reasons.slice(0, 3).join(' • ') : 'Strong overall fit.';
    const proximity = home.proximitySummary ? `<p class="reasons">${home.proximitySummary}</p>` : '';
    const card = document.createElement('article');
    card.className = 'match-card';
    card.innerHTML = `
      <div class="match-top">
        <h3 class="match-title">${i + 1}. ${home.title}</h3>
        <span class="score">${home.score} Match Score</span>
      </div>
      <p class="meta">${home.city} • ${home.neighborhood} • ${home.street}${details}${commute} • ${intentLabel}</p>
      <p class="reasons">${reasonsText}</p>
      ${proximity}
      <div class="match-actions">
        <a class="match-link" href="${home.listingUrl}" target="_blank" rel="noopener noreferrer">Open listing</a>
        <button type="button" class="btn btn-secondary" data-offer-index="${i}" data-offer-source="results">Make Offer</button>
      </div>
    `;
    resultsEl.appendChild(card);
  });

  setBadge(resultsStatus, `${matches.length} listing links generated`, 'good');
  void renderMapInto(resultsMapEl, state.resultsMap, matches, state.surveyAnswers).then((map) => {
    state.resultsMap = map;
  });
}

function finalMatchPassesSurvey(match, answers) {
  const isBuying = answers.purchaseGoal === 'Buying';
  const text = normalizeText(`${match.title || ''} ${match.neighborhood || ''} ${match.street || ''} ${match.listingUrl || ''}`);
  const stateOk = stateMatchesInput(match.state || '', answers.desiredState) || text.includes(normalizeText(answers.desiredState));
  const cityOk = cityMatchesInput(match.city || '', answers.desiredCity) || text.includes(normalizeText(answers.desiredCity));
  if (!stateOk || !cityOk) return false;

  const intentOk = isBuying ? (match.intent === 'buy' || text.includes('for sale')) : (match.intent === 'rent' || text.includes('for rent'));
  if (!intentOk) return false;

  if (answers.propertyType !== 'Any') {
    const type = normalizeText(answers.propertyType);
    const structuredType = normalizeText(match.type || '');
    const domain = (() => {
      try { return new URL(match.listingUrl).hostname; } catch (_error) { return ''; }
    })();
    const typeTokens = {
      apartment: ['apartment', 'apartments', ' apt '],
      condo: ['condo', 'condominium'],
      townhome: ['townhome', 'townhouse'],
      homes: ['home', 'house', 'single family'],
      home: ['home', 'house', 'single family'],
      'single family': ['single family', 'house', 'home'],
      loft: ['loft'],
      duplex: ['duplex'],
      office: ['office', 'workspace', 'suite'],
      retail: ['retail', 'storefront', 'shop'],
      industrial: ['industrial', 'warehouse', 'distribution'],
      warehouse: ['warehouse', 'distribution'],
      flex: ['flex', 'industrial'],
      'mixed use': ['mixed use', 'mixed-use'],
      medical: ['medical', 'clinic', 'healthcare'],
      land: ['land', 'lot', 'acre']
    };
    const tokens = typeTokens[type] || [type];
    const tokenOk = tokens.some((t) => text.includes(t.trim()));
    const structuredOk = structuredType && tokens.some((t) => structuredType.includes(t.trim()));
    const apartmentDomainOk = type === 'apartment' ? domain.includes('apartments.com') : true;
    if (!(tokenOk || structuredOk || apartmentDomainOk)) return false;
  }

  return true;
}

async function fetchAiMatches(answers) {
  try {
    const response = await fetch('/api/ai-matches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || 'Live matching request failed.');
    }
    return { matches: payload.matches || [], source: payload.source || 'unknown', meta: payload.meta || {}, error: null };
  } catch (error) {
    return { matches: [], source: null, meta: {}, error: error.message || 'Live matching failed' };
  }
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(currentHistoryKey()) || '[]');
  } catch (_error) {
    return [];
  }
}

function saveHistoryEntry(entry) {
  const rows = loadHistory();
  rows.unshift(entry);
  localStorage.setItem(currentHistoryKey(), JSON.stringify(rows.slice(0, 25)));
}

function clearHistory() {
  localStorage.removeItem(currentHistoryKey());
}

function loadOffers() {
  try {
    return JSON.parse(localStorage.getItem(currentOffersKey()) || '[]');
  } catch (_error) {
    return [];
  }
}

function saveOfferEntry(entry) {
  const rows = loadOffers();
  rows.unshift(entry);
  localStorage.setItem(currentOffersKey(), JSON.stringify(rows.slice(0, 25)));
}

function renderOffers() {
  const rows = loadOffers();
  if (!offersPanel) return;
  if (!rows.length) {
    offersList.classList.add('hidden');
    offersEmpty.classList.remove('hidden');
    setBadge(offersStatus, 'No offers yet');
    return;
  }
  offersEmpty.classList.add('hidden');
  offersList.classList.remove('hidden');
  setBadge(offersStatus, `${rows.length} offer${rows.length > 1 ? 's' : ''}`, 'good');
  offersList.innerHTML = '';
  rows.forEach((row) => {
    const card = document.createElement('article');
    card.className = 'offer-item';
    const address = row.property?.address || row.property?.title || 'Offer';
    const statusClass = row.status === 'Package ready' ? 'status-pill success' : 'status-pill';
    card.innerHTML = `
      <div class="offer-head">
        <p class="offer-title">${address}</p>
        <span class="${statusClass}">${row.status || 'Draft'}</span>
      </div>
      <p class="offer-meta-text">${row.createdAt || ''} • Offer: ${formatMoney(row.offer?.offerPrice || 0)}</p>
      ${row.contractUrl ? `<a class="match-link" href="${row.contractUrl}" target="_blank" rel="noopener noreferrer">Open offer packet</a>` : ''}
    `;
    offersList.appendChild(card);
  });
}

function monthlyPI(principal, annualRate, years) {
  if (principal <= 0 || annualRate <= 0 || years <= 0) return 0;
  const r = annualRate / 12;
  const n = years * 12;
  const x = Math.pow(1 + r, n);
  return principal * ((r * x) / (x - 1));
}

function stateTaxRate(stateInput) {
  const state = normalizeText(stateInput);
  const map = {
    texas: 0.018,
    california: 0.011,
    florida: 0.0098,
    washington: 0.0094,
    tennessee: 0.0074,
    'new york': 0.016,
    illinois: 0.020,
    colorado: 0.006
  };
  return map[state] || 0.011;
}

function buildPhase1Report(match, answers) {
  const isBuying = normalizeText(answers.purchaseGoal) === 'buying';
  const price = Number(match.price || 0);
  const budgetMin = Number(answers.budgetMin || 0);
  const budgetMax = Number(answers.budgetMax || 0);
  const budgetMid = budgetMin && budgetMax ? (budgetMin + budgetMax) / 2 : 0;
  const fitDelta = budgetMid ? Math.abs(price - budgetMid) / budgetMid : 1;
  const sqft = Number(match.sqft || 0);
  const propertyType = normalizeText(match.type || answers.propertyType || '');
  const stateInput = answers.desiredState || match.state || '';
  const paymentPlan = normalizeText(answers.paymentPlan || '');

  let monthlyHousing = 0;
  let breakdown = [];
  let assumptions = [];
  let stressTestMonthly = 0;

  if (isBuying) {
    const isCash = paymentPlan.includes('cash');
    const downRate = isCash
      ? 1
      : paymentPlan.includes('pre approved')
        ? 0.2
        : paymentPlan.includes('in progress')
          ? 0.15
          : 0.1;
    const annualRate = isCash
      ? 0
      : paymentPlan.includes('pre approved')
        ? 0.0645
        : paymentPlan.includes('in progress')
          ? 0.0675
          : 0.071;
    const termYears = 30;
    const downPayment = price * downRate;
    const loanPrincipal = Math.max(0, price - downPayment);
    const principalInterestMonthly = isCash ? 0 : monthlyPI(loanPrincipal, annualRate, termYears);
    const taxMonthly = (price * stateTaxRate(stateInput)) / 12;
    const insuranceMonthly = (price * 0.0038) / 12;
    const maintenanceRate = /condo|apartment/i.test(propertyType) ? 0.0045 : 0.008;
    const maintenanceMonthly = (price * maintenanceRate) / 12;
    const hoaMonthly = /condo|townhome|apartment/i.test(propertyType) ? 320 : 120;
    const pmiMonthly = !isCash && downRate < 0.2 ? (loanPrincipal * 0.0075) / 12 : 0;
    const utilitiesMonthly = Math.max(110, Math.round((sqft || 1200) * 0.18));

    monthlyHousing = principalInterestMonthly + taxMonthly + insuranceMonthly + maintenanceMonthly + hoaMonthly + pmiMonthly + utilitiesMonthly;
    stressTestMonthly = isCash
      ? monthlyHousing
      : monthlyPI(loanPrincipal, annualRate + 0.01, termYears) + taxMonthly + insuranceMonthly + maintenanceMonthly + hoaMonthly + pmiMonthly + utilitiesMonthly;

    breakdown = [
      { label: 'Principal + Interest', value: principalInterestMonthly },
      { label: 'Property Tax', value: taxMonthly },
      { label: 'Home Insurance', value: insuranceMonthly },
      { label: 'HOA', value: hoaMonthly },
      { label: 'Maintenance Reserve', value: maintenanceMonthly },
      { label: 'PMI', value: pmiMonthly },
      { label: 'Utilities Estimate', value: utilitiesMonthly }
    ];
    assumptions = [
      `${Math.round(downRate * 100)}% down payment`,
      isCash ? 'Cash purchase (no mortgage)' : `${(annualRate * 100).toFixed(2)}% rate, ${termYears}-year fixed`,
      `${(stateTaxRate(stateInput) * 100).toFixed(2)}% state tax profile`
    ];
  } else {
    const baseRent = price;
    const renterInsurance = 22;
    const utilitiesMonthly = Math.max(90, Math.round((sqft || 900) * 0.16));
    const parkingMonthly = /downtown|city|urban|beverly hills|brickell|midtown/i.test(normalizeText(`${match.neighborhood} ${match.city}`)) ? 120 : 65;
    const amenityFee = /doorman|gym|pool/i.test(normalizeText((match.reasons || []).join(' '))) ? 55 : 25;
    monthlyHousing = baseRent + renterInsurance + utilitiesMonthly + parkingMonthly + amenityFee;
    stressTestMonthly = monthlyHousing + (baseRent * 0.05);
    breakdown = [
      { label: 'Base Rent', value: baseRent },
      { label: 'Renter Insurance', value: renterInsurance },
      { label: 'Utilities Estimate', value: utilitiesMonthly },
      { label: 'Parking Estimate', value: parkingMonthly },
      { label: 'Amenity/Building Fees', value: amenityFee }
    ];
    assumptions = [
      'Includes typical renter insurance and utilities',
      'Parking and building fees estimated by area + listing type',
      'Stress test assumes 5% rent increase at renewal'
    ];
  }

  const affordabilityScore = clamp(Math.round(100 - (fitDelta * 120)), 20, 98);
  const negotiationBase = Number(match.score || 50);
  const motivationScore = clamp(45 + (hashString(match.id || match.title) % 45), 35, 90);
  const acceptanceProbability = clamp(Math.round((negotiationBase * 0.55) + (motivationScore * 0.45)), 25, 97);
  const budgetUtilization = budgetMax > 0 ? clamp(Math.round((price / budgetMax) * 100), 0, 240) : 0;
  const monthlyStressDelta = Math.max(0, Math.round(stressTestMonthly - monthlyHousing));
  const competitivenessScore = clamp(Math.round((acceptanceProbability * 0.55) + (Number(match.score || 0) * 0.45)), 20, 98);
  const estateScore = clamp(Math.round(
    (Number(match.score || 0) * 0.35) +
    (Number(match.commuteScore || 60) * 0.25) +
    (affordabilityScore * 0.18) +
    (motivationScore * 0.12) +
    (competitivenessScore * 0.1)
  ), 30, 99);
  const roiSignal = isBuying
    ? clamp(Math.round((100 - budgetUtilization) + (estateScore * 0.4)), 20, 95)
    : clamp(Math.round((estateScore * 0.45) + (100 - Math.min(100, budgetUtilization))), 20, 90);
  const phase2OfferBand = acceptanceProbability >= 75
    ? 'List to +2% (strong position)'
    : acceptanceProbability >= 55
      ? '2% to 4% below list (balanced strategy)'
      : '5%+ below list or improve terms';
  const phase2Risk = monthlyStressDelta > 850 ? 'High' : monthlyStressDelta > 400 ? 'Moderate' : 'Low';
  const phase3Decision = estateScore >= 75
    ? 'Advance to tour + offer prep'
    : estateScore >= 60
      ? 'Tour and compare with 2-3 alternatives'
      : 'Keep as backup; continue search';

  return {
    estateScore,
    motivationScore,
    acceptanceProbability,
    competitivenessScore,
    affordabilityScore,
    budgetUtilization,
    monthlyHousing,
    monthlyStressDelta,
    breakdown,
    assumptions,
    roiSignal,
    phase2OfferBand,
    phase2Risk,
    phase3Decision,
    strategy:
      acceptanceProbability >= 75
        ? 'Strong profile: start near ask with normal contingencies.'
        : acceptanceProbability >= 55
          ? 'Competitive profile: tighten terms and reduce contingency windows.'
          : 'Low probability: improve terms or adjust target price/features.',
    investmentRead:
      isBuying
        ? `Estimated ownership run-rate: ${formatMoney(Math.round(monthlyHousing))}/mo. Rate stress adds about ${formatMoney(monthlyStressDelta)}/mo.`
        : `Estimated rental run-rate: ${formatMoney(Math.round(monthlyHousing))}/mo. Renewal stress adds about ${formatMoney(monthlyStressDelta)}/mo.`,
    locationRead: match.proximitySummary || 'City-level location fit applied.',
    typeRead: `${match.type || 'Property'} • ${match.intent === 'rent' ? 'For Rent' : 'For Sale'}`,
    confidenceNote: 'Estimates are generated from listing data + market assumptions and should be validated with lender/agent quotes before offer.'
  };
}

function setOfferFormValues(match) {
  if (!offerForm) return;
  const defaults = offerDefaults(match);
  offerForm.offerPrice.value = defaults.offerPrice || '';
  offerForm.earnestMoney.value = defaults.earnestMoney || '';
  offerForm.downPayment.value = defaults.downPayment || '';
  offerForm.financingType.value = defaults.financingType || '';
  offerForm.closingDate.value = defaults.closingDate || '';
  offerForm.expirationDate.value = defaults.expirationDate || '';
  offerForm.inspectionDays.value = defaults.inspectionDays || '';
  offerForm.sellerCredits.value = defaults.sellerCredits || '';
  if (offerForm.recipientName) offerForm.recipientName.value = '';
  if (offerForm.recipientEmail) offerForm.recipientEmail.value = '';
  if (offerForm.ccAgent) offerForm.ccAgent.checked = Boolean(state.agent?.email);
  offerForm.buyerNotes.value = '';
  offerForm.contingencyInspection.checked = true;
  offerForm.contingencyAppraisal.checked = true;
  offerForm.contingencyFinancing.checked = true;
}

function openOfferModal(match) {
  if (!offerModal || !match) return;
  activeOfferMatch = match;
  offerModal.classList.remove('hidden');
  offerModal.setAttribute('aria-hidden', 'false');
  if (offerResult) {
    offerResult.classList.add('hidden');
    offerResult.innerHTML = '';
  }
  const addressParts = [match.title, match.street, match.city, match.state].filter(Boolean);
  offerProperty.textContent = addressParts.join(' • ');
  const fallbackAnswers = {
    purchaseGoal: resolvePurchaseGoal(match),
    budgetMin: match.price || 0,
    budgetMax: match.price || 0,
    desiredState: match.state || '',
    desiredCity: match.city || '',
    propertyType: match.type || 'Home',
    paymentPlan: resolvePurchaseGoal(match) === 'Buying' ? 'Pre-approved mortgage' : 'Not buying (renting)'
  };
  const report = buildPhase1Report(match, state.surveyAnswers || fallbackAnswers);
  if (offerRecommendation) {
    offerRecommendation.textContent = `Recommendation: ${report.phase2OfferBand} • ${report.phase3Decision}`;
  }
  if (offerAcceptance) {
    offerAcceptance.textContent = `${report.acceptanceProbability}%`;
  }
  if (offerImprove) {
    offerImprove.textContent = offerImproveText(report.acceptanceProbability);
  }
  setOfferFormValues(match);
}

function closeOfferModal() {
  if (!offerModal) return;
  offerModal.classList.add('hidden');
  offerModal.setAttribute('aria-hidden', 'true');
  activeOfferMatch = null;
}

function renderSavedDetail(entry) {
  const matches = Array.isArray(entry.matches) ? entry.matches : [];
  state.savedMatches = matches;
  savedViewMeta.textContent = `${entry.city}, ${entry.state} • ${entry.mode || 'Location mode'} • ${matches.length} match${matches.length === 1 ? '' : 'es'} • Saved ${entry.when}`;

  if (!matches.length) {
    savedMapEl.classList.add('hidden');
    state.savedMap = clearMap(state.savedMap, savedMapEl);
    savedViewList.innerHTML = '<div class="empty-state">No listings were saved in this run.</div>';
    return;
  }

  const answers = entry.answers || {};
  savedViewList.innerHTML = '';
  matches.forEach((home, i) => {
    const report = buildPhase1Report(home, answers);
    const hasDetails = Number.isFinite(home.price) && Number.isFinite(home.beds) && Number.isFinite(home.baths) && Number.isFinite(home.sqft);
    const details = hasDetails
      ? ` • ${formatMoney(home.price)} • ${home.beds} bd / ${home.baths} ba • ${Number(home.sqft).toLocaleString()} sqft`
      : '';
    const intentLabel = home.intent === 'rent' ? 'For Rent' : home.intent === 'buy' ? 'For Sale' : 'Listing';
    const card = document.createElement('article');
    card.className = 'match-card';
    card.innerHTML = `
      <div class="match-top">
        <h3 class="match-title">${i + 1}. ${home.title}</h3>
        <span class="score">${home.score || 0} Match Score</span>
      </div>
      <p class="meta">${home.city} • ${home.neighborhood} • ${home.street}${details} • ${intentLabel}</p>
      <p class="reasons">${Array.isArray(home.reasons) ? home.reasons.slice(0, 3).join(' • ') : 'Strong overall fit.'}</p>
      <div class="match-actions">
        <a class="match-link" href="${home.listingUrl}" target="_blank" rel="noopener noreferrer">Open listing</a>
        <button type="button" class="btn btn-secondary" data-offer-index="${i}" data-offer-source="saved">Make Offer</button>
        <button type="button" class="btn btn-ghost report-toggle" data-report-btn="${i}">View Report</button>
      </div>
      <div class="property-report hidden" data-report="${i}">
        <h4>Phase 1: Financial + Fit Intelligence</h4>
        <div class="report-grid">
          <div class="report-item"><span class="report-label">EstateScore</span><span class="report-value">${report.estateScore}/100</span></div>
          <div class="report-item"><span class="report-label">Acceptance Probability</span><span class="report-value">${report.acceptanceProbability}%</span></div>
          <div class="report-item"><span class="report-label">Seller Motivation</span><span class="report-value">${report.motivationScore}/100</span></div>
          <div class="report-item"><span class="report-label">Competitive Position</span><span class="report-value">${report.competitivenessScore}/100</span></div>
          <div class="report-item"><span class="report-label">Affordability Score</span><span class="report-value">${report.affordabilityScore}/100</span></div>
          <div class="report-item"><span class="report-label">Budget Utilization</span><span class="report-value">${report.budgetUtilization}% of max budget</span></div>
          <div class="report-item"><span class="report-label">Estimated Monthly Cost</span><span class="report-value">${formatMoney(Math.round(report.monthlyHousing))}</span></div>
          <div class="report-item"><span class="report-label">Monthly Stress Scenario</span><span class="report-value">+${formatMoney(report.monthlyStressDelta)}</span></div>
          <div class="report-item"><span class="report-label">Investment Signal</span><span class="report-value">${report.roiSignal}/100</span></div>
          <div class="report-item"><span class="report-label">Listing Type</span><span class="report-value">${report.typeRead}</span></div>
          <div class="report-item"><span class="report-label">Negotiation Strategy</span><span class="report-value">${report.strategy}</span></div>
          <div class="report-item"><span class="report-label">Location Analysis</span><span class="report-value">${report.locationRead}</span></div>
          <div class="report-item"><span class="report-label">Investment Read</span><span class="report-value">${report.investmentRead}</span></div>
        </div>
        <h4>Phase 2: Negotiation + Risk Intelligence</h4>
        <div class="report-grid">
          <div class="report-item"><span class="report-label">Recommended Offer Band</span><span class="report-value">${report.phase2OfferBand}</span></div>
          <div class="report-item"><span class="report-label">Stress Risk Level</span><span class="report-value">${report.phase2Risk}</span></div>
          <div class="report-item"><span class="report-label">Primary Strategy</span><span class="report-value">${report.strategy}</span></div>
          <div class="report-item"><span class="report-label">Motivation Context</span><span class="report-value">${report.motivationScore}/100 estimated seller flexibility</span></div>
        </div>
        <h4>Phase 3: Decision + Execution Intelligence</h4>
        <div class="report-grid">
          <div class="report-item"><span class="report-label">Decision Signal</span><span class="report-value">${report.phase3Decision}</span></div>
          <div class="report-item"><span class="report-label">Competitive Position</span><span class="report-value">${report.competitivenessScore}/100</span></div>
          <div class="report-item"><span class="report-label">EstateScore Priority</span><span class="report-value">${report.estateScore}/100 overall opportunity</span></div>
          <div class="report-item"><span class="report-label">Execution Note</span><span class="report-value">Confirm lender pre-approval, HOA docs, and inspection timeline before final offer.</span></div>
        </div>
        <div class="report-grid">
          <div class="report-item">
            <span class="report-label">Monthly Cost Breakdown</span>
            <ul class="report-list">
              ${report.breakdown.map((row) => `<li><span>${row.label}</span><strong>${formatMoney(Math.round(row.value || 0))}</strong></li>`).join('')}
            </ul>
          </div>
          <div class="report-item">
            <span class="report-label">Assumptions</span>
            <ul class="report-list">
              ${report.assumptions.map((row) => `<li>${row}</li>`).join('')}
            </ul>
            <p class="report-note">${report.confidenceNote}</p>
          </div>
        </div>
      </div>
    `;
    savedViewList.appendChild(card);
  });
  void renderMapInto(savedMapEl, state.savedMap, matches, answers).then((map) => {
    state.savedMap = map;
  });
}

function openSavedView(index) {
  const rows = loadHistory();
  const row = rows[index];
  if (!row) return;
  resultsPanel.classList.add('hidden');
  savedViewPanel.classList.remove('hidden');
  renderSavedDetail(row);
}

function renderHistory() {
  const rows = loadHistory();
  if (!rows.length) {
    historyList.classList.add('hidden');
    historyEmpty.classList.remove('hidden');
    setBadge(historyStatus, 'No saved runs');
    return;
  }
  historyEmpty.classList.add('hidden');
  historyList.classList.remove('hidden');
  setBadge(historyStatus, `${rows.length} saved run${rows.length > 1 ? 's' : ''}`, 'good');
  historyList.innerHTML = '';
  rows.forEach((row, index) => {
    const card = document.createElement('article');
    card.className = 'history-item';
    const topMatch = row.topMatch || 'No top match';
    card.innerHTML = `
      <div class="history-head">
        <p class="history-title">${row.city}, ${row.state} • ${row.mode}</p>
        <span class="mini-badge">${row.matchCount} matches</span>
      </div>
      <p class="history-meta">${row.when} • Top: ${topMatch}</p>
      <p class="history-meta">Budget: $${Number(row.budgetMin || 0).toLocaleString()} - $${Number(row.budgetMax || 0).toLocaleString()} • Type: ${row.propertyType}</p>
      <div class="history-actions">
        <button type="button" class="btn btn-secondary" data-open-saved="${index}">Open Saved Listings</button>
      </div>
    `;
    historyList.appendChild(card);
  });
}

async function sendInvite(agent, buyer, surveyUrl) {
  try {
    const response = await fetch('/api/send-invite', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ agent, buyer, surveyUrl })
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || 'Unable to send invite right now.');
    }

    return payload;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Cannot reach invite service. Start the app with "npm start" and use ${window.location.origin}.`
      );
    }
    throw error;
  }
}

async function sendOfferPacket(payload) {
  try {
    const response = await fetch('/api/send-offer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    const body = await response.json();
    if (!response.ok) {
      throw new Error(body.message || 'Unable to send offer packet.');
    }
    return body;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Cannot reach offer service. Start the app with \"npm start\" and use ${window.location.origin}.`
      );
    }
    throw error;
  }
}

agentForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(agentForm);
  const payload = {
    name: String(data.get('name') || '').trim(),
    brokerage: String(data.get('brokerage') || '').trim(),
    email: String(data.get('email') || '').trim(),
    password: String(data.get('password') || '').trim()
  };
  try {
    state.agent = upsertAccount('agent', payload);
    setBadge(agentStatus, 'Account active', 'good');
    inviteHint.textContent = 'Agent account active. You can now send a buyer invite by email and SMS.';
  } catch (error) {
    setBadge(agentStatus, 'Login failed', 'warning');
    inviteHint.textContent = error.message;
  }
});

if (agentLoginBtn) {
  agentLoginBtn.addEventListener('click', () => {
    const data = new FormData(agentForm);
    try {
      const email = String(data.get('email') || '').trim();
      const password = String(data.get('password') || '').trim();
      if (!email || !password) {
        throw new Error('Enter your email and password to log in.');
      }
      state.agent = loginAccount('agent', email, password);
      setBadge(agentStatus, 'Account active', 'good');
      inviteHint.textContent = 'Agent account active. You can now send a buyer invite by email and SMS.';
    } catch (error) {
      setBadge(agentStatus, 'Login failed', 'warning');
      inviteHint.textContent = error.message;
    }
  });
}

inviteForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!state.agent) {
    inviteHint.textContent = 'Please create an agent account first.';
    return;
  }

  const buyerEmail = document.getElementById('buyer-email').value.trim();
  const buyerPhone = document.getElementById('buyer-phone').value.trim();
  if (!buyerEmail || !buyerPhone) {
    inviteHint.textContent = 'Buyer email and phone are required.';
    return;
  }

  state.invite = {
    buyerEmail,
    buyerPhone,
    inviteCode: `ESTATERANK-${Math.floor(Math.random() * 9000 + 1000)}`
  };

  setBadge(inviteStatus, 'Sending invite...');
  inviteHint.textContent = 'Sending survey invite now.';

  const surveyUrl = `${window.location.origin}?role=buyer&inviteCode=${state.invite.inviteCode}`;

  try {
    const result = await sendInvite(
      state.agent,
      { email: buyerEmail, phone: buyerPhone, inviteCode: state.invite.inviteCode },
      surveyUrl
    );

    if (result.simulated) {
      setBadge(inviteStatus, 'Invite preview ready', 'good');
      const previewParts = [];
      if (result.emailPreview) {
        previewParts.push(`<a href="${result.emailPreview}" target="_blank" rel="noopener noreferrer">Open email draft</a>`);
      }
      if (result.smsPreview) {
        previewParts.push(`<a href="${result.smsPreview}" target="_blank" rel="noopener noreferrer">Open SMS draft</a>`);
      }
      inviteHint.innerHTML = `${result.message} ${previewParts.join(' • ')} Buyer code: ${state.invite.inviteCode}.`;
      return;
    }

    setBadge(inviteStatus, 'Invite sent', 'good');
    const channels = [];
    if (result.emailSent) channels.push('email');
    if (result.smsSent) channels.push('SMS');
    inviteHint.textContent = `Invite delivered by ${channels.join(' and ')}. Buyer can use code ${state.invite.inviteCode}.`;
  } catch (error) {
    setBadge(inviteStatus, 'Invite failed', 'warning');
    inviteHint.textContent = error.message;
  }
});

buyerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(buyerForm);
  const payload = {
    name: String(data.get('name') || '').trim(),
    email: String(data.get('email') || '').trim(),
    inviteCode: String(data.get('inviteCode') || '').trim(),
    password: String(data.get('password') || '').trim()
  };
  try {
    state.buyer = upsertAccount('buyer', payload);
    state.buyer.inviteCode = payload.inviteCode;
    setBadge(buyerStatus, 'Account active', 'good');
    setBadge(surveyStatus, 'In progress');
    surveyLocked.classList.add('hidden');
    surveyPanel.classList.remove('hidden');
    resultsPanel.classList.remove('hidden');
    renderHistory();
    if (offersPanel) {
      offersPanel.classList.remove('hidden');
      renderOffers();
    }
  } catch (error) {
    setBadge(buyerStatus, 'Login failed', 'warning');
    alert(error.message);
  }
});

if (buyerLoginBtn) {
  buyerLoginBtn.addEventListener('click', () => {
    const data = new FormData(buyerForm);
    try {
      const email = String(data.get('email') || '').trim();
      const password = String(data.get('password') || '').trim();
      if (!email || !password) {
        throw new Error('Enter your email and password to log in.');
      }
      state.buyer = loginAccount('buyer', email, password);
      setBadge(buyerStatus, 'Account active', 'good');
      setBadge(surveyStatus, 'In progress');
      surveyLocked.classList.add('hidden');
      surveyPanel.classList.remove('hidden');
      resultsPanel.classList.remove('hidden');
      renderHistory();
      if (offersPanel) {
        offersPanel.classList.remove('hidden');
        renderOffers();
      }
    } catch (error) {
      setBadge(buyerStatus, 'Login failed', 'warning');
      alert(error.message);
    }
  });
}

surveyForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const answers = formDataToObject(surveyForm);
  const isCommercial = normalizeText(answers.propertyCategory) === 'commercial';

  if (answers.budgetMax < answers.budgetMin) {
    alert('Maximum budget must be greater than minimum budget.');
    return;
  }

  if (answers.purchaseGoal === 'Buying' && !answers.paymentPlan) {
    alert('Please choose how you plan to pay for the purchase.');
    return;
  }

  if (isCommercial) {
    if (!String(answers.commercialFocus || '').trim()) {
      alert('Please add a commercial focus area (submarket, corridor, ZIP, or intersection).');
      return;
    }
  } else if (answers.locationPriority !== 'Not important') {
    if (!(answers.locationAnchors || []).length) {
      alert('Select at least one place to be close to (Work, School, Activities, Shopping), or choose "Not important".');
      return;
    }
    const missing = (answers.locationAnchors || []).filter((name) => {
      const key = `${name.toLowerCase()}Address`;
      return !String(answers[key] || '').trim();
    });
    if (missing.length) {
      alert(`Please add an address for: ${missing.join(', ')}`);
      return;
    }
  }

  setBadge(surveyStatus, 'Searching live listings...');
  state.surveyAnswers = answers;
  const liveResult = await fetchAiMatches(answers);
  if (liveResult.matches.length) {
    state.matchContext = 'live';
    state.matches = liveResult.matches.slice(0, 10);
    state.liveError = null;
  } else {
    const fallbackMatches = rankListings(answers);
    if (fallbackMatches.length) {
      state.matchContext = 'fallback';
      state.matches = fallbackMatches;
      state.liveError = liveResult.error || 'Live provider unavailable';
    } else {
      state.matchContext = 'none';
      state.matches = [];
      state.liveError = liveResult.error || null;
    }
  }
  setBadge(surveyStatus, 'Completed', 'good');
  renderResults(state.matches);
});

saveListingsBtn.addEventListener('click', () => {
  if (!state.surveyAnswers || !state.matches.length) return;
  saveHistoryEntry({
    when: new Date().toLocaleString(),
    state: state.surveyAnswers.desiredState,
    city: state.surveyAnswers.desiredCity,
    mode: state.surveyAnswers.locationPriority || 'Location mode not set',
    propertyType: state.surveyAnswers.propertyType,
    budgetMin: state.surveyAnswers.budgetMin,
    budgetMax: state.surveyAnswers.budgetMax,
    source: state.matchContext || 'unknown',
    matchCount: state.matches.length,
    topMatch: state.matches[0]?.title || '',
    answers: { ...state.surveyAnswers },
    matches: state.matches.map((m) => ({ ...m }))
  });
  renderHistory();
  setBadge(historyStatus, 'Saved successfully', 'good');
});

resultsEl.addEventListener('click', (event) => {
  const target = event.target.closest('[data-offer-index][data-offer-source=\"results\"]');
  if (!target) return;
  const index = Number(target.getAttribute('data-offer-index'));
  if (!Number.isFinite(index)) return;
  openOfferModal(state.matches[index]);
});

historyList.addEventListener('click', (event) => {
  const target = event.target.closest('[data-open-saved]');
  if (!target) return;
  const index = Number(target.getAttribute('data-open-saved'));
  if (!Number.isFinite(index)) return;
  openSavedView(index);
});

savedViewList.addEventListener('click', (event) => {
  const offerBtn = event.target.closest('[data-offer-index][data-offer-source=\"saved\"]');
  if (offerBtn) {
    const index = Number(offerBtn.getAttribute('data-offer-index'));
    if (Number.isFinite(index)) {
      openOfferModal(state.savedMatches[index]);
    }
    return;
  }
  const toggle = event.target.closest('[data-report-btn]');
  if (!toggle) return;
  const id = toggle.getAttribute('data-report-btn');
  const report = savedViewList.querySelector(`[data-report="${id}"]`);
  if (!report) return;
  const open = report.classList.toggle('hidden');
  toggle.textContent = open ? 'View Report' : 'Hide Report';
});

backToResultsBtn.addEventListener('click', () => {
  savedViewPanel.classList.add('hidden');
  resultsPanel.classList.remove('hidden');
});

clearHistoryBtn.addEventListener('click', () => {
  clearHistory();
  savedViewPanel.classList.add('hidden');
  resultsPanel.classList.remove('hidden');
  renderHistory();
});

if (closeOfferBtn) {
  closeOfferBtn.addEventListener('click', () => {
    closeOfferModal();
  });
}

if (offerModal) {
  offerModal.addEventListener('click', (event) => {
    if (event.target === offerModal) {
      closeOfferModal();
    }
  });
}

if (offerForm) {
  offerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeOfferMatch) {
      alert('Select a property to build an offer.');
      return;
    }

    const data = new FormData(offerForm);
    const offer = {
      offerPrice: Number(data.get('offerPrice') || 0),
      earnestMoney: Number(data.get('earnestMoney') || 0),
      downPayment: Number(data.get('downPayment') || 0),
      financingType: String(data.get('financingType') || '').trim(),
      closingDate: String(data.get('closingDate') || '').trim(),
      expirationDate: String(data.get('expirationDate') || '').trim(),
      inspectionDays: Number(data.get('inspectionDays') || 0),
      sellerCredits: Number(data.get('sellerCredits') || 0),
      contingencies: {
        inspection: Boolean(data.get('contingencyInspection')),
        appraisal: Boolean(data.get('contingencyAppraisal')),
        financing: Boolean(data.get('contingencyFinancing'))
      },
      buyerNotes: String(data.get('buyerNotes') || '').trim()
    };
    const recipientName = String(data.get('recipientName') || '').trim();
    const recipientEmail = String(data.get('recipientEmail') || '').trim();
    const ccAgent = Boolean(data.get('ccAgent'));

    if (!offer.offerPrice || !offer.financingType || !offer.closingDate || !offer.expirationDate) {
      alert('Please complete the required offer fields.');
      return;
    }

    if (offerResult) {
      offerResult.classList.remove('hidden');
      offerResult.textContent = 'Generating offer packet...';
    }

    try {
      const response = await fetch('/api/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          offer,
          property: activeOfferMatch,
          buyer: state.buyer || {},
          agent: state.agent || {},
          context: {
            survey: state.surveyAnswers || {},
            createdAt: new Date().toISOString()
          }
        })
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || 'Offer generation failed.');
      }

      let sendNote = '';
      if (recipientEmail || (ccAgent && state.agent?.email)) {
        try {
          const sendResult = await sendOfferPacket({
            offerId: payload.offerId,
            htmlUrl: payload.htmlUrl,
            recipientName,
            recipientEmail,
            ccAgent,
            buyer: state.buyer || {},
            agent: state.agent || {}
          });
          if (sendResult.simulated && sendResult.emailPreview) {
            sendNote = `Email preview ready: <a class=\"match-link\" href=\"${sendResult.emailPreview}\" target=\"_blank\" rel=\"noopener noreferrer\">Open draft</a>`;
          } else if (sendResult.emailSent) {
            sendNote = `Offer packet emailed to ${recipientEmail || 'recipient'}.`;
          }
        } catch (sendError) {
          sendNote = `Offer packet created, but email failed: ${sendError.message}`;
        }
      }

      const entry = {
        id: payload.offerId,
        createdAt: new Date().toLocaleString(),
        status: 'Package ready',
        contractUrl: payload.htmlUrl,
        jsonUrl: payload.jsonUrl,
        property: {
          title: activeOfferMatch.title,
          address: [activeOfferMatch.street, activeOfferMatch.city, activeOfferMatch.state].filter(Boolean).join(', ')
        },
        offer,
        recipientEmail
      };
      saveOfferEntry(entry);
      renderOffers();

      if (offerResult) {
        offerResult.innerHTML = `
          <strong>Offer packet ready.</strong>
          <div class="hint">Download or share the packet and review with your agent.</div>
          ${sendNote ? `<div class=\"hint\">${sendNote}</div>` : ''}
          <div class="match-actions">
            <a class="match-link" href="${payload.htmlUrl}" target="_blank" rel="noopener noreferrer">Open packet</a>
            <a class="match-link" href="${payload.jsonUrl}" target="_blank" rel="noopener noreferrer">Download JSON</a>
          </div>
        `;
      }
    } catch (error) {
      if (offerResult) {
        offerResult.textContent = error.message || 'Offer generation failed.';
      }
    }
  });
}

if (getStartedBtn) {
  getStartedBtn.addEventListener('click', () => {
    showRoleSelection();
  });
}

if (landingAgentBtn) {
  landingAgentBtn.addEventListener('click', () => {
    openIntroExperience('agent');
  });
}

if (landingBuyerBtn) {
  landingBuyerBtn.addEventListener('click', () => {
    openIntroExperience('buyer');
  });
}

enterAgentBtn.addEventListener('click', () => {
  openIntroExperience('agent');
});

enterBuyerBtn.addEventListener('click', () => {
  openIntroExperience('buyer');
});

if (backToHomeBtn) {
  backToHomeBtn.addEventListener('click', showLanding);
}

if (introBackBtn) {
  introBackBtn.addEventListener('click', showLanding);
}

continueAfterIntroBtn.addEventListener('click', () => {
  showWorkspace(pendingRole || 'buyer');
});

renderSurvey();
showLanding();

(function applyQueryPrefill() {
  const params = new URLSearchParams(window.location.search);
  const role = params.get('role');
  const inviteCode = params.get('inviteCode');

  if (role === 'buyer') {
    pendingRole = 'buyer';
  }

  if (inviteCode) {
    const input = buyerForm.querySelector('input[name="inviteCode"]');
    if (input) input.value = inviteCode;
  }

  showLanding();
})();
