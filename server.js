const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const rootDir = __dirname;
const envFile = path.join(rootDir, '.env');
const offersDir = path.join(rootDir, 'offers');

if (fs.existsSync(envFile)) {
  const envRows = fs.readFileSync(envFile, 'utf8').split('\n');
  envRows.forEach((row) => {
    const line = row.trim();
    if (!line || line.startsWith('#')) return;
    const eq = line.indexOf('=');
    if (eq === -1) return;
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = value;
  });
}

const port = Number(process.env.PORT || 3000);
const envHost = process.env.HOST;
const isProd = process.env.NODE_ENV === 'production';
const host = isProd && (!envHost || envHost === '127.0.0.1' || envHost === 'localhost')
  ? '0.0.0.0'
  : (envHost || '127.0.0.1');

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(value) {
  if (!Number.isFinite(Number(value))) return 'N/A';
  return `$${Number(value).toLocaleString()}`;
}

function buildInvitePreview({ buyer, surveyUrl }) {
  const subject = encodeURIComponent('Your EstateRank Dream Home Survey');
  const body = encodeURIComponent(
    `You were invited to complete your EstateRank survey.\n\nSurvey link: ${surveyUrl}\nInvite code: ${buyer.inviteCode}`
  );
  const smsBody = encodeURIComponent(
    `EstateRank survey: ${surveyUrl} (Code: ${buyer.inviteCode})`
  );

  return {
    emailPreview: `mailto:${buyer.email}?subject=${subject}&body=${body}`,
    smsPreview: `sms:${buyer.phone}?body=${smsBody}`
  };
}

function buildOfferPreview({ recipientEmail, offerId, htmlUrl, buyer }) {
  const subject = encodeURIComponent(`EstateRank Offer Packet ${offerId}`);
  const buyerName = buyer?.name ? `Buyer: ${buyer.name}` : 'Buyer details included';
  const body = encodeURIComponent(
    `EstateRank offer packet ready.\n\nOffer ID: ${offerId}\n${buyerName}\nPacket: ${htmlUrl}\n\nPlease review and confirm next steps.`
  );
  return {
    emailPreview: `mailto:${recipientEmail}?subject=${subject}&body=${body}`
  };
}

function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.FROM_EMAIL);
}

function isRentCastConfigured() {
  return Boolean(process.env.RENTCAST_API_KEY);
}

function isOpenAIConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildOfferPacketHtml({ offerId, createdAt, buyer, agent, property, offer }) {
  const address = [property.street, property.city, property.state].filter(Boolean).join(', ') || property.title || 'Property';
  const contingencies = offer.contingencies || {};
  const summaryRows = [
    ['Offer Price', formatMoney(offer.offerPrice)],
    ['Earnest Money', formatMoney(offer.earnestMoney)],
    ['Down Payment', formatMoney(offer.downPayment)],
    ['Financing Type', offer.financingType || 'N/A'],
    ['Closing Date', offer.closingDate || 'N/A'],
    ['Offer Expiration', offer.expirationDate || 'N/A'],
    ['Inspection Period', offer.inspectionDays ? `${offer.inspectionDays} days` : 'N/A'],
    ['Seller Credits', formatMoney(offer.sellerCredits)]
  ];
  const contingencyRows = [
    ['Inspection', contingencies.inspection ? 'Included' : 'Not included'],
    ['Appraisal', contingencies.appraisal ? 'Included' : 'Not included'],
    ['Financing', contingencies.financing ? 'Included' : 'Not included']
  ];

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>EstateRank Offer Packet</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 32px; color: #0b1223; }
      h1 { margin-bottom: 6px; }
      h2 { margin-top: 28px; }
      .meta { color: #4b5b7a; font-size: 0.9rem; }
      .card { border: 1px solid #d9e1f2; border-radius: 12px; padding: 14px; margin-top: 10px; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; }
      th, td { text-align: left; padding: 8px; border-bottom: 1px solid #e8edf7; font-size: 0.92rem; }
      .note { margin-top: 16px; font-size: 0.85rem; color: #4b5b7a; }
    </style>
  </head>
  <body>
    <h1>EstateRank Offer Packet</h1>
    <div class="meta">Offer ID: ${escapeHtml(offerId)} • Created ${escapeHtml(createdAt)}</div>

    <div class="card">
      <h2>Property</h2>
      <div>${escapeHtml(property.title || 'Listing')}</div>
      <div class="meta">${escapeHtml(address)}</div>
      <div class="meta">Listing URL: ${property.listingUrl ? `<a href="${escapeHtml(property.listingUrl)}">${escapeHtml(property.listingUrl)}</a>` : 'N/A'}</div>
    </div>

    <div class="card">
      <h2>Buyer</h2>
      <div>${escapeHtml(buyer.name || 'N/A')}</div>
      <div class="meta">Email: ${escapeHtml(buyer.email || 'N/A')} • Phone: ${escapeHtml(buyer.phone || 'N/A')}</div>
    </div>

    <div class="card">
      <h2>Agent</h2>
      <div>${escapeHtml(agent.name || 'N/A')}</div>
      <div class="meta">Brokerage: ${escapeHtml(agent.brokerage || 'N/A')}</div>
      <div class="meta">Email: ${escapeHtml(agent.email || 'N/A')} • Phone: ${escapeHtml(agent.phone || 'N/A')}</div>
    </div>

    <div class="card">
      <h2>Offer Terms</h2>
      <table>
        <tbody>
          ${summaryRows.map(([label, value]) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="card">
      <h2>Contingencies</h2>
      <table>
        <tbody>
          ${contingencyRows.map(([label, value]) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="card">
      <h2>Buyer Notes</h2>
      <div>${escapeHtml(offer.buyerNotes || 'None')}</div>
    </div>

    <p class="note">This packet is an informational draft and is not a legally binding agreement. Review with a licensed real estate professional before submitting.</p>
  </body>
</html>`;
}

function tokenSet(value) {
  return new Set(normalizeText(value).split(' ').filter(Boolean));
}

function overlapRatio(a, b) {
  const sa = tokenSet(a);
  const sb = tokenSet(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  sa.forEach((t) => {
    if (sb.has(t)) inter += 1;
  });
  return inter / Math.max(sa.size, sb.size);
}

function expandAreaTerms(area) {
  const key = normalizeText(area);
  const base = [key].filter(Boolean);
  const aliases = {
    downtown: ['downtown', 'central business district', 'cbd', 'city center', 'urban core'],
    'central business district': ['downtown', 'central business district', 'cbd', 'city center'],
    cbd: ['downtown', 'central business district', 'cbd', 'city center'],
    uptown: ['uptown', 'upper town'],
    midtown: ['midtown', 'central'],
    oldtown: ['old town', 'oldtown']
  };
  return aliases[key] || base;
}

function areaMatchesText(area, text) {
  const hay = normalizeText(text);
  if (!hay) return false;
  const terms = expandAreaTerms(area);
  if (!terms.length) return true;
  return terms.some((term) => {
    const t = normalizeText(term);
    if (!t) return false;
    if (hay.includes(t) || t.includes(hay)) return true;
    return overlapRatio(hay, t) >= 0.5;
  });
}

function parseZip(value) {
  const text = String(value || '');
  const m = text.match(/\b(\d{5})(?:-\d{4})?\b/);
  return m ? m[1] : '';
}

function areaCityProfile(area, city, state) {
  const a = normalizeText(area);
  const c = normalizeText(city);
  const s = normalizeText(state);
  if (!a || !c) return null;
  const isTxAustin = (c === 'austin') && (s === 'tx' || s === 'texas');
  if (isTxAustin && a === 'downtown') {
    return {
      aliases: ['downtown', 'downtown austin', 'central business district', 'cbd', 'rainey', 'rainey street', 'warehouse district', 'seaholm', '2nd street district'],
      zips: ['78701', '78702', '78703']
    };
  }
  return null;
}

function areaMatchesListing(area, item, answers) {
  const neighborhoodText = normalizeText(`${item.neighborhood || ''} ${item.subdivision || ''} ${item.addressLine1 || ''} ${item.formattedAddress || ''}`);
  if (!normalizeText(area)) return true;
  if (neighborhoodText && areaMatchesText(area, neighborhoodText)) return true;

  const profile = areaCityProfile(area, answers.desiredCity, answers.desiredState);
  if (!profile) return false;

  if (neighborhoodText) {
    const aliasMatch = profile.aliases.some((alias) => neighborhoodText.includes(normalizeText(alias)));
    if (aliasMatch) return true;
  }

  const zip = parseZip(item.zipCode || item.postalCode || item.formattedAddress || item.address || '');
  return Boolean(zip && profile.zips.includes(zip));
}

function levenshtein(a, b) {
  const s = normalizeText(a);
  const t = normalizeText(b);
  if (!s) return t.length;
  if (!t) return s.length;
  const dp = Array.from({ length: s.length + 1 }, (_, i) => Array(t.length + 1).fill(0));
  for (let i = 0; i <= s.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= t.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= s.length; i += 1) {
    for (let j = 1; j <= t.length; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[s.length][t.length];
}

function locationMatches(itemValue, desiredValue) {
  const a = normalizeText(itemValue);
  const b = normalizeText(desiredValue);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.includes(b) || b.includes(a)) return true;
  if (overlapRatio(a, b) >= 0.5) return true;
  const dist = levenshtein(a, b);
  const maxLen = Math.max(a.length, b.length);
  return maxLen > 0 && dist / maxLen <= 0.25;
}

function cityMatchesAnswer(listingCity, answers) {
  const city = normalizeText(answers.desiredCity);
  const area = normalizeText(answers.targetArea);
  const listing = normalizeText(listingCity);
  if (!listing) return false;
  if (city && locationMatches(listing, city)) return true;
  // Treat area as alternate city when users provide neighborhood/city-like area names
  // such as "Beverly Hills" while desired city is "Los Angeles".
  if (area && area.split(' ').length <= 4 && locationMatches(listing, area)) return true;
  return false;
}

function toStateCode(input) {
  const raw = normalizeText(input);
  const map = {
    alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA', colorado: 'CO',
    connecticut: 'CT', delaware: 'DE', florida: 'FL', georgia: 'GA', hawaii: 'HI', idaho: 'ID',
    illinois: 'IL', indiana: 'IN', iowa: 'IA', kansas: 'KS', kentucky: 'KY', louisiana: 'LA',
    maine: 'ME', maryland: 'MD', massachusetts: 'MA', michigan: 'MI', minnesota: 'MN', mississippi: 'MS',
    missouri: 'MO', montana: 'MT', nebraska: 'NE', nevada: 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ',
    'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC', 'north dakota': 'ND', ohio: 'OH',
    oklahoma: 'OK', oregon: 'OR', pennsylvania: 'PA', 'rhode island': 'RI', 'south carolina': 'SC',
    'south dakota': 'SD', tennessee: 'TN', texas: 'TX', utah: 'UT', vermont: 'VT', virginia: 'VA',
    washington: 'WA', 'west virginia': 'WV', wisconsin: 'WI', wyoming: 'WY'
  };
  if (raw.length === 2) return raw.toUpperCase();
  return map[raw] || String(input || '').toUpperCase();
}

function domainOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch (_error) {
    return '';
  }
}

function decodeDuckDuckGoUrl(rawHref) {
  if (!rawHref) return null;
  let href = rawHref.replace(/&amp;/g, '&');
  if (href.startsWith('//')) href = `https:${href}`;
  if (href.startsWith('/')) href = `https://duckduckgo.com${href}`;
  try {
    const parsed = new URL(href);
    if (parsed.hostname.includes('duckduckgo.com') && parsed.pathname.startsWith('/l/')) {
      const uddg = parsed.searchParams.get('uddg');
      return uddg ? decodeURIComponent(uddg) : null;
    }
    return href.startsWith('http') ? href : null;
  } catch (_error) {
    return null;
  }
}

function isPropertyDetailUrl(url, intent) {
  const lower = url.toLowerCase();
  const domain = domainOf(url);
  const allowed = [
    'zillow.com',
    'redfin.com',
    'realtor.com',
    'homes.com',
    'apartments.com',
    'loopnet.com',
    'crexi.com',
    'commercialcafe.com',
    'propertyshark.com'
  ];
  if (!allowed.some((d) => domain.endsWith(d))) return false;

  if (domain.endsWith('zillow.com')) return lower.includes('/homedetails/');
  if (domain.endsWith('redfin.com')) return lower.includes('/home/');
  if (domain.endsWith('realtor.com')) return lower.includes('realestateandhomes-detail') || lower.includes('apartments-detail');
  if (domain.endsWith('homes.com')) return lower.includes('/property/');
  if (domain.endsWith('apartments.com')) return intent === 'rent' && lower.split('/').filter(Boolean).length >= 2;
  if (domain.endsWith('loopnet.com')) return lower.includes('/listing/');
  if (domain.endsWith('crexi.com')) return lower.includes('/properties/');
  if (domain.endsWith('commercialcafe.com')) return lower.includes('/commercial-property/');
  if (domain.endsWith('propertyshark.com')) return lower.includes('/cre/');
  return false;
}

function isLikelyListingUrl(url, intent) {
  try {
    const parsed = new URL(url);
    if (isPropertyDetailUrl(url, intent)) return true;
    const path = parsed.pathname.toLowerCase();
    const segments = path.split('/').filter(Boolean);
    if (!segments.length) return false;
    if (path.includes('/search')) return false;
    const last = segments[segments.length - 1] || '';
    const blocked = new Set([
      'search',
      'commercial-real-estate',
      'commercial-realestate',
      'listings',
      'for-sale',
      'for-lease',
      'for-rent',
      'real-estate',
      'commercial-properties'
    ]);
    if (blocked.has(last)) return false;
    if (path.includes('/commercial-real-estate') && segments.length <= 2) return false;
    if (path.includes('/properties-for') && segments.length <= 2) return false;
    const hasDigits = /\d{2,}/.test(path);
    const keywordMatch = /(listing|property|commercial-property|realestateandhomes-detail|homedetails|cre|home|building|space|suite|unit)/.test(path);
    return keywordMatch || hasDigits || segments.length >= 2;
  } catch (_error) {
    return false;
  }
}

function scoreCandidate(candidate, answers) {
  const haystack = normalizeText(`${candidate.title} ${candidate.snippet} ${candidate.url}`);
  let score = 0;
  const reasons = [];
  const isCommercial = normalizeText(answers.propertyCategory) === 'commercial';
  const city = normalizeText(answers.desiredCity);
  const state = normalizeText(answers.desiredState);
  const area = normalizeText(answers.targetArea);
  const goal = answers.purchaseGoal === 'Buying'
    ? 'for sale'
    : (isCommercial ? 'for lease' : 'for rent');
  const propertyType = normalizeText(answers.propertyType === 'Any' ? '' : answers.propertyType);
  const beds = Number(answers.bedsMin || 0);
  const baths = Number(answers.bathsMin || 0);

  if (city && haystack.includes(city)) {
    score += 26;
    reasons.push(`City match (${answers.desiredCity})`);
  }
  if (state && haystack.includes(state)) {
    score += 20;
    reasons.push(`State match (${answers.desiredState})`);
  }
  if (area && haystack.includes(area)) {
    score += 22;
    reasons.push(`Area match (${answers.targetArea})`);
  }
  if (haystack.includes(goal)) score += 16;
  if (propertyType && haystack.includes(propertyType)) score += 12;
  if (!isCommercial) {
    if (beds && (haystack.includes(`${beds} bed`) || haystack.includes(`${beds} bedroom`))) score += 8;
    if (baths && (haystack.includes(`${baths} bath`) || haystack.includes(`${baths} bathroom`))) score += 8;
  }
  if (!isCommercial && (candidate.domain === 'zillow.com' || candidate.domain === 'redfin.com')) score += 6;
  if (isCommercial && candidate.domain === 'loopnet.com') score += 8;
  const price = extractPriceFromText(`${candidate.title} ${candidate.snippet}`);
  if (price !== null) {
    const min = Number(answers.budgetMin || 0);
    const max = Number(answers.budgetMax || Number.MAX_SAFE_INTEGER);
    if (price >= min && price <= max) {
      score += 20;
      reasons.push('Within budget');
    } else {
      score -= 12;
    }
  }

  return { score, reasons };
}

function extractPriceFromText(text) {
  const input = String(text || '');
  if (!input) return null;
  const candidates = [];
  const range = /\$([\d,]{3,9})\s*-\s*\$([\d,]{3,9})/g;
  let m;
  while ((m = range.exec(input)) !== null) {
    const lo = Number(m[1].replace(/,/g, ''));
    const hi = Number(m[2].replace(/,/g, ''));
    if (Number.isFinite(lo) && Number.isFinite(hi)) {
      candidates.push(Math.round((lo + hi) / 2));
    }
  }
  const single = /\$([\d,]{3,9})/g;
  while ((m = single.exec(input)) !== null) {
    const value = Number(m[1].replace(/,/g, ''));
    if (Number.isFinite(value)) candidates.push(value);
  }
  if (!candidates.length) return null;
  return candidates.sort((a, b) => b - a)[0];
}

function propertyTypeTokens(propertyType) {
  const map = {
    apartment: ['apartment', 'apartments', 'apt'],
    condo: ['condo', 'condominium'],
    townhome: ['townhome', 'townhouse'],
    home: ['home', 'house', 'single family'],
    homes: ['home', 'house', 'single family'],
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
  const key = normalizeText(propertyType);
  return map[key] || (key ? [key] : []);
}

function candidatePassesHardFilters(candidate, answers) {
  const haystack = normalizeText(`${candidate.title} ${candidate.snippet} ${candidate.url}`);
  const domain = candidate.domain;
  const isBuying = answers.purchaseGoal === 'Buying';
  const isCommercial = normalizeText(answers.propertyCategory) === 'commercial';

  const city = normalizeText(answers.desiredCity);
  const state = normalizeText(answers.desiredState);
  const stateCode = normalizeText(toStateCode(answers.desiredState));
  const area = answers.targetArea;
  const cityMatch = city && haystack.includes(city);
  const stateMatch = state && (haystack.includes(state) || (stateCode && haystack.includes(stateCode)));
  const areaMatch = area && areaMatchesText(area, haystack);
  if (!isCommercial) {
    if (city && !cityMatch) return false;
    if (state && !stateMatch) return false;
    if (area && !areaMatch) return false;
  } else {
    // Commercial listings often omit city/area/state in snippets; require at least one location signal.
    if (!cityMatch && !areaMatch && !stateMatch) return false;
  }

  const parsedPrice = extractPriceFromText(`${candidate.title} ${candidate.snippet}`);
  const minBudget = Number(answers.budgetMin || 0);
  const maxBudget = Number(answers.budgetMax || Number.MAX_SAFE_INTEGER);
  if (!isCommercial) {
    if (parsedPrice === null) return false;
    if (parsedPrice < minBudget || parsedPrice > maxBudget) return false;
  } else if (parsedPrice !== null) {
    if (parsedPrice < minBudget || parsedPrice > maxBudget) return false;
  }

  if (isCommercial) {
    if (isBuying && haystack.includes('for lease')) return false;
    if (!isBuying && haystack.includes('for sale') && !haystack.includes('lease')) return false;
  } else if (isBuying) {
    if (domain.endsWith('apartments.com')) return false;
  } else if (haystack.includes('for sale')) {
    return false;
  }

  const type = answers.propertyType;
  if (type && type !== 'Any') {
    const tokens = propertyTypeTokens(type);
    const hasToken = tokens.some((t) => haystack.includes(t));
    if (normalizeText(type) === 'apartment') {
      const apartmentDomain = domain.endsWith('apartments.com');
      if (!apartmentDomain && !hasToken) return false;
    } else if (!hasToken) {
      return false;
    }
  }

  return true;
}

function normalizeType(value) {
  const type = normalizeText(value);
  if (!type) return '';
  if (type.includes('apartment')) return 'Apartment';
  if (type.includes('multi')) return 'Apartment';
  if (type.includes('townhome') || type.includes('townhouse')) return 'Townhome';
  if (type.includes('condo')) return 'Condo';
  if (type.includes('single')) return 'Single Family';
  if (type.includes('duplex')) return 'Duplex';
  if (type.includes('loft')) return 'Loft';
  if (type.includes('home') || type.includes('house')) return 'Home';
  if (type.includes('office')) return 'Office';
  if (type.includes('retail')) return 'Retail';
  if (type.includes('industrial')) return 'Industrial';
  if (type.includes('warehouse')) return 'Warehouse';
  if (type.includes('flex')) return 'Flex';
  if (type.includes('mixed')) return 'Mixed Use';
  if (type.includes('medical') || type.includes('clinic') || type.includes('healthcare')) return 'Medical';
  if (type.includes('land') || type.includes('lot') || type.includes('acre')) return 'Land';
  return String(value || '');
}

function propertyTypeMatchesAnswer(listingType, answerType, purchaseGoal = '') {
  if (answerType === 'Any') return true;
  const lt = normalizeType(listingType);
  const at = normalizeType(answerType);
  const goal = normalizeText(purchaseGoal);
  if (normalizeText(answerType) === 'commercial any') return true;
  // When buyer wants to purchase an apartment, condo inventory is often the true equivalent.
  if (at === 'Apartment' && goal === 'buying') return lt === 'Apartment' || lt === 'Condo';
  if (at === 'Home' || at === 'Homes') return lt === 'Home' || lt === 'Single Family';
  return lt === at;
}

function buildRentCastUrl(answers, intent) {
  const base = intent === 'buy'
    ? 'https://api.rentcast.io/v1/listings/sale'
    : 'https://api.rentcast.io/v1/listings/rental/long-term';

  const stateCode = toStateCode(answers.desiredState);
  const params = new URLSearchParams({
    city: answers.desiredCity,
    state: stateCode,
    status: 'Active',
    limit: '200'
  });
  return `${base}?${params.toString()}`;
}

function buildRentCastCityUrl(city, stateInput, intent) {
  const base = intent === 'buy'
    ? 'https://api.rentcast.io/v1/listings/sale'
    : 'https://api.rentcast.io/v1/listings/rental/long-term';
  const stateCode = toStateCode(stateInput);
  const params = new URLSearchParams({
    city: String(city || ''),
    state: stateCode,
    status: 'Active',
    limit: '200'
  });
  return `${base}?${params.toString()}`;
}

function buildRentCastZipUrl(answers, intent, zipCode) {
  const base = intent === 'buy'
    ? 'https://api.rentcast.io/v1/listings/sale'
    : 'https://api.rentcast.io/v1/listings/rental/long-term';
  const params = new URLSearchParams({
    zipCode: String(zipCode || ''),
    status: 'Active',
    limit: '200'
  });
  return `${base}?${params.toString()}`;
}

async function fetchRentCastListings(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'X-Api-Key': process.env.RENTCAST_API_KEY
    }
  });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`RentCast API error (${response.status}): ${details}`);
  }
  const data = await response.json();
  return Array.isArray(data) ? data : Array.isArray(data.listings) ? data.listings : [];
}

function parseListingAddress(item) {
  return item.formattedAddress || item.address || [item.addressLine1, item.city, item.state, item.zipCode].filter(Boolean).join(', ');
}

function parseListingUrl(item) {
  return item.listingUrl || item.url || item.sourceUrl || item.detailsUrl || '';
}

async function queryDuckDuckGo(query) {
  const urls = [
    `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
    `https://duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
    `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(query)}`
  ];
  const ua = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

  const patterns = [
    /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g,
    /<a[^>]*class="[^"]*result-link[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g,
    /<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g
  ];

  for (const url of urls) {
    const response = await fetch(url, { headers: { 'User-Agent': ua } });
    if (!response.ok) continue;
    const html = await response.text();
    const results = [];
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(html)) !== null) {
        const urlRaw = decodeDuckDuckGoUrl(match[1]);
        if (!urlRaw) continue;
        const title = match[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        if (!title || title.length < 3) continue;
        results.push({ url: urlRaw, title });
        if (results.length >= 20) break;
      }
      if (results.length >= 20) break;
    }

    if (results.length) {
      const snippets = [];
      const snippetPattern = /<a[^>]*class="[^"]*result__a[^"]*"[\s\S]*?<\/a>[\s\S]*?<a[^>]*class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/g;
      let snippetMatch;
      while ((snippetMatch = snippetPattern.exec(html)) !== null) {
        const snippet = snippetMatch[1].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        snippets.push(snippet);
        if (snippets.length >= 20) break;
      }
      for (let i = 0; i < results.length; i += 1) {
        results[i].snippet = snippets[i] || '';
      }
      return results;
    }
  }

  return [];
}

async function resolveListingUrlForAddress(item, intent) {
  const address = item.formattedAddress || [item.addressLine1, item.city, item.state, item.zipCode].filter(Boolean).join(' ');
  if (!address) return '';
  // Fast deterministic fallback prevents endpoint hangs from external search lookups.
  return `https://www.zillow.com/homes/${encodeURIComponent(address)}_rb/`;
}

function inferStreetFromTitle(title) {
  const value = String(title || '').trim();
  if (!value) return 'Listing address';
  const parts = value.split(',');
  return parts[0] ? parts[0].trim() : value;
}

async function findWebFallbackMatches(answers, intent, isCommercial = false) {
  const rawType = answers.propertyType && answers.propertyType !== 'Any' ? answers.propertyType : '';
  const type = isCommercial ? (rawType || 'commercial property') : (rawType || 'homes');
  const goal = intent === 'buy' ? 'for sale' : (isCommercial ? 'for lease' : 'for rent');
  const area = String(answers.targetArea || '').trim();
  const city = String(answers.desiredCity || '').trim();
  const state = String(answers.desiredState || '').trim();
  const queries = isCommercial
    ? [
      `${city} ${state} ${type} ${goal} ${area} commercial real estate`,
      `${city} ${state} ${type} ${goal} commercial property`,
      `${city} ${state} commercial ${goal} listings`,
      `${area} ${city} ${state} commercial ${goal}`
    ]
    : [
      `${city} ${state} ${type} ${goal} ${area} $${answers.budgetMin}..$${answers.budgetMax} site:zillow.com`,
      `${city} ${state} ${type} ${goal} ${area} $${answers.budgetMin}..$${answers.budgetMax} site:redfin.com`,
      `${area} ${city} ${state} ${type} ${goal} $${answers.budgetMin}..$${answers.budgetMax} site:realtor.com`
    ];

  const all = [];
  for (const q of queries) {
    const rows = await queryDuckDuckGo(q);
    rows.forEach((r) => {
      all.push({
        url: r.url,
        title: r.title,
        snippet: r.snippet || '',
        domain: domainOf(r.url)
      });
    });
  }

  const seen = new Set();
  const filtered = all.filter((candidate) => {
    if (!candidate.url || seen.has(candidate.url)) return false;
    seen.add(candidate.url);
    if (!isCommercial && !isPropertyDetailUrl(candidate.url, intent)) return false;
    if (isCommercial && !isLikelyListingUrl(candidate.url, intent)) return false;
    return isCommercial ? true : candidatePassesHardFilters(candidate, answers);
  });
  let ranked = filtered
    .map((candidate) => ({ candidate, ranking: scoreCandidate(candidate, answers) }))
    .sort((a, b) => b.ranking.score - a.ranking.score)
    .slice(0, 10);

  if (isCommercial && ranked.length === 0) {
    const relaxedSeen = new Set();
    const relaxedCandidates = all.filter((candidate) => {
      if (!candidate.url || relaxedSeen.has(candidate.url)) return false;
      relaxedSeen.add(candidate.url);
      return isLikelyListingUrl(candidate.url, intent);
    });
    ranked = relaxedCandidates
      .map((candidate) => ({ candidate, ranking: scoreCandidate(candidate, answers) }))
      .sort((a, b) => b.ranking.score - a.ranking.score)
      .slice(0, 10);
  }

  if (isCommercial && ranked.length === 0) {
    return [];
  }

  return ranked.map(({ candidate, ranking }, index) => ({
    id: `web-${index}-${candidate.url}`,
    state: toStateCode(answers.desiredState),
    city: answers.desiredCity,
    neighborhood: answers.targetArea,
    street: inferStreetFromTitle(candidate.title),
    title: candidate.title || 'Property listing',
    type: answers.propertyType === 'Any' ? 'Home' : answers.propertyType,
    listingUrl: candidate.url,
    intent,
    score: Math.max(32, ranking.score),
    reasons: ranking.reasons.length
      ? ranking.reasons
      : (isCommercial ? ['Commercial listing link', 'Search results fallback'] : ['Web fallback match', 'City/state + intent fit']),
    price: extractPriceFromText(`${candidate.title} ${candidate.snippet}`) ?? undefined
  }));
}

function normalizeAiMatch(raw, answers) {
  const price = toNumber(raw.price);
  const beds = toNumber(raw.beds);
  const baths = toNumber(raw.baths);
  const sqft = toNumber(raw.sqft);
  return {
    id: String(raw.id || raw.listingUrl || `${raw.title || 'listing'}-${Math.random()}`),
    state: raw.state || toStateCode(answers.desiredState),
    city: raw.city || answers.desiredCity,
    neighborhood: raw.neighborhood || answers.targetArea,
    street: raw.street || 'Listing address',
    title: raw.title || raw.name || 'Property listing',
    type: normalizeType(raw.type || answers.propertyType || ''),
    listingUrl: raw.listingUrl || raw.url || raw.link || '',
    intent: answers.purchaseGoal === 'Buying' ? 'buy' : 'rent',
    score: Math.max(40, toNumber(raw.score) || 0),
    reasons: Array.isArray(raw.reasons) && raw.reasons.length ? raw.reasons.slice(0, 4) : ['AI web match'],
    commuteScore: Math.max(0, Math.min(100, toNumber(raw.commuteScore) || 0)) || undefined,
    proximitySummary: String(raw.proximitySummary || '').trim() || undefined,
    price: price ?? undefined,
    beds: beds ?? undefined,
    baths: baths ?? undefined,
    sqft: sqft ?? undefined
  };
}

function computeLocationFit(item, answers) {
  const priority = normalizeText(answers.locationPriority || '');
  if (priority === 'not important') {
    return {
      commuteScore: 70,
      proximitySummary: 'Location marked as not important; city-wide fit prioritized.'
    };
  }
  const targets = Array.isArray(answers.locationTargets) ? answers.locationTargets : [];
  if (!targets.length) {
    return {
      commuteScore: 60,
      proximitySummary: 'No destination addresses provided.'
    };
  }
  const listingText = normalizeText(`${item.neighborhood || ''} ${item.subdivision || ''} ${item.addressLine1 || ''} ${item.formattedAddress || ''} ${item.title || ''}`);
  const matched = targets.filter((t) => areaMatchesText(t.address || '', listingText)).length;
  const ratio = matched / targets.length;
  const base = priority === 'extremely important' ? 25 : 40;
  const spread = priority === 'extremely important' ? 75 : 60;
  return {
    commuteScore: Math.max(0, Math.min(100, Math.round(base + ratio * spread))),
    proximitySummary: matched
      ? `Matches ${matched} of ${targets.length} destination location(s).`
      : 'No direct destination-address hit in listing text; city fit used.'
  };
}

function passesCoreConstraints(match, answers) {
  const isCommercial = normalizeText(answers.propertyCategory) === 'commercial';
  const locationText = `${match.neighborhood || ''} ${match.street || ''} ${match.title || ''}`;
  const cityBase = cityMatchesAnswer(match.city, answers);
  const cityOk = isCommercial
    ? (cityBase || areaMatchesText(answers.targetArea, locationText))
    : cityBase;
  const stateOk = locationMatches(match.state, answers.desiredState) || normalizeText(match.state) === normalizeText(toStateCode(answers.desiredState));
  const locationPriority = normalizeText(answers.locationPriority || '');
  const locationTargets = Array.isArray(answers.locationTargets) ? answers.locationTargets : [];
  const areaOk = isCommercial
    ? (!normalizeText(answers.targetArea) ? cityOk : areaMatchesText(answers.targetArea, locationText) || cityOk)
    : (locationPriority === 'not important'
      ? true
      : (locationTargets.length
        ? locationTargets.some((t) => areaMatchesText(t.address || '', locationText))
        : areaMatchesText(answers.targetArea, locationText)));
  const typeOk = propertyTypeMatchesAnswer(match.type, answers.propertyType, answers.purchaseGoal);
  const intentOk = answers.purchaseGoal === 'Buying' ? match.intent === 'buy' : match.intent === 'rent';
  const price = toNumber(match.price);
  const min = Number(answers.budgetMin || 0);
  const max = Number(answers.budgetMax || Number.MAX_SAFE_INTEGER);
  const priceOk = isCommercial
    ? (price === null || price === 0 || (price >= min && price <= max))
    : (price !== null && price >= min && price <= max);
  const hasUrl = Boolean(match.listingUrl);
  const urlOk = !isCommercial || hasUrl;
  return cityOk && stateOk && areaOk && typeOk && intentOk && priceOk && hasUrl && urlOk;
}

function passesCommercialConstraints(match, answers) {
  const stateOk = locationMatches(match.state, answers.desiredState) || normalizeText(match.state) === normalizeText(toStateCode(answers.desiredState));
  const typeOk = propertyTypeMatchesAnswer(match.type, answers.propertyType, answers.purchaseGoal);
  const intentOk = answers.purchaseGoal === 'Buying' ? match.intent === 'buy' : match.intent === 'rent';
  const price = toNumber(match.price);
  const min = Number(answers.budgetMin || 0);
  const max = Number(answers.budgetMax || Number.MAX_SAFE_INTEGER);
  const priceOk = price === null || price === 0 || (price >= min && price <= max);
  const urlOk = Boolean(match.listingUrl);
  return stateOk && typeOk && intentOk && priceOk && urlOk;
}

function parseResponseText(payload) {
  if (typeof payload.output_text === 'string' && payload.output_text.trim()) return payload.output_text.trim();
  const out = Array.isArray(payload.output) ? payload.output : [];
  for (const item of out) {
    const content = Array.isArray(item.content) ? item.content : [];
    for (const part of content) {
      if (typeof part.text === 'string' && part.text.trim()) return part.text.trim();
    }
  }
  return '';
}

function safeJsonParse(text, fallback = null) {
  if (typeof text !== 'string') return fallback;
  const trimmed = text.trim();
  if (!trimmed) return fallback;
  try {
    return JSON.parse(trimmed);
  } catch (_error) {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch (_inner) {
        return fallback;
      }
    }
    return fallback;
  }
}

function extractMatchesFromResponse(payload) {
  if (!payload || typeof payload !== 'object') return null;
  if (payload.matches && typeof payload === 'object') return payload;
  const out = Array.isArray(payload.output) ? payload.output : [];
  for (const item of out) {
    const content = Array.isArray(item.content) ? item.content : [];
    for (const part of content) {
      if (!part || typeof part !== 'object') continue;
      if (part.json && typeof part.json === 'object') return part.json;
      if (typeof part.text === 'string') {
        const parsed = safeJsonParse(part.text, null);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    }
  }
  const fallbackText = parseResponseText(payload);
  const parsed = safeJsonParse(fallbackText, null);
  return parsed;
}

function extractUrls(text) {
  const raw = String(text || '');
  const matches = raw.match(/https?:\/\/[^\s"'<>()]+/g) || [];
  return matches.map((url) => url.replace(/[),.]+$/, '')).filter(Boolean);
}

async function expandSeedUrlsToListings(seedUrls, intent) {
  const seen = new Set();
  const collected = [];
  const seeds = Array.from(new Set(seedUrls.filter(Boolean))).slice(0, 6);
  const headers = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' };
  for (const seed of seeds) {
    if (collected.length >= 12) break;
    try {
      const normalized = seed.startsWith('http') ? seed : `https://${seed}`;
      const proxyUrl = `https://r.jina.ai/http://${normalized.replace(/^https?:\/\//, '')}`;
      const response = await fetch(proxyUrl, { headers });
      if (!response.ok) continue;
      const text = await response.text();
      const urls = extractUrls(text);
      urls.forEach((url) => {
        if (seen.has(url)) return;
        if (!isLikelyListingUrl(url, intent)) return;
        seen.add(url);
        collected.push(url);
      });
    } catch (_error) {
      // ignore failed seed
    }
  }
  return collected;
}

function extractUrlsFromPayload(payload) {
  try {
    return extractUrls(JSON.stringify(payload));
  } catch (_error) {
    return [];
  }
}

function titleFromUrl(url) {
  try {
    const u = new URL(url);
    const parts = u.pathname.split('/').filter(Boolean);
    const last = parts[parts.length - 1] || '';
    const clean = decodeURIComponent(last)
      .replace(/[-_]+/g, ' ')
      .replace(/\d+/g, '')
      .trim();
    return clean ? clean.replace(/\s+/g, ' ') : 'LoopNet listing';
  } catch (_error) {
    return 'LoopNet listing';
  }
}

function coerceMatchesFromUrls(urls, answers) {
  const intent = answers.purchaseGoal === 'Buying' ? 'buy' : 'rent';
  const cleaned = Array.from(new Set(urls.filter((u) => typeof u === 'string' && u.startsWith('http'))));
  let filtered = cleaned.filter((url) => isLikelyListingUrl(url, intent));
  if (!filtered.length) {
    filtered = cleaned.filter((url) => !url.toLowerCase().includes('/search'));
  }
  if (!filtered.length) {
    filtered = cleaned;
  }
  const unique = filtered.slice(0, 10);
  return unique.map((url, index) => ({
    id: `link-${index}-${url}`,
    state: toStateCode(answers.desiredState),
    city: answers.desiredCity,
    neighborhood: answers.targetArea || answers.desiredCity,
    street: inferStreetFromTitle(titleFromUrl(url)),
    title: titleFromUrl(url),
    type: answers.propertyType || 'Commercial',
    listingUrl: url,
    intent: answers.purchaseGoal === 'Buying' ? 'buy' : 'rent',
    score: 62,
    reasons: ['AI matched link', 'Commercial search'],
    commuteScore: 60,
    proximitySummary: 'Commercial location focus applied.'
  }));
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function loopnetTypeSlug(propertyType) {
  const type = normalizeText(propertyType);
  if (!type || type === 'any' || type === 'commercial any') return '';
  if (type.includes('office')) return 'office-space';
  if (type.includes('retail')) return 'retail-space';
  if (type.includes('industrial')) return 'industrial-space';
  if (type.includes('warehouse')) return 'industrial-space';
  return '';
}

function buildLoopnetSearchUrl(answers) {
  const citySlug = slugify(answers.desiredCity);
  const stateCode = slugify(toStateCode(answers.desiredState));
  if (!citySlug || !stateCode) return 'https://www.loopnet.com/search/commercial-real-estate/';
  const typeSlug = loopnetTypeSlug(answers.propertyType);
  const intentSlug = answers.purchaseGoal === 'Buying' ? 'for-sale' : 'for-lease';
  const typeSegment = typeSlug ? `${typeSlug}/` : '';
  return `https://www.loopnet.com/search/commercial-real-estate/${citySlug}-${stateCode}/${typeSegment}${intentSlug}/`;
}


async function findOpenAiMatches(answers) {
  if (!isOpenAIConfigured()) return [];
  const locationPriority = answers.locationPriority || 'Not important';
  const propertyCategory = answers.propertyCategory || 'Residential';
  const isCommercial = normalizeText(propertyCategory) === 'commercial';
  const locationTargets = Array.isArray(answers.locationTargets) ? answers.locationTargets : [];
  const locationTargetText = locationTargets.length
    ? locationTargets.map((t) => `${t.name}: ${t.address}`).join('\n')
    : 'None provided';
  const domainRule = isCommercial
    ? 'Return only LoopNet listing URLs (loopnet.com) for individual properties. Do not use Zillow, Redfin, or Realtor.'
    : 'Return direct listing URL to a single property detail page only.';
  const baseMatchSchema = {
    type: 'object',
    properties: {
      id: { type: 'string' },
      title: { type: 'string' },
      street: { type: 'string' },
      neighborhood: { type: 'string' },
      city: { type: 'string' },
      state: { type: 'string' },
      type: { type: 'string' },
      listingUrl: { type: 'string' },
      price: { type: 'number' },
      beds: { type: 'number' },
      baths: { type: 'number' },
      sqft: { type: 'number' },
      score: { type: 'number' },
      commuteScore: { type: 'number' },
      proximitySummary: { type: 'string' },
      reasons: { type: 'array', items: { type: 'string' } }
    },
    additionalProperties: false
  };
  const residentialSchema = {
    type: 'object',
    properties: {
      matches: {
        type: 'array',
        minItems: 0,
        maxItems: 10,
        items: {
          ...baseMatchSchema,
          required: ['id', 'title', 'street', 'neighborhood', 'city', 'state', 'type', 'listingUrl', 'price', 'beds', 'baths', 'sqft', 'score', 'commuteScore', 'proximitySummary', 'reasons']
        }
      }
    },
    required: ['matches'],
    additionalProperties: false
  };
  const commercialSchema = {
    type: 'object',
    properties: {
      matches: {
        type: 'array',
        minItems: 0,
        maxItems: 10,
        items: {
          ...baseMatchSchema,
          required: ['title', 'city', 'state', 'type', 'listingUrl']
        }
      }
    },
    required: ['matches'],
    additionalProperties: false
  };
  const payloadBase = {
    model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
    input: [
      {
        role: 'system',
        content: [
          {
            type: 'input_text',
            text: 'Return only real, direct property listing links and strict JSON matching the provided schema. Do not invent unavailable data.'
          }
        ]
      },
      {
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: `Find 5-10 active property listings for:
state=${answers.desiredState}
city=${answers.desiredCity}
area=${answers.targetArea}
category=${propertyCategory}
goal=${answers.purchaseGoal}
type=${answers.propertyType}
budgetMin=${answers.budgetMin}
budgetMax=${answers.budgetMax}
bedsMin=${answers.bedsMin}
bathsMin=${answers.bathsMin}
sqftMin=${answers.sqftMin}
yearBuiltMin=${answers.yearBuiltMin}
mustHaveFeatures=${(answers.mustHaveFeatures || []).join(', ')}
locationPriority=${locationPriority}
locationTargets=
${locationTargetText}

Rules:
- State must match exactly
- City can match desired city OR area city in the same metro
- Location handling:
  - If locationPriority = "Not important", search city-wide.
  - If locationPriority = "Moderately important", prioritize at least one destination strongly.
  - If locationPriority = "Extremely important", prioritize balanced proximity to all destinations.
- Exact budget range (if price is unavailable, use 0 and note "Call for price" in reasons).
- Exact property intent/type
- If category is Commercial, beds/baths can be 0 and focus on sqft/location.
- Include commuteScore (0-100) and proximitySummary from location-priority + destination-address fit.
 - ${domainRule}
${isCommercial ? `- Use this search query for LoopNet: "${answers.desiredCity} ${answers.desiredState} ${answers.propertyType} ${answers.targetArea} ${answers.purchaseGoal === 'Buying' ? 'for sale' : 'for lease'} site:loopnet.com"` : ''}`
          }
        ]
      }
    ],
    text: {
      format: {
        type: 'json_schema',
        name: 'estate_rank_matches',
        strict: true,
        schema: isCommercial ? commercialSchema : residentialSchema
      }
    }
  };

  async function request(body) {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify(body)
    });
    if (!response.ok) {
      const details = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${details}`);
    }
    return response.json();
  }

  let parsed;
  let rawText = '';
  let withWebPayload = null;
  try {
    withWebPayload = await request({
      ...payloadBase,
      tools: [{ type: 'web_search_preview' }]
    });
    rawText = parseResponseText(withWebPayload) || '';
    parsed = extractMatchesFromResponse(withWebPayload) || safeJsonParse(rawText, { matches: [] });
  } catch (_error) {
    if (isCommercial) {
      if (rawText) {
        const urls = extractUrls(rawText);
        const coerced = coerceMatchesFromUrls(urls, answers);
        if (coerced.length) return coerced;
      }
      if (withWebPayload) {
        const urls = extractUrlsFromPayload(withWebPayload);
        const coerced = coerceMatchesFromUrls(urls, answers);
        if (coerced.length) return coerced;
      }
      return [];
    }
    const noWeb = await request(payloadBase);
    parsed = extractMatchesFromResponse(noWeb) || safeJsonParse(parseResponseText(noWeb), { matches: [] });
  }

  const rows = Array.isArray(parsed.matches) ? parsed.matches : [];
  const strict = rows
    .map((r) => normalizeAiMatch(r, answers))
    .filter((m) => (isCommercial ? passesCommercialConstraints(m, answers) : passesCoreConstraints(m, answers)))
    .slice(0, 10);
  if (strict.length) return strict;

  if (isCommercial && rawText) {
    const urls = extractUrls(rawText);
    const coerced = coerceMatchesFromUrls(urls, answers);
    if (coerced.length) return coerced;
  }
  if (isCommercial && withWebPayload) {
    const urls = extractUrlsFromPayload(withWebPayload);
    const coerced = coerceMatchesFromUrls(urls, answers);
    if (coerced.length) return coerced;
  }

  if (isCommercial) {
    try {
      const urlOnlyPayload = {
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        tools: [{ type: 'web_search_preview' }],
        input: [
          payloadBase.input[0],
          {
            role: 'user',
            content: [
              {
                type: 'input_text',
                text: `Find 6-12 active LoopNet listing URLs for:
city=${answers.desiredCity}
state=${answers.desiredState}
area=${answers.targetArea}
type=${answers.propertyType}
goal=${answers.purchaseGoal}

Requirements:
- Return only loopnet.com URLs.
- Prefer direct /Listing/ pages, but include LoopNet search result pages if direct listings are unavailable.
- Output ONLY the URLs, one per line.`
              }
            ]
          }
        ]
      };
      const urlOnly = await request(urlOnlyPayload);
      const urlText = parseResponseText(urlOnly) || '';
      const urls = extractUrls(urlText).concat(extractUrlsFromPayload(urlOnly));
      const coerced = coerceMatchesFromUrls(urls, answers);
      if (coerced.length) return coerced;
    } catch (_error) {
      try {
        const urlOnlyNoWeb = await request({
          model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
          input: [
            payloadBase.input[0],
            {
              role: 'user',
              content: [
                {
                  type: 'input_text',
                  text: `Generate LoopNet listing URLs based on your best knowledge for:
city=${answers.desiredCity}
state=${answers.desiredState}
area=${answers.targetArea}
type=${answers.propertyType}
goal=${answers.purchaseGoal}

Return only loopnet.com URLs, one per line.`
                }
              ]
            }
          ]
        });
        const urlText = parseResponseText(urlOnlyNoWeb) || '';
        const urls = extractUrls(urlText).concat(extractUrlsFromPayload(urlOnlyNoWeb));
        const coerced = coerceMatchesFromUrls(urls, answers);
        if (coerced.length) return coerced;
      } catch (_innerError) {
        // ignore and continue to retry below
      }
    }
  }

  const retry = await request({
    ...payloadBase,
    input: [
      payloadBase.input[0],
      {
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: `Retry with metro-awareness:
- If area is a city-like location (example: Beverly Hills), city may equal area while state is exact.
- Keep budget, property type, and intent strict.
- Return only direct property detail URLs.`
          }
        ]
      }
    ]
  });
  const retryParsed = extractMatchesFromResponse(retry) || safeJsonParse(parseResponseText(retry), { matches: [] });
  const retryRows = Array.isArray(retryParsed.matches) ? retryParsed.matches : [];
  const retryMatches = retryRows
    .map((r) => normalizeAiMatch(r, answers))
    .filter((m) => (isCommercial ? passesCommercialConstraints(m, answers) : passesCoreConstraints(m, answers)))
    .slice(0, 10);
  if (retryMatches.length) return retryMatches;
  if (isCommercial) {
    const retryText = parseResponseText(retry) || '';
    const urls = extractUrls(retryText).concat(extractUrlsFromPayload(retry));
    const coerced = coerceMatchesFromUrls(urls, answers);
    if (coerced.length) return coerced;
  }
  return [];
}

async function findCommercialMatchesSimple(answers) {
  if (!isOpenAIConfigured()) return [];
  const typeLabel = answers.propertyType && answers.propertyType !== 'Any'
    ? answers.propertyType
    : 'commercial property';
  const query = `${answers.desiredCity} ${answers.desiredState} ${typeLabel} ${answers.purchaseGoal === 'Buying' ? 'for sale' : 'for lease'}`;
  const mergeMatches = (base, extra) => {
    const seen = new Set(base.map((m) => m.listingUrl));
    extra.forEach((m) => {
      if (!seen.has(m.listingUrl)) {
        seen.add(m.listingUrl);
        base.push(m);
      }
    });
    return base;
  };
  const seedToMatches = async (seedUrls) => {
    if (!seedUrls || !seedUrls.length) return [];
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        tools: [{ type: 'web_search_preview' }],
        input: [
          {
            role: 'system',
            content: [
              { type: 'input_text', text: 'Return only direct property listing URLs, one per line.' }
            ]
          },
          {
            role: 'user',
            content: [
              {
                type: 'input_text',
                text: `Use the web to open the following URLs and extract direct commercial property listing URLs for:
city=${answers.desiredCity}
state=${answers.desiredState}
type=${typeLabel}
goal=${answers.purchaseGoal}

Seed URLs:
${seedUrls.join('\n')}

Rules:
- Return only direct listing pages (single property detail pages).
- Output only URLs, one per line.`
              }
            ]
          }
        ]
      })
    });
    if (!response.ok) return [];
    const payload = await response.json();
    const text = parseResponseText(payload) || '';
    const urls = extractUrls(text).concat(extractUrlsFromPayload(payload));
    return coerceMatchesFromUrls(urls, answers);
  };
  const body = {
    model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
    tools: [{ type: 'web_search_preview' }],
    input: [
      {
        role: 'system',
        content: [
          { type: 'input_text', text: 'Return only real commercial property listing URLs. Output only URLs, one per line.' }
        ]
      },
      {
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: `Find 8-12 active commercial property listing URLs for:
city=${answers.desiredCity}
state=${answers.desiredState}
area=${answers.targetArea}
type=${typeLabel}
goal=${answers.purchaseGoal}

Search query: "${query}"

Rules:
- Return only direct property listing pages (no search/homepages, no blogs).
- Each URL must point to a single property detail page.
- Use multiple providers if needed (LoopNet, Crexi, CommercialCafe, PropertyShark, Realtor, Homes, etc.).
- If exact type yields few results, include the closest commercial subtype in the same city/state.
- Output only URLs, one per line.`
          }
        ]
      }
    ]
  };
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${details}`);
  }
  const payload = await response.json();
  const text = parseResponseText(payload) || '';
  const urls = extractUrls(text).concat(extractUrlsFromPayload(payload));
  const matches = coerceMatchesFromUrls(urls, answers);
  if (matches.length < 6 && urls.length) {
    const intent = answers.purchaseGoal === 'Buying' ? 'buy' : 'rent';
    const expandedUrls = await expandSeedUrlsToListings(urls, intent);
    const expandedMatches = coerceMatchesFromUrls(expandedUrls, answers);
    mergeMatches(matches, expandedMatches);
  }
  if (matches.length >= 6) return matches;
  if (!matches.length && urls.length) {
    const expanded = await seedToMatches(urls);
    if (expanded.length) return expanded;
  }

  try {
    const exclude = matches.map((m) => m.listingUrl).join('\n');
    const extraResponse = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        tools: [{ type: 'web_search_preview' }],
        input: [
          {
            role: 'system',
            content: [
              { type: 'input_text', text: 'Return only direct property listing URLs. Output only URLs, one per line.' }
            ]
          },
          {
            role: 'user',
            content: [
              {
                type: 'input_text',
                text: `Find additional commercial property listing URLs for:
city=${answers.desiredCity}
state=${answers.desiredState}
area=${answers.targetArea}
type=${typeLabel}
goal=${answers.purchaseGoal}

Exclude these URLs:
${exclude}

Return at least 6 new direct listing URLs. Each URL must be a single property detail page, not a search or category page. Use multiple providers if needed.`
              }
            ]
          }
        ]
      })
    });
    if (extraResponse.ok) {
      const extraPayload = await extraResponse.json();
      const extraText = parseResponseText(extraPayload) || '';
      const extraUrls = extractUrls(extraText).concat(extractUrlsFromPayload(extraPayload));
      const extraMatches = coerceMatchesFromUrls(extraUrls, answers);
      if (extraMatches.length < 6 && extraUrls.length) {
        const intent = answers.purchaseGoal === 'Buying' ? 'buy' : 'rent';
        const expandedUrls = await expandSeedUrlsToListings(extraUrls, intent);
        const expandedMatches = coerceMatchesFromUrls(expandedUrls, answers);
        mergeMatches(extraMatches, expandedMatches);
      }
      mergeMatches(matches, extraMatches);
      if (matches.length >= 4) return matches;
    }
  } catch (_error) {
    // ignore and continue to no-web fallback
  }

  try {
    const noWeb = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        input: [
          {
            role: 'system',
            content: [
              { type: 'input_text', text: 'Return only direct property listing URLs, one per line.' }
            ]
          },
          {
            role: 'user',
            content: [
              {
                type: 'input_text',
                text: `Provide direct commercial property listing URLs for:
city=${answers.desiredCity}
state=${answers.desiredState}
area=${answers.targetArea}
type=${typeLabel}
goal=${answers.purchaseGoal}`
              }
            ]
          }
        ]
      })
    });
    if (noWeb.ok) {
      const payloadNoWeb = await noWeb.json();
      const noWebText = parseResponseText(payloadNoWeb) || '';
      const noWebUrls = extractUrls(noWebText).concat(extractUrlsFromPayload(payloadNoWeb));
      const noWebMatches = coerceMatchesFromUrls(noWebUrls, answers);
      if (noWebMatches.length < 6 && noWebUrls.length) {
        const intent = answers.purchaseGoal === 'Buying' ? 'buy' : 'rent';
        const expandedUrls = await expandSeedUrlsToListings(noWebUrls, intent);
        const expandedMatches = coerceMatchesFromUrls(expandedUrls, answers);
        mergeMatches(noWebMatches, expandedMatches);
      }
      mergeMatches(matches, noWebMatches);
      if (matches.length) return matches;
    }
  } catch (_error) {
    // ignore and fallback below
  }

  try {
    const broadResponse = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        tools: [{ type: 'web_search_preview' }],
        input: [
          {
            role: 'system',
            content: [
              { type: 'input_text', text: 'Return only direct property listing URLs, one per line.' }
            ]
          },
          {
            role: 'user',
            content: [
              {
                type: 'input_text',
                text: `Find commercial property listing URLs in:
city=${answers.desiredCity}
state=${answers.desiredState}
goal=${answers.purchaseGoal}

Return 8-12 direct listing URLs from multiple providers.`
              }
            ]
          }
        ]
      })
    });
    if (broadResponse.ok) {
      const broadPayload = await broadResponse.json();
      const broadText = parseResponseText(broadPayload) || '';
      const broadUrls = extractUrls(broadText).concat(extractUrlsFromPayload(broadPayload));
      const broadMatches = coerceMatchesFromUrls(broadUrls, answers);
      if (broadMatches.length < 6 && broadUrls.length) {
        const intent = answers.purchaseGoal === 'Buying' ? 'buy' : 'rent';
        const expandedUrls = await expandSeedUrlsToListings(broadUrls, intent);
        const expandedMatches = coerceMatchesFromUrls(expandedUrls, answers);
        mergeMatches(broadMatches, expandedMatches);
      }
      mergeMatches(matches, broadMatches);
      if (matches.length) return matches;
    }
  } catch (_error) {
    // ignore
  }

  return matches;
}

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function matchesAllFilters(item, answers, intent, opts = {}) {
  const enforceArea = opts.enforceArea !== false;
  const enforceStructure = opts.enforceStructure !== false;
  const stateCode = normalizeText(item.state);
  const desiredStateCode = normalizeText(toStateCode(answers.desiredState));
  if (!(stateCode === desiredStateCode || locationMatches(item.state, answers.desiredState))) return false;
  if (!cityMatchesAnswer(item.city, answers)) return false;

  const area = answers.targetArea;
  const locationPriority = normalizeText(answers.locationPriority || '');
  const locationTargets = Array.isArray(answers.locationTargets) ? answers.locationTargets : [];

  const type = normalizeType(item.propertyType || item.homeType);
  if (answers.propertyType !== 'Any' && !propertyTypeMatchesAnswer(type, answers.propertyType, answers.purchaseGoal)) return false;

  const beds = toNumber(item.bedrooms ?? item.beds);
  const baths = toNumber(item.bathrooms ?? item.baths);
  const sqft = toNumber(item.squareFootage ?? item.sqft ?? item.livingArea);
  const price = toNumber(item.price ?? item.listPrice ?? item.rent);
  const yearBuilt = toNumber(item.yearBuilt);
  const currentYear = new Date().getFullYear();

  if (enforceStructure) {
    if (beds !== null && beds < Number(answers.bedsMin || 0)) return false;
    if (baths !== null && baths < Number(answers.bathsMin || 0)) return false;
    if (sqft !== null && sqft < Number(answers.sqftMin || 0)) return false;
  }
  if (price === null) return false;
  const min = Number(answers.budgetMin || 0);
  const max = Number(answers.budgetMax || Number.MAX_SAFE_INTEGER);
  if (price < min || price > max) return false;
  if (enforceStructure && yearBuilt !== null) {
    if (yearBuilt > currentYear) return false;
    if (yearBuilt < Number(answers.yearBuiltMin || 0)) return false;
  }

  const listingIntent = normalizeText(item.listingType || item.intent || (intent === 'buy' ? 'sale' : 'rent'));
  if (intent === 'buy' && listingIntent.includes('rent')) return false;
  if (intent === 'rent' && listingIntent.includes('sale')) return false;

  if (enforceArea && locationPriority !== 'not important') {
    if (locationTargets.length) {
      const locationText = `${item.neighborhood || ''} ${item.subdivision || ''} ${item.addressLine1 || ''} ${item.formattedAddress || ''}`;
      const anyTargetMatch = locationTargets.some((t) => areaMatchesText(t.address || '', locationText));
      if (!anyTargetMatch && !areaMatchesListing(area, item, answers)) return false;
    } else if (!areaMatchesListing(area, item, answers)) {
      return false;
    }
  }

  return true;
}

