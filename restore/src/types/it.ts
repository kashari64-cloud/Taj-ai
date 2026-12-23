export type ItSectionTab =
  | 'networking'
  | 'cybersecurity'
  | 'programming'
  | 'news'
  | 'troubleshooting'
  | 'learning';

export type IpScope = 'private' | 'loopback' | 'link_local' | 'cgnat' | 'multicast' | 'public';

export interface SubnetResult {
  input: string;
  ip: string;
  prefix: number;
  subnetMask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstHost: string;
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  ipClass: 'A' | 'B' | 'C' | 'D' | 'E';
  scope: IpScope;
  binaryIp: string;
}

export interface PortReference {
  port: number;
  protocol: 'TCP' | 'UDP' | 'TCP/UDP';
  service: string;
  summary: {
    en: string;
    bn: string;
  };
}

export interface HttpStatusReference {
  code: number;
  label: string;
  category: '2xx' | '3xx' | '4xx' | '5xx';
  summary: {
    en: string;
    bn: string;
  };
}

export type NetworkCommandKind = 'ping' | 'nslookup' | 'traceroute' | 'curl_headers';

export type PasswordStrengthLevel = 'very_weak' | 'weak' | 'fair' | 'strong' | 'very_strong';

export interface PasswordAnalysis {
  length: number;
  score: 0 | 1 | 2 | 3 | 4;
  level: PasswordStrengthLevel;
  entropyBits: number;
  poolSize: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSymbol: boolean;
  issues: Array<'short' | 'common_pattern' | 'repeated_chars' | 'sequential' | 'missing_variety'>;
}

export type UrlRiskLevel = 'low' | 'medium' | 'high';

export interface UrlFinding {
  code:
    | 'insecure_http'
    | 'ip_literal_host'
    | 'punycode_idn'
    | 'userinfo_at_trick'
    | 'many_subdomains'
    | 'suspicious_tld'
    | 'unusual_port'
    | 'url_shortener'
    | 'long_query'
    | 'mixed_script_host'
    | 'brand_keyword_in_subdomain';
  severity: 'info' | 'warning' | 'danger';
  detail?: string;
}

export interface UrlAnalysis {
  valid: boolean;
  normalizedUrl: string;
  protocol: string;
  hostname: string;
  port: string;
  pathname: string;
  riskLevel: UrlRiskLevel;
  findings: UrlFinding[];
  error?: string;
}

export interface JsonToolResult {
  ok: boolean;
  output: string;
  error?: string;
  sizeBytes: number;
}

export interface TextToolResult {
  ok: boolean;
  output: string;
  error?: string;
}

export interface JwtDecodeResult {
  ok: boolean;
  headerJson: string;
  payloadJson: string;
  signaturePreview: string;
  algorithm: string | null;
  issuedAtIso: string | null;
  expiresAtIso: string | null;
  isExpired: boolean | null;
  error?: string;
}

export interface RegexMatchEntry {
  index: number;
  match: string;
  groups: string[];
}

export interface RegexToolResult {
  ok: boolean;
  matches: RegexMatchEntry[];
  truncated: boolean;
  error?: string;
}

// =============================================================================
// Phase 2: Troubleshooting Center & AI Learning Center
// =============================================================================

export interface LocalizedText {
  en: string;
  bn: string;
}

export type TroubleshootingPlatform = 'android' | 'computer';

export type TroubleshootingVerifyStatus = 'unverified' | 'fixed' | 'needs_help';

export interface TroubleshootingGuide {
  id: string;
  platform: TroubleshootingPlatform;
  title: LocalizedText;
  summary: LocalizedText;
  causes: LocalizedText[];
  steps: LocalizedText[];
  safetyWarning: LocalizedText;
  verifyQuestion: LocalizedText;
  aiPrompt: LocalizedText;
}

export type SafeCommandPlatform = 'adb' | 'cmd' | 'powershell';

export interface SafeCommandReference {
  id: string;
  platform: SafeCommandPlatform;
  command: string;
  title: LocalizedText;
  description: LocalizedText;
  caution: LocalizedText;
}

export type LearningLevel = 'beginner' | 'intermediate' | 'advanced';

export interface LearningChapter {
  id: string;
  level: LearningLevel;
  title: LocalizedText;
  explanation: LocalizedText;
  example: LocalizedText;
  practice: LocalizedText;
}

export interface LearningQuizQuestion {
  id: string;
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface LearningCourse {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  chapters: LearningChapter[];
  quiz: LearningQuizQuestion[];
  aiPrompt: LocalizedText;
}

export interface CourseQuizResult {
  answers: Record<string, number>;
  score: number;
  total: number;
  completedAt: number;
}

export interface ItLearningProgress {
  version: 1;
  completedChapters: Record<string, string[]>;
  quizResults: Record<string, CourseQuizResult>;
}

// =============================================================================
// Phase 3: Technology News (Free Public RSS, Safe Allowlist & Cache)
// =============================================================================

export type TechNewsCategory =
  | 'latest'
  | 'ai'
  | 'android'
  | 'computer'
  | 'cybersecurity'
  | 'networking'
  | 'science';

export interface TechNewsItem {
  id: string;
  feedId: string;
  publisher: string;
  title: string;
  summary: string;
  url: string;
  imageUrl: string | null;
  publishedAt: string | null;
  categories: TechNewsCategory[];
}

export interface TechNewsSource {
  id: string;
  publisher: string;
  siteUrl: string;
  ok: boolean;
}

export interface TechNewsFeedError {
  feedId: string;
  publisher: string;
  message: string;
}

export interface TechNewsSnapshot {
  ok: true;
  articles: TechNewsItem[];
  sources: TechNewsSource[];
  feedErrors: TechNewsFeedError[];
  lastUpdated: string;
  cacheTtlSeconds: number;
  fromCache: boolean;
  refreshCooldownSeconds?: number;
}


