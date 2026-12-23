import type {
  HttpStatusReference,
  IpScope,
  JsonToolResult,
  JwtDecodeResult,
  NetworkCommandKind,
  PasswordAnalysis,
  PasswordStrengthLevel,
  PortReference,
  RegexMatchEntry,
  RegexToolResult,
  SubnetResult,
  TextToolResult,
  UrlAnalysis,
  UrlFinding,
  UrlRiskLevel,
} from '../types/it';

// =============================================================================
// Networking & Internet Tools (100% client-side, zero network requests)
// =============================================================================

function ipv4ToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    if (part.length > 1 && part.startsWith('0')) return null;
    value = ((value << 8) | n) >>> 0;
  }
  return value >>> 0;
}

function intToIpv4(num: number): string {
  const u = num >>> 0;
  return [
    (u >>> 24) & 255,
    (u >>> 16) & 255,
    (u >>> 8) & 255,
    u & 255,
  ].join('.');
}

function intToBinaryIpv4(num: number): string {
  const u = num >>> 0;
  return [24, 16, 8, 0]
    .map((shift) => ((u >>> shift) & 255).toString(2).padStart(8, '0'))
    .join('.');
}

function getIpClass(firstOctet: number): SubnetResult['ipClass'] {
  if (firstOctet <= 127) return 'A';
  if (firstOctet <= 191) return 'B';
  if (firstOctet <= 223) return 'C';
  if (firstOctet <= 239) return 'D';
  return 'E';
}

function getIpScope(first: number, second: number): IpScope {
  if (first === 127) return 'loopback';
  if (first === 10) return 'private';
  if (first === 172 && second >= 16 && second <= 31) return 'private';
  if (first === 192 && second === 168) return 'private';
  if (first === 169 && second === 254) return 'link_local';
  if (first === 100 && second >= 64 && second <= 127) return 'cgnat';
  if (first >= 224 && first <= 239) return 'multicast';
  return 'public';
}

export function calculateSubnet(
  rawInput: string,
  fallbackPrefix = 24
): { ok: true; data: SubnetResult } | { ok: false; error: string } {
  const cleaned = rawInput.trim();
  if (!cleaned) {
    return { ok: false, error: 'Enter an IPv4 address or CIDR (e.g. 192.168.1.10/24).' };
  }

  let ipPart = cleaned;
  let prefix = fallbackPrefix;
  if (cleaned.includes('/')) {
    const pieces = cleaned.split('/');
    if (pieces.length !== 2) {
      return { ok: false, error: 'Invalid CIDR format. Use x.x.x.x/prefix (0-32).' };
    }
    ipPart = pieces[0].trim();
    const prefixStr = pieces[1].trim();
    if (!/^\d{1,2}$/.test(prefixStr)) {
      return { ok: false, error: 'CIDR prefix must be an integer between 0 and 32.' };
    }
    prefix = Number(prefixStr);
  }

  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return { ok: false, error: 'CIDR prefix must be between 0 and 32.' };
  }

  const ipInt = ipv4ToInt(ipPart);
  if (ipInt === null) {
    return { ok: false, error: 'Invalid IPv4 address. Use four octets from 0 to 255.' };
  }

  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalAddresses = Math.pow(2, 32 - prefix);

  let firstHostInt = networkInt;
  let lastHostInt = broadcastInt;
  let usableHosts = totalAddresses;

  if (prefix <= 30) {
    firstHostInt = (networkInt + 1) >>> 0;
    lastHostInt = (broadcastInt - 1) >>> 0;
    usableHosts = Math.max(0, totalAddresses - 2);
  }

  const firstOctet = (ipInt >>> 24) & 255;
  const secondOctet = (ipInt >>> 16) & 255;

  return {
    ok: true,
    data: {
      input: `${intToIpv4(ipInt)}/${prefix}`,
      ip: intToIpv4(ipInt),
      prefix,
      subnetMask: intToIpv4(maskInt),
      wildcardMask: intToIpv4(wildcardInt),
      networkAddress: intToIpv4(networkInt),
      broadcastAddress: intToIpv4(broadcastInt),
      firstHost: intToIpv4(firstHostInt),
      lastHost: intToIpv4(lastHostInt),
      totalAddresses,
      usableHosts,
      ipClass: getIpClass(firstOctet),
      scope: getIpScope(firstOctet, secondOctet),
      binaryIp: intToBinaryIpv4(ipInt),
    },
  };
}