function scoreStructuredListing(item, answers) {
  const reasons = [];
  let score = 0;
  reasons.push('Exact state/city match');
  score += 30;

  const area = normalizeText(answers.targetArea);
  const neighborhoodText = normalizeText(`${item.neighborhood || ''} ${item.subdivision || ''} ${item.addressLine1 || ''} ${item.formattedAddress || ''}`);
  if (area && neighborhoodText.includes(area)) {
    reasons.push('Area match');
    score += 25;
  } else if (area) {
    score -= 10;
  }

  const price = toNumber(item.price ?? item.listPrice ?? item.rent);
  if (price !== null) {
    const min = Number(answers.budgetMin || 0);
    const max = Number(answers.budgetMax || Number.MAX_SAFE_INTEGER);
    if (price >= min && price <= max) {
      reasons.push('Within budget');
      score += 20;
    }
  }

  const type = normalizeType(item.propertyType || item.homeType);
  if (propertyTypeMatchesAnswer(type, answers.propertyType, answers.purchaseGoal)) {
    reasons.push(`Type fit (${type})`);
    score += 12;
  } else if (answers.propertyType !== 'Any') {
    score -= 8;
  }

  const year = toNumber(item.yearBuilt);
  if (year !== null && year >= Number(answers.yearBuiltMin || 0)) {
    score += 6;
  } else if (year !== null) {
    score -= 6;
  }

  const mustHave = Array.isArray(answers.mustHaveFeatures) ? answers.mustHaveFeatures : [];
  const featuresText = normalizeText(`${(item.features || []).join(' ')} ${(item.description || '')}`);
  const matchedFeatures = mustHave.filter((f) => featuresText.includes(normalizeText(f)));
  if (matchedFeatures.length) {
    reasons.push(`Features matched: ${matchedFeatures.join(', ')}`);
    score += matchedFeatures.length * 4;
  }

  return { score, reasons };
}

