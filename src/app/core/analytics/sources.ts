/** Sites reconnus dans le `referrer`, par nom de domaine (sans le TLD). */
const REFERRER_HOSTS: Record<string, string> = {
  google: 'google',
  bing: 'bing',
  duckduckgo: 'duckduckgo',
  ecosia: 'ecosia',
  qwant: 'qwant',
  yahoo: 'yahoo',
  linkedin: 'linkedin',
  'lnkd.in': 'linkedin',
  github: 'github',
  malt: 'malt',
  welcometothejungle: 'wttj',
  indeed: 'indeed',
  facebook: 'facebook',
  instagram: 'instagram',
  't.co': 'x',
  x: 'x',
  twitter: 'x',
  reddit: 'reddit',
  youtube: 'youtube',
  chatgpt: 'ai',
  openai: 'ai',
  perplexity: 'ai',
  'claude.ai': 'ai',
  gemini: 'ai',
  copilot: 'ai',
};

/** Projets en ligne : un visiteur venu de l'un d'eux est compté à part. */
const PROJECT_HOSTS: Record<string, string> = {
  'life-rise': 'projects',
  liferise: 'projects',
  gametime: 'projects',
  'game-time': 'projects',
};

export const SOURCE_LABELS: Record<string, string> = {
  direct: 'Accès direct',
  google: 'Google',
  bing: 'Bing',
  duckduckgo: 'DuckDuckGo',
  ecosia: 'Ecosia',
  qwant: 'Qwant',
  yahoo: 'Yahoo',
  linkedin: 'LinkedIn',
  github: 'GitHub',
  malt: 'Malt',
  wttj: 'Welcome to the Jungle',
  indeed: 'Indeed',
  facebook: 'Facebook',
  instagram: 'Instagram',
  x: 'X',
  reddit: 'Reddit',
  youtube: 'YouTube',
  ai: 'Assistant IA',
  projects: 'Un de mes projets',
  cv: 'CV',
  email: 'Email',
  qr: 'QR code',
  other: 'Autre site',
};

/** Clé lisible et sûre pour Firestore : minuscules, chiffres, tirets. */
export const sanitizeKey = (value: string, max = 40): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max);

const fromHost = (host: string): string | undefined => {
  const bare = host.toLowerCase().replace(/^www\./, '');
  const name = bare.split('.').slice(-2, -1)[0] ?? bare;

  for (const [key, source] of Object.entries(PROJECT_HOSTS)) {
    if (bare.includes(key)) return source;
  }

  return REFERRER_HOSTS[bare] ?? REFERRER_HOSTS[name];
};

/**
 * Origine d'une visite : `utm_source` d'abord (lien posé dans le CV, sur
 * LinkedIn…), sinon le site d'où l'on vient. Les liens internes et l'absence
 * de `referrer` donnent « direct ».
 */
export const resolveSource = (
  search: string,
  referrer: string,
  ownHost: string,
): string => {
  const utm = new URLSearchParams(search).get('utm_source')?.trim();

  if (utm) {
    const key = sanitizeKey(utm, 30);
    return key ? (fromHost(key) ?? key) : 'other';
  }

  if (!referrer) return 'direct';

  let host: string;

  try {
    host = new URL(referrer).hostname;
  } catch {
    return 'other';
  }

  if (!host || host === ownHost) return 'direct';

  return fromHost(host) ?? 'other';
};