export const COMMON_PORTS: ReadonlyArray<PortReference> = [
  { port: 22, protocol: 'TCP', service: 'SSH / SFTP', summary: { en: 'Encrypted remote shell and secure file transfer', bn: 'নিরাপদ রিমোট শেল ও ফাইল ট্রান্সফার' } },
  { port: 53, protocol: 'TCP/UDP', service: 'DNS', summary: { en: 'Domain name to IP resolution', bn: 'ডোমেইন নাম থেকে IP অ্যাড্রেস রূপান্তর' } },
  { port: 67, protocol: 'UDP', service: 'DHCP', summary: { en: 'Automatic IP assignment on local networks', bn: 'লোকাল নেটওয়ার্কে স্বয়ংক্রিয় IP বরাদ্দ' } },
  { port: 80, protocol: 'TCP', service: 'HTTP', summary: { en: 'Unencrypted web traffic', bn: 'আনএনক্রিপ্টেড ওয়েব ট্রাফিক' } },
  { port: 443, protocol: 'TCP/UDP', service: 'HTTPS / QUIC', summary: { en: 'Encrypted TLS web traffic', bn: 'TLS এনক্রিপ্টেড নিরাপদ ওয়েব ট্রাফিক' } },
  { port: 465, protocol: 'TCP', service: 'SMTPS', summary: { en: 'Encrypted outgoing email submission', bn: 'এনক্রিপ্টেড ইমেইল পাঠানো' } },
  { port: 587, protocol: 'TCP', service: 'SMTP (STARTTLS)', summary: { en: 'Authenticated outgoing email submission', bn: 'যাচাইকৃত আউটগোয়িং ইমেইল পোর্ট' } },
  { port: 993, protocol: 'TCP', service: 'IMAPS', summary: { en: 'Encrypted incoming email sync', bn: 'এনক্রিপ্টেড ইমেইল গ্রহণ ও সিঙ্ক' } },
  { port: 3306, protocol: 'TCP', service: 'MySQL / MariaDB', summary: { en: 'Relational database server', bn: 'MySQL/MariaDB ডেটাবেস সার্ভার' } },
  { port: 3389, protocol: 'TCP/UDP', service: 'RDP', summary: { en: 'Windows Remote Desktop Protocol', bn: 'Windows রিমোট ডেস্কটপ কানেকশন' } },
  { port: 5432, protocol: 'TCP', service: 'PostgreSQL', summary: { en: 'PostgreSQL database server', bn: 'PostgreSQL ডেটাবেস সার্ভার' } },
  { port: 6379, protocol: 'TCP', service: 'Redis', summary: { en: 'In-memory cache and key-value store', bn: 'ইন-মেমোরি ক্যাশ ও কী-ভ্যালু স্টোর' } },
  { port: 8080, protocol: 'TCP', service: 'HTTP Alt / Proxy', summary: { en: 'Local dev servers and web proxies', bn: 'লোকাল ডেভ সার্ভার ও ওয়েব প্রক্সি' } },
];

export const HTTP_STATUS_CODES: ReadonlyArray<HttpStatusReference> = [
  { code: 200, label: 'OK', category: '2xx', summary: { en: 'Request succeeded normally', bn: 'রিকোয়েস্ট সফলভাবে সম্পন্ন হয়েছে' } },
  { code: 201, label: 'Created', category: '2xx', summary: { en: 'New resource created on server', bn: 'সার্ভারে নতুন রিসোর্স তৈরি হয়েছে' } },
  { code: 301, label: 'Moved Permanently', category: '3xx', summary: { en: 'URL permanently redirected', bn: 'URL স্থায়ীভাবে অন্য ঠিকানায় সরানো হয়েছে' } },
  { code: 304, label: 'Not Modified', category: '3xx', summary: { en: 'Browser can reuse cached copy', bn: 'ব্রাউজার ক্যাশ কপি পুনরায় ব্যবহার করতে পারে' } },
  { code: 400, label: 'Bad Request', category: '4xx', summary: { en: 'Malformed syntax or invalid parameters', bn: 'রিকোয়েস্টের ফরম্যাট বা প্যারামিটার ভুল' } },
  { code: 401, label: 'Unauthorized', category: '4xx', summary: { en: 'Authentication required or invalid token', bn: 'লগইন বা বৈধ টোকেন প্রয়োজন' } },
  { code: 403, label: 'Forbidden', category: '4xx', summary: { en: 'Authenticated but permission denied', bn: 'অনুমতি নেই (অ্যাক্সেস নিষিদ্ধ)' } },
  { code: 404, label: 'Not Found', category: '4xx', summary: { en: 'Requested path does not exist', bn: 'অনুরোধ করা পেজ বা ফাইল পাওয়া যায়নি' } },
  { code: 429, label: 'Too Many Requests', category: '4xx', summary: { en: 'Rate limit or free quota exceeded', bn: 'রেট লিমিট বা ফ্রি কোটা শেষ হয়েছে' } },
  { code: 500, label: 'Internal Server Error', category: '5xx', summary: { en: 'Unhandled exception on the server', bn: 'সার্ভারের অভ্যন্তরীণ ত্রুটি' } },
  { code: 502, label: 'Bad Gateway', category: '5xx', summary: { en: 'Proxy received invalid upstream response', bn: 'প্রক্সি আপস্ট্রিম থেকে ভুল উত্তর পেয়েছে' } },
  { code: 503, label: 'Service Unavailable', category: '5xx', summary: { en: 'Server overloaded or under maintenance', bn: 'সার্ভার সাময়িকভাবে ব্যস্ত বা বন্ধ আছে' } },
  { code: 504, label: 'Gateway Timeout', category: '5xx', summary: { en: 'Upstream server timed out', bn: 'সার্ভার থেকে উত্তর আসতে বেশি সময় নিয়েছে' } },
];