async function findLiveMatches(answers) {
  const isCommercial = normalizeText(answers.propertyCategory) === 'commercial';
  // OpenAI-first (primary engine) as requested.
  if (isOpenAIConfigured()) {
    try {
      const aiMatches = isCommercial
        ? await findCommercialMatchesSimple(answers)
        : await findOpenAiMatches(answers);
      if (aiMatches.length) {
        return {
          matches: aiMatches.slice(0, 10),
          source: 'openai',
          meta: {
            providerTotal: aiMatches.length,
            afterCoreFilters: aiMatches.length,
            structureRelaxed: false,
            openAiUsed: true,
            aiPrimary: true
          }
        };
      }
      // Continue to fallback providers if OpenAI returns zero rows.
    } catch (error) {
      const msg = String(error && error.message ? error.message : error);
      const quotaIssue = msg.includes('OpenAI API error (429)') || msg.includes('insufficient_quota');
      if (!quotaIssue && !msg.includes('did not return matching listings') && !isCommercial) {
        throw error;
      }
      // If OpenAI quota is exhausted, continue to non-OpenAI provider(s) automatically.
    }
  }

  if (isCommercial) {
    const intent = answers.purchaseGoal === 'Buying' ? 'buy' : 'rent';
    const webFallback = await findWebFallbackMatches(answers, intent, true);
    return {
      matches: webFallback.slice(0, 10),
      source: 'web',
      meta: {
        providerTotal: webFallback.length,
        afterCoreFilters: webFallback.length,
        structureRelaxed: false,
        openAiUsed: false,
        aiPrimary: false
      }
    };
  }

  // Fallback path if OpenAI is not configured.
  const intent = answers.purchaseGoal === 'Buying' ? 'buy' : 'rent';
  if (!isRentCastConfigured()) {
    throw new Error('No live provider configured. Add OPENAI_API_KEY or RENTCAST_API_KEY to .env.');
  }

  const urls = [buildRentCastUrl(answers, intent)];
  const desiredCity = normalizeText(answers.desiredCity);
  const areaAsCity = normalizeText(answers.targetArea);
  if (areaAsCity && areaAsCity !== desiredCity) {
    urls.push(buildRentCastCityUrl(answers.targetArea, answers.desiredState, intent));
  }

  const collected = [];
  const seen = new Set();
  let lastError = null;
  for (const url of urls) {
    try {
      const items = await fetchRentCastListings(url);
      items.forEach((item) => {
        const key = String(item.id || item.listingId || `${item.addressLine1 || ''}-${item.city || ''}-${item.state || ''}-${item.zipCode || ''}`);
        if (seen.has(key)) return;
        seen.add(key);
        collected.push(item);
      });
    } catch (error) {
      lastError = error;
    }
  }
  if (!collected.length && lastError) throw lastError;
  const list = collected;

  let filtered = list.filter((item) => matchesAllFilters(item, answers, intent, { enforceArea: true, enforceStructure: true }));
  let structureRelaxed = false;
  if (!filtered.length) {
    filtered = list.filter((item) => matchesAllFilters(item, answers, intent, { enforceArea: true, enforceStructure: false }));
    structureRelaxed = filtered.length > 0;
  }

  const matches = filtered
    .map((item) => ({ item, ranking: scoreStructuredListing(item, answers) }))
    .sort((a, b) => b.ranking.score - a.ranking.score)
    .slice(0, 10)
    .map(({ item, ranking }) => {
      const address = parseListingAddress(item);
      const locationFit = computeLocationFit(item, answers);
      return {
        id: String(item.id || item.listingId || address || Math.random()),
        state: item.state || toStateCode(answers.desiredState),
        city: item.city || answers.desiredCity,
        neighborhood: item.neighborhood || item.subdivision || answers.targetArea,
        street: item.addressLine1 || address || 'Listing address',
        title: item.title || address || 'Property listing',
        type: normalizeType(item.propertyType || item.homeType),
        listingUrl: parseListingUrl(item) || `https://www.zillow.com/homes/${encodeURIComponent(address)}_rb/`,
        intent,
        score: ranking.score,
        reasons: ranking.reasons,
        commuteScore: locationFit.commuteScore,
        proximitySummary: locationFit.proximitySummary,
        price: toNumber(item.price ?? item.listPrice ?? item.rent) ?? undefined,
        beds: toNumber(item.bedrooms ?? item.beds) ?? undefined,
        baths: toNumber(item.bathrooms ?? item.baths) ?? undefined,
        sqft: toNumber(item.squareFootage ?? item.sqft ?? item.livingArea) ?? undefined
      };
    });

  if (!matches.length) {
    const webFallback = await findWebFallbackMatches(answers, intent, false);
    matches.push(...webFallback.slice(0, 10));
  }

  if (!matches.length) {
    const cityWideAnswers = {
      ...answers,
      locationPriority: 'Not important',
      locationTargets: [],
      targetArea: ''
    };
    const cityWide = list
      .filter((item) => matchesAllFilters(item, cityWideAnswers, intent, { enforceArea: false, enforceStructure: false }))
      .slice(0, 10)
      .map((item) => {
        const address = parseListingAddress(item);
        const locationFit = computeLocationFit(item, answers);
        return {
          id: String(item.id || item.listingId || address || Math.random()),
          state: item.state || toStateCode(answers.desiredState),
          city: item.city || answers.desiredCity,
          neighborhood: item.neighborhood || item.subdivision || 'City-wide',
          street: item.addressLine1 || address || 'Listing address',
          title: item.title || address || 'Property listing',
          type: normalizeType(item.propertyType || item.homeType),
          listingUrl: parseListingUrl(item) || `https://www.zillow.com/homes/${encodeURIComponent(address)}_rb/`,
          intent,
          score: 34,
          reasons: ['City-wide fallback', 'Exact budget + type + intent match'],
          commuteScore: locationFit.commuteScore,
          proximitySummary: locationFit.proximitySummary,
          price: toNumber(item.price ?? item.listPrice ?? item.rent) ?? undefined,
          beds: toNumber(item.bedrooms ?? item.beds) ?? undefined,
          baths: toNumber(item.bathrooms ?? item.baths) ?? undefined,
          sqft: toNumber(item.squareFootage ?? item.sqft ?? item.livingArea) ?? undefined
        };
      });
    matches.push(...cityWide);
  }

  return {
    matches,
    source: 'rentcast',
    meta: {
      providerTotal: list.length,
      afterCoreFilters: filtered.length,
      structureRelaxed,
      openAiUsed: false,
      aiPrimary: false
    }
  };
}

async function debugLiveMatches(answers) {
  if (!isRentCastConfigured()) {
    throw new Error('Live data provider not configured. Add RENTCAST_API_KEY to .env.');
  }

  const intent = answers.purchaseGoal === 'Buying' ? 'buy' : 'rent';
  const urls = [buildRentCastUrl(answers, intent)];
  const profile = areaCityProfile(answers.targetArea, answers.desiredCity, answers.desiredState);
  if (profile && Array.isArray(profile.zips)) {
    profile.zips.forEach((zip) => urls.push(buildRentCastZipUrl(answers, intent, zip)));
  }

  const collected = [];
  const seen = new Set();
  let lastError = null;
  for (const url of urls) {
    try {
      const items = await fetchRentCastListings(url);
      items.forEach((item) => {
        const key = String(item.id || item.listingId || `${item.addressLine1 || ''}-${item.city || ''}-${item.state || ''}-${item.zipCode || ''}`);
        if (seen.has(key)) return;
        seen.add(key);
        collected.push(item);
      });
    } catch (error) {
      lastError = error;
    }
  }
  if (!collected.length && lastError) throw lastError;
  const list = collected;
  const checks = {
    stateCity: 0,
    area: 0,
    intent: 0,
    type: 0,
    price: 0,
    bedsBathsSqft: 0,
    year: 0,
    all: 0
  };

  for (const item of list) {
    const stateCode = normalizeText(item.state);
    const desiredStateCode = normalizeText(toStateCode(answers.desiredState));
    const passState = stateCode === desiredStateCode || locationMatches(item.state, answers.desiredState);
    const passCity = cityMatchesAnswer(item.city, answers);
    const passStateCity = passState && passCity;
    if (!passStateCity) continue;
    checks.stateCity += 1;

    const passArea = areaMatchesListing(answers.targetArea, item, answers);
    if (!passArea) continue;
    checks.area += 1;

    const listingIntent = normalizeText(item.listingType || item.intent || (intent === 'buy' ? 'sale' : 'rent'));
    const passIntent = intent === 'buy' ? !listingIntent.includes('rent') : !listingIntent.includes('sale');
    if (!passIntent) continue;
    checks.intent += 1;

    const type = normalizeType(item.propertyType || item.homeType);
    const passType = answers.propertyType === 'Any' || propertyTypeMatchesAnswer(type, answers.propertyType, answers.purchaseGoal);
    if (!passType) continue;
    checks.type += 1;

    const price = toNumber(item.price ?? item.listPrice ?? item.rent);
    const min = Number(answers.budgetMin || 0);
    const max = Number(answers.budgetMax || Number.MAX_SAFE_INTEGER);
    const passPrice = price !== null && price >= min && price <= max;
    if (!passPrice) continue;
    checks.price += 1;

    const beds = toNumber(item.bedrooms ?? item.beds);
    const baths = toNumber(item.bathrooms ?? item.baths);
    const sqft = toNumber(item.squareFootage ?? item.sqft ?? item.livingArea);
    const passBedsBathsSqft =
      (beds === null || beds >= Number(answers.bedsMin || 0)) &&
      (baths === null || baths >= Number(answers.bathsMin || 0)) &&
      (sqft === null || sqft >= Number(answers.sqftMin || 0));
    if (!passBedsBathsSqft) continue;
    checks.bedsBathsSqft += 1;

    const yearBuilt = toNumber(item.yearBuilt);
    const currentYear = new Date().getFullYear();
    const passYear = yearBuilt === null || (yearBuilt <= currentYear && yearBuilt >= Number(answers.yearBuiltMin || 0));
    if (!passYear) continue;
    checks.year += 1;
    checks.all += 1;
  }

  return {
    providerTotal: list.length,
    checks
  };
}