export function sanitizeNetworkTarget(raw: string): string {
  const trimmed = raw.trim();
  const withoutScheme = trimmed.replace(/^https?:\/\//i, '').split('/')[0] ?? '';
  return withoutScheme.replace(/[^a-zA-Z0-9.:-]/g, '').slice(0, 120);
}

export function buildNetworkCommand(
  kind: NetworkCommandKind,
  rawTarget: string,
  os: 'linux_mac' | 'windows'
): string {
  const target = sanitizeNetworkTarget(rawTarget) || 'example.com';
  if (kind === 'ping') {
    return os === 'windows' ? `ping -n 4 ${target}` : `ping -c 4 ${target}`;
  }
  if (kind === 'nslookup') {
    return `nslookup ${target}`;
  }
  if (kind === 'traceroute') {
    return os === 'windows' ? `tracert ${target}` : `traceroute ${target}`;
  }
  const url = /^https?:\/\//i.test(rawTarget.trim())
    ? rawTarget.trim().replace(/[`$;&|<>\\\s]/g, '').slice(0, 200)
    : `https://${target}`;
  return `curl -I ${url}`;
}

// =============================================================================
// Cybersecurity & Security Analysis (100% local, zero data sent to servers)
// =============================================================================

const COMMON_WEAK_SUBSTRINGS = [
  'password',
  '123456',
  'qwerty',
  'admin',
  'welcome',
  'letmein',
  'abc123',
  'bangladesh',
  'iloveyou',
  'pass123',
];

export function analyzePasswordStrength(password: string): PasswordAnalysis {
  const length = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 33;

  const rawEntropy = length > 0 && poolSize > 0 ? length * Math.log2(poolSize) : 0;
  const issues: PasswordAnalysis['issues'] = [];

  if (length < 10) issues.push('short');
  const varietyCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  if (length > 0 && varietyCount < 3) issues.push('missing_variety');

  const lower = password.toLowerCase();
  if (COMMON_WEAK_SUBSTRINGS.some((p) => lower.includes(p))) {
    issues.push('common_pattern');
  }
  if (/(.)\1{2,}/.test(password)) {
    issues.push('repeated_chars');
  }
  if (/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv)/i.test(password)) {
    issues.push('sequential');
  }

  let penalty = 0;
  if (issues.includes('common_pattern')) penalty += 22;
  if (issues.includes('repeated_chars')) penalty += 10;
  if (issues.includes('sequential')) penalty += 12;

  const entropyBits = Math.max(0, Math.round(rawEntropy - penalty));

  let score: PasswordAnalysis['score'] = 0;
  let level: PasswordStrengthLevel = 'very_weak';
  if (entropyBits >= 80 && length >= 12) {
    score = 4;
    level = 'very_strong';
  } else if (entropyBits >= 60) {
    score = 3;
    level = 'strong';
  } else if (entropyBits >= 42) {
    score = 2;
    level = 'fair';
  } else if (entropyBits >= 24) {
    score = 1;
    level = 'weak';
  }

  return {
    length,
    score,
    level,
    entropyBits,
    poolSize,
    hasLower,
    hasUpper,
    hasDigit,
    hasSymbol,
    issues,
  };
}

export async function shaHashHex(
  text: string,
  algorithm: 'SHA-256' | 'SHA-512'
): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto API is unavailable in this browser context.');
  }
  const encoded = new TextEncoder().encode(text);
  const digest = await subtle.digest(algorithm, encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const SUSPICIOUS_TLDS = new Set([
  'zip',
  'mov',
  'xyz',
  'top',
  'click',
  'gq',
  'tk',
  'ml',
  'cf',
  'ga',
  'ru',
  'rest',
  'icu',
]);

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'is.gd',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
]);