async function sendEmailInvite({ agent, buyer, surveyUrl }) {
  const subject = `EstateRank Survey Invite from ${agent.name}`;
  const text = `Hi,\n\n${agent.name} invited you to complete your EstateRank dream-home survey.\n\nOpen your survey: ${surveyUrl}\nInvite code: ${buyer.inviteCode}\n\n- EstateRank`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#1f2d49">
      <h2 style="margin:0 0 10px">EstateRank Survey Invite</h2>
      <p style="margin:0 0 12px">${agent.name} invited you to complete your dream-home survey.</p>
      <p style="margin:0 0 12px"><a href="${surveyUrl}">Open Survey</a></p>
      <p style="margin:0"><strong>Invite code:</strong> ${buyer.inviteCode}</p>
    </div>
  `;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`
    },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL,
      to: [buyer.email],
      subject,
      text,
      html
    })
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Email provider error (${response.status}): ${details}`);
  }
}

async function sendOfferEmail({ recipientEmail, recipientName, cc, offerId, htmlUrl, buyer, agent }) {
  const subject = `EstateRank Offer Packet ${offerId}`;
  const recipientLine = recipientName ? `Hi ${recipientName},` : 'Hello,';
  const buyerLine = buyer?.name ? `Buyer: ${buyer.name}` : 'Buyer details included in packet';
  const agentLine = agent?.name ? `Prepared by ${agent.name}` : 'Prepared by EstateRank';
  const text = `${recipientLine}\n\n${buyerLine}\n${agentLine}\n\nOffer packet: ${htmlUrl}\n\nPlease review and confirm next steps.\n\n- EstateRank`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#1f2d49">
      <h2 style="margin:0 0 10px">EstateRank Offer Packet</h2>
      <p style="margin:0 0 12px">${recipientLine}</p>
      <p style="margin:0 0 8px">${buyerLine}</p>
      <p style="margin:0 0 12px">${agentLine}</p>
      <p style="margin:0 0 12px"><a href="${htmlUrl}">Open Offer Packet</a></p>
      <p style="margin:0">Offer ID: ${offerId}</p>
    </div>
  `;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`
    },
    body: JSON.stringify({
      from: process.env.FROM_EMAIL,
      to: [recipientEmail].filter(Boolean),
      cc: cc ? [cc] : undefined,
      subject,
      text,
      html
    })
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Email provider error (${response.status}): ${details}`);
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1024 * 1024) {
        reject(new Error('Request too large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function serveFile(filePath, res) {
  fs.readFile(filePath, (err, buffer) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = contentTypes[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(buffer);
  });
}

const server = http.createServer(async (req, res) => {
  if (!req.url || !req.method) {
    sendJson(res, 400, { message: 'Invalid request.' });
    return;
  }

  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  if (req.method === 'POST' && requestUrl.pathname === '/api/send-invite') {
    try {
      const raw = await readBody(req);
      const payload = raw ? JSON.parse(raw) : {};
      const { agent, buyer, surveyUrl } = payload;

      if (!agent || !buyer || !surveyUrl) {
        sendJson(res, 400, { message: 'Missing invite payload.' });
        return;
      }

      if (!buyer.email || !buyer.phone) {
        sendJson(res, 400, { message: 'Buyer email and phone are required.' });
        return;
      }

      const preview = buildInvitePreview({ buyer, surveyUrl });
      if (!isEmailConfigured()) {
        sendJson(res, 200, {
          emailSent: false,
          smsSent: false,
          simulated: true,
          message: 'Email provider is not configured. Add RESEND_API_KEY and FROM_EMAIL in .env.',
          ...preview
        });
        return;
      }

      try {
        await sendEmailInvite({ agent, buyer, surveyUrl });
        sendJson(res, 200, {
          emailSent: true,
          smsSent: false,
          simulated: false,
          message: 'Automated invite email sent.'
        });
      } catch (sendError) {
        sendJson(res, 200, {
          emailSent: false,
          smsSent: false,
          simulated: true,
          message: sendError.message,
          ...preview
        });
      }
      return;
    } catch (error) {
      sendJson(res, 500, { message: `Invite processing failed: ${error.message}` });
      return;
    }
  }

  if (req.method === 'POST' && requestUrl.pathname === '/api/ai-matches') {
    try {
      const raw = await readBody(req);
      const payload = raw ? JSON.parse(raw) : {};
      const answers = payload.answers || {};
      if (!answers.desiredState || !answers.desiredCity) {
        sendJson(res, 400, { message: 'State and city are required.' });
        return;
      }

      const result = await findLiveMatches(answers);
      sendJson(res, 200, { matches: result.matches, source: result.source || 'rentcast', meta: result.meta });
      return;
    } catch (error) {
      sendJson(res, 500, { message: `Live matching failed: ${error.message}`, matches: [] });
      return;
    }
  }

  if (req.method === 'POST' && requestUrl.pathname === '/api/ai-matches-debug') {
    try {
      const raw = await readBody(req);
      const payload = raw ? JSON.parse(raw) : {};
      const answers = payload.answers || {};
      const debug = await debugLiveMatches(answers);
      sendJson(res, 200, { debug });
      return;
    } catch (error) {
      sendJson(res, 500, { message: `Debug matching failed: ${error.message}` });
      return;
    }
  }

  if (req.method === 'POST' && requestUrl.pathname === '/api/offers') {
    try {
      const raw = await readBody(req);
      const payload = raw ? JSON.parse(raw) : {};
      const offer = payload.offer || {};
      const property = payload.property || {};
      const buyer = payload.buyer || {};
      const agent = payload.agent || {};

      if (!offer.offerPrice || (!property.title && !property.listingUrl)) {
        sendJson(res, 400, { message: 'Offer price and property details are required.' });
        return;
      }

      ensureDir(offersDir);
      const offerId = `offer-${Date.now()}`;
      const createdAt = new Date().toISOString();
      const record = {
        offerId,
        createdAt,
        offer,
        property,
        buyer,
        agent,
        context: payload.context || {}
      };

      const html = buildOfferPacketHtml({ offerId, createdAt, buyer, agent, property, offer });
      fs.writeFileSync(path.join(offersDir, `${offerId}.html`), html, 'utf8');
      fs.writeFileSync(path.join(offersDir, `${offerId}.json`), JSON.stringify(record, null, 2), 'utf8');

      sendJson(res, 200, {
        offerId,
        htmlUrl: `/offers/${offerId}.html`,
        jsonUrl: `/offers/${offerId}.json`
      });
      return;
    } catch (error) {
      sendJson(res, 500, { message: `Offer generation failed: ${error.message}` });
      return;
    }
  }

  if (req.method === 'POST' && requestUrl.pathname === '/api/send-offer') {
    try {
      const raw = await readBody(req);
      const payload = raw ? JSON.parse(raw) : {};
      const recipientEmail = String(payload.recipientEmail || '').trim();
      const recipientName = String(payload.recipientName || '').trim();
      const offerId = String(payload.offerId || '').trim();
      const htmlUrl = String(payload.htmlUrl || '').trim();
      const buyer = payload.buyer || {};
      const agent = payload.agent || {};
      const ccAgent = Boolean(payload.ccAgent);
      const ccEmail = ccAgent && agent?.email ? agent.email : '';
      const baseUrl = `${requestUrl.protocol}//${requestUrl.host}`;
      const resolvedHtmlUrl = htmlUrl.startsWith('http') ? htmlUrl : `${baseUrl}${htmlUrl}`;

      if (!recipientEmail && !ccEmail) {
        sendJson(res, 400, { message: 'Recipient email or agent CC is required.' });
        return;
      }

      const preview = buildOfferPreview({ recipientEmail: recipientEmail || ccEmail, offerId, htmlUrl: resolvedHtmlUrl, buyer });
      if (!isEmailConfigured()) {
        sendJson(res, 200, {
          emailSent: false,
          simulated: true,
          message: 'Email provider is not configured. Add RESEND_API_KEY and FROM_EMAIL in .env.',
          ...preview
        });
        return;
      }

      try {
        await sendOfferEmail({
          recipientEmail: recipientEmail || ccEmail,
          recipientName,
          cc: ccEmail && recipientEmail ? ccEmail : '',
          offerId,
          htmlUrl: resolvedHtmlUrl,
          buyer,
          agent
        });
        sendJson(res, 200, { emailSent: true, simulated: false, message: 'Offer packet sent.' });
      } catch (sendError) {
        sendJson(res, 200, {
          emailSent: false,
          simulated: true,
          message: sendError.message,
          ...preview
        });
      }
      return;
    } catch (error) {
      sendJson(res, 500, { message: `Offer send failed: ${error.message}` });
      return;
    }
  }

  const cleanPath = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
  const filePath = path.join(rootDir, path.normalize(cleanPath).replace(/^\/+/, ''));
  const safe = filePath.startsWith(rootDir);

  if (!safe) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    serveFile(filePath, res);
    return;
  }

  serveFile(path.join(rootDir, 'index.html'), res);
});

server.listen(port, host, () => {
  console.log(`EstateRank running on http://${host}:${port}`);
});