const BRAND_KEYWORDS = [
  'google',
  'paypal',
  'facebook',
  'microsoft',
  'apple',
  'amazon',
  'bkash',
  'nagad',
  'whatsapp',
  'telegram',
  'binance',
];

export function analyzeUrlSafety(rawUrl: string): UrlAnalysis {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      protocol: '',
      hostname: '',
      port: '',
      pathname: '',
      riskLevel: 'low',
      findings: [],
      error: 'Enter a URL to inspect locally.',
    };
  }

  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      protocol: '',
      hostname: '',
      port: '',
      pathname: '',
      riskLevel: 'high',
      findings: [],
      error: 'Invalid URL syntax.',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      normalizedUrl: parsed.toString(),
      protocol: parsed.protocol,
      hostname: parsed.hostname,
      port: parsed.port,
      pathname: parsed.pathname,
      riskLevel: 'high',
      findings: [],
      error: `Non-HTTP protocol detected (${parsed.protocol}).`,
    };
  }

  const findings: UrlFinding[] = [];
  const host = parsed.hostname.toLowerCase();

  if (parsed.protocol === 'http:') {
    findings.push({ code: 'insecure_http', severity: 'warning' });
  }
  if (parsed.username || parsed.password) {
    findings.push({ code: 'userinfo_at_trick', severity: 'danger' });
  }
  if (ipv4ToInt(host) !== null || host.startsWith('[')) {
    findings.push({ code: 'ip_literal_host', severity: 'danger', detail: host });
  }
  if (host.includes('xn--')) {
    findings.push({ code: 'punycode_idn', severity: 'warning', detail: host });
  }
  if (/[^\x00-\x7f]/.test(host)) {
    findings.push({ code: 'mixed_script_host', severity: 'warning', detail: host });
  }

  const labels = host.split('.').filter(Boolean);
  if (labels.length >= 4 && ipv4ToInt(host) === null) {
    findings.push({ code: 'many_subdomains', severity: 'warning', detail: String(labels.length) });
  }

  const tld = labels.length >= 2 ? labels[labels.length - 1] : '';
  if (tld && SUSPICIOUS_TLDS.has(tld)) {
    findings.push({ code: 'suspicious_tld', severity: 'warning', detail: `.${tld}` });
  }

  if (URL_SHORTENERS.has(host)) {
    findings.push({ code: 'url_shortener', severity: 'info', detail: host });
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    findings.push({ code: 'unusual_port', severity: 'info', detail: parsed.port });
  }

  if (parsed.search.length > 160) {
    findings.push({ code: 'long_query', severity: 'info', detail: `${parsed.search.length} chars` });
  }

  // Flag brand keywords appearing in subdomains instead of the registrable domain
  if (labels.length >= 3 && ipv4ToInt(host) === null) {
    const subdomains = labels.slice(0, -2).join('.');
    const matchedBrand = BRAND_KEYWORDS.find((b) => subdomains.includes(b));
    if (matchedBrand) {
      findings.push({
        code: 'brand_keyword_in_subdomain',
        severity: 'danger',
        detail: matchedBrand,
      });
    }
  }

  let riskScore = 0;
  for (const f of findings) {
    if (f.severity === 'danger') riskScore += 3;
    else if (f.severity === 'warning') riskScore += 1;
  }

  const riskLevel: UrlRiskLevel =
    riskScore >= 3 ? 'high' : riskScore >= 1 ? 'medium' : 'low';

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    protocol: parsed.protocol,
    hostname: host,
    port: parsed.port,
    pathname: parsed.pathname,
    riskLevel,
    findings,
  };
}

// =============================================================================
// Programming & Software Tools (100% client-side, UTF-8 / Bengali safe)
// =============================================================================

export function formatJsonTool(input: string, indent: number | 'minify' = 2): JsonToolResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, output: '', error: 'Paste JSON text to validate or format.', sizeBytes: 0 };
  }
  try {
    const parsed = JSON.parse(trimmed);
    const output =
      indent === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
    return {
      ok: true,
      output,
      sizeBytes: new TextEncoder().encode(output).length,
    };
  } catch (err) {
    return {
      ok: false,
      output: '',
      error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
      sizeBytes: 0,
    };
  }
}

export function encodeBase64Utf8(input: string): TextToolResult {
  try {
    const bytes = new TextEncoder().encode(input);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return { ok: true, output: btoa(binary) };
  } catch (err) {
    return {
      ok: false,
      output: '',
      error: err instanceof Error ? err.message : 'Could not encode Base64.',
    };
  }
}

export function decodeBase64Utf8(input: string): TextToolResult {
  const cleaned = input.trim().replace(/\s+/g, '');
  if (!cleaned) {
    return { ok: false, output: '', error: 'Enter Base64 text to decode.' };
  }
  try {
    // Support standard and URL-safe Base64
    const normalized = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + '='.repeat(padLen);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { ok: true, output: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  } catch (err) {
    return {
      ok: false,
      output: '',
      error: err instanceof Error ? err.message : 'Invalid Base64 input.',
    };
  }
}

export function encodeUrlTool(input: string): TextToolResult {
  try {
    return { ok: true, output: encodeURIComponent(input) };
  } catch (err) {
    return {
      ok: false,
      output: '',
      error: err instanceof Error ? err.message : 'Could not URL-encode text.',
    };
  }
}

export function decodeUrlTool(input: string): TextToolResult {
  try {
    return { ok: true, output: decodeURIComponent(input) };
  } catch (err) {
    return {
      ok: false,
      output: '',
      error: err instanceof Error ? err.message : 'Invalid percent-encoded URL text.',
    };
  }
}

export function decodeJwtLocal(rawToken: string): JwtDecodeResult {
  const token = rawToken.trim().replace(/^Bearer\s+/i, '');
  const empty = (error: string): JwtDecodeResult => ({
    ok: false,
    headerJson: '',
    payloadJson: '',
    signaturePreview: '',
    algorithm: null,
    issuedAtIso: null,
    expiresAtIso: null,
    isExpired: null,
    error,
  });

  if (!token) {
    return empty('Paste a JWT token (header.payload.signature).');
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return empty('Invalid JWT format: expected exactly 3 dot-separated parts.');
  }

  const headerDecoded = decodeBase64Utf8(parts[0]);
  const payloadDecoded = decodeBase64Utf8(parts[1]);
  if (!headerDecoded.ok || !payloadDecoded.ok) {
    return empty('Could not Base64URL-decode JWT header or payload.');
  }

  try {
    const header = JSON.parse(headerDecoded.output) as Record<string, unknown>;
    const payload = JSON.parse(payloadDecoded.output) as Record<string, unknown>;
    const exp = typeof payload.exp === 'number' && Number.isFinite(payload.exp) ? payload.exp : null;
    const iat = typeof payload.iat === 'number' && Number.isFinite(payload.iat) ? payload.iat : null;

    return {
      ok: true,
      headerJson: JSON.stringify(header, null, 2),
      payloadJson: JSON.stringify(payload, null, 2),
      signaturePreview: parts[2] ? `${parts[2].slice(0, 24)}${parts[2].length > 24 ? '…' : ''}` : '',
      algorithm: typeof header.alg === 'string' ? header.alg : null,
      issuedAtIso: iat !== null ? new Date(iat * 1000).toISOString() : null,
      expiresAtIso: exp !== null ? new Date(exp * 1000).toISOString() : null,
      isExpired: exp !== null ? Date.now() >= exp * 1000 : null,
    };
  } catch {
    return empty('JWT header or payload is not valid JSON.');
  }
}

export function testRegexTool(
  pattern: string,
  rawFlags: string,
  sampleText: string,
  maxMatches = 100
): RegexToolResult {
  if (!pattern) {
    return { ok: false, matches: [], truncated: false, error: 'Enter a regular expression pattern.' };
  }
  const allowedFlags = new Set(['g', 'i', 'm', 's', 'u']);
  const dedupedFlags = Array.from(
    new Set(rawFlags.split('').filter((ch) => allowedFlags.has(ch)))
  ).join('');

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, dedupedFlags);
  } catch (err) {
    return {
      ok: false,
      matches: [],
      truncated: false,
      error: err instanceof Error ? err.message : 'Invalid regular expression.',
    };
  }

  const matches: RegexMatchEntry[] = [];
  let truncated = false;

  if (!dedupedFlags.includes('g')) {
    const m = regex.exec(sampleText);
    if (m) {
      matches.push({
        index: m.index,
        match: m[0],
        groups: m.slice(1).map((g) => g ?? ''),
      });
    }
    return { ok: true, matches, truncated: false };
  }

  while (matches.length < maxMatches) {
    const m = regex.exec(sampleText);
    if (!m) break;
    matches.push({
      index: m.index,
      match: m[0],
      groups: m.slice(1).map((g) => g ?? ''),
    });
    if (m[0].length === 0) {
      regex.lastIndex += 1;
    }
  }

  if (matches.length === maxMatches && regex.exec(sampleText) !== null) {
    truncated = true;
  }

  return { ok: true, matches, truncated };
}
