import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Network,
  Search,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { Language } from '../../types/chat';
import type { IpScope, NetworkCommandKind } from '../../types/it';
import type { TranslationStrings } from '../../i18n/translations';
import {
  buildNetworkCommand,
  calculateSubnet,
  COMMON_PORTS,
  HTTP_STATUS_CODES,
} from '../../utils/itTools';

interface NetworkingToolsPanelProps {
  language: Language;
  t: TranslationStrings;
  onAskAi: (prompt: string) => void;
}

const COMMAND_OPTIONS: ReadonlyArray<{ kind: NetworkCommandKind; label: string }> = [
  { kind: 'ping', label: 'ping' },
  { kind: 'nslookup', label: 'nslookup' },
  { kind: 'traceroute', label: 'traceroute' },
  { kind: 'curl_headers', label: 'curl -I' },
];

export function NetworkingToolsPanel({
  language,
  t,
  onAskAi,
}: NetworkingToolsPanelProps) {
  const [cidrInput, setCidrInput] = useState('192.168.1.10/24');
  const [fallbackPrefix, setFallbackPrefix] = useState(24);

  const [cmdKind, setCmdKind] = useState<NetworkCommandKind>('ping');
  const [cmdTarget, setCmdTarget] = useState('example.com');
  const [cmdOs, setCmdOs] = useState<'linux_mac' | 'windows'>('linux_mac');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [refTab, setRefTab] = useState<'ports' | 'http'>('ports');
  const [refQuery, setRefQuery] = useState('');

  const subnet = useMemo(
    () => calculateSubnet(cidrInput, fallbackPrefix),
    [cidrInput, fallbackPrefix]
  );

  const generatedCommand = useMemo(
    () => buildNetworkCommand(cmdKind, cmdTarget, cmdOs),
    [cmdKind, cmdTarget, cmdOs]
  );

  const filteredPorts = useMemo(() => {
    const q = refQuery.trim().toLowerCase();
    if (!q) return COMMON_PORTS;
    return COMMON_PORTS.filter(
      (item) =>
        String(item.port).includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.protocol.toLowerCase().includes(q) ||
        item.summary.en.toLowerCase().includes(q) ||
        item.summary.bn.toLowerCase().includes(q)
    );
  }, [refQuery]);

  const filteredHttp = useMemo(() => {
    const q = refQuery.trim().toLowerCase();
    if (!q) return HTTP_STATUS_CODES;
    return HTTP_STATUS_CODES.filter(
      (item) =>
        String(item.code).includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.summary.en.toLowerCase().includes(q) ||
        item.summary.bn.toLowerCase().includes(q)
    );
  }, [refQuery]);

  const scopeLabel = (scope: IpScope): string => {
    if (scope === 'private') return t.itScopePrivate;
    if (scope === 'loopback') return t.itScopeLoopback;
    if (scope === 'link_local') return t.itScopeLinkLocal;
    if (scope === 'cgnat') return t.itScopeCgnat;
    if (scope === 'multicast') return t.itScopeMulticast;
    return t.itScopePublic;
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      setCopiedId(null);
    }
  };

  const subnetAiPrompt =
    language === 'bn'
      ? `সাবনেট ${cidrInput || '192.168.1.0/24'} কীভাবে কাজ করে এবং এখানে কয়টি ডিভাইস যুক্ত করা যাবে তা সহজ বাংলায় বুঝিয়ে দাও।`
      : `Explain subnet ${cidrInput || '192.168.1.0/24'} and how many devices can connect in plain English.`;

  return (
    <div className="space-y-4">
      {/* IPv4 Subnet / CIDR Calculator */}
      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <Network className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
            <div className="min-w-0">
              <h2
                className="text-[15px] font-semibold leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                {t.itSubnetTitle}
              </h2>
              <p
                className="mt-0.5 text-[12.5px] leading-relaxed"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.itSubnetSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAskAi(subnetAiPrompt)}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-[12px] font-medium transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--accent)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{t.itAskAiButton}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_140px]">
          <div className="min-w-0">
            <input
              type="text"
              value={cidrInput}
              onChange={(e) => setCidrInput(e.target.value)}
              placeholder={t.itSubnetPlaceholder}
              inputMode="decimal"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="min-h-[44px] w-full rounded-xl border bg-transparent px-3.5 text-[14px] outline-none transition-colors focus:border-[var(--accent)]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
              }}
            />
          </div>
          <label className="flex min-w-0 flex-col gap-1">
            <span className="sr-only">{t.itSubnetPrefixLabel}</span>
            <select
              value={fallbackPrefix}
              onChange={(e) => {
                const nextPrefix = Number(e.target.value);
                setFallbackPrefix(nextPrefix);
                if (cidrInput.includes('/')) {
                  const baseIp = cidrInput.split('/')[0]?.trim() || '192.168.1.10';
                  setCidrInput(`${baseIp}/${nextPrefix}`);
                }
              }}
              aria-label={t.itSubnetPrefixLabel}
              className="min-h-[44px] w-full rounded-xl border px-3 text-[13.5px] outline-none transition-colors focus:border-[var(--accent)]"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {Array.from({ length: 33 }, (_, i) => i).map((p) => (
                <option key={p} value={p}>
                  /{p}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Quick private presets */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {['192.168.1.10/24', '10.0.0.1/16', '172.16.0.1/20', '10.10.10.5/30'].map(
            (preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCidrInput(preset)}
                className="min-h-[34px] rounded-lg border px-2.5 text-[12px] transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {preset}
              </button>
            )
          )}
        </div>

        {!subnet.ok ? (
          <p
            className="mt-3 rounded-xl border px-3 py-2.5 text-[13px]"
            style={{
              backgroundColor: 'var(--danger-soft)',
              borderColor: 'var(--danger)',
              color: 'var(--danger)',
            }}
          >
            {subnet.error}
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: t.itNetworkAddress, value: subnet.data.networkAddress },
                { label: t.itBroadcastAddress, value: subnet.data.broadcastAddress },
                { label: t.itSubnetMask, value: subnet.data.subnetMask },
                { label: t.itWildcardMask, value: subnet.data.wildcardMask },
                {
                  label: t.itHostRange,
                  value: `${subnet.data.firstHost} – ${subnet.data.lastHost}`,
                },
                {
                  label: t.itUsableHosts,
                  value: `${subnet.data.usableHosts.toLocaleString()} / ${subnet.data.totalAddresses.toLocaleString()}`,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl border px-3 py-2.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div
                    className="text-[11.5px]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {row.label}
                  </div>
                  <div
                    className="mt-0.5 break-all text-[13.5px] font-medium"
                    style={{
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {row.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr]">
              <div
                className="rounded-xl border px-3 py-2.5"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                  {t.itIpClassScope}
                </div>
                <div
                  className="mt-0.5 text-[13.5px] font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Class {subnet.data.ipClass} · {scopeLabel(subnet.data.scope)}
                </div>
              </div>
              <div
                className="min-w-0 rounded-xl border px-3 py-2.5"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="text-[11.5px]" style={{ color: 'var(--text-muted)' }}>
                  {t.itBinaryIp}
                </div>
                <div
                  className="mt-0.5 overflow-x-auto text-[12.5px] whitespace-nowrap"
                  style={{
                    color: 'var(--accent)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {subnet.data.binaryIp}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Diagnostic Command Builder */}
      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mb-3 flex items-start gap-2.5">
          <Terminal className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
          <div className="min-w-0">
            <h2
              className="text-[15px] font-semibold leading-snug"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.itCommandGenTitle}
            </h2>
            <p
              className="mt-0.5 text-[12.5px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.itCommandGenSubtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COMMAND_OPTIONS.map((opt) => {
            const active = cmdKind === opt.kind;
            return (
              <button
                key={opt.kind}
                type="button"
                onClick={() => setCmdKind(opt.kind)}
                className="min-h-[40px] rounded-xl border px-3 text-[13px] font-medium transition-colors cursor-pointer touch-manipulation"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto]">
          <input
            type="text"
            value={cmdTarget}
            onChange={(e) => setCmdTarget(e.target.value)}
            placeholder={t.itCommandTargetPlaceholder}
            aria-label={t.itCommandTargetLabel}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="min-h-[44px] w-full rounded-xl border bg-transparent px-3.5 text-[14px] outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
            }}
          />

          <div
            className="grid grid-cols-2 gap-1 rounded-xl p-1"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            <button
              type="button"
              onClick={() => setCmdOs('linux_mac')}
              className="min-h-[36px] rounded-lg px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer touch-manipulation"
              style={{
                backgroundColor:
                  cmdOs === 'linux_mac' ? 'var(--bg-surface-hover)' : 'transparent',
                color:
                  cmdOs === 'linux_mac'
                    ? 'var(--text-primary)'
                    : 'var(--text-muted)',
              }}
            >
              {t.itCommandOsLinuxMac}
            </button>
            <button
              type="button"
              onClick={() => setCmdOs('windows')}
              className="min-h-[36px] rounded-lg px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer touch-manipulation"
              style={{
                backgroundColor:
                  cmdOs === 'windows' ? 'var(--bg-surface-hover)' : 'transparent',
                color:
                  cmdOs === 'windows'
                    ? 'var(--text-primary)'
                    : 'var(--text-muted)',
              }}
            >
              {t.itCommandOsWindows}
            </button>
          </div>
        </div>

        <div
          className="mt-3 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <code
            className="min-w-0 flex-1 overflow-x-auto text-[13.5px] whitespace-nowrap"
            style={{
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            {generatedCommand}
          </code>
          <button
            type="button"
            onClick={() => void handleCopy('cmd', generatedCommand)}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: copiedId === 'cmd' ? 'var(--accent)' : 'var(--text-secondary)',
            }}
          >
            {copiedId === 'cmd' ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{t.copy}</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Common Ports & HTTP Status Reference */}
      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              className="text-[15px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.itReferenceTitle}
            </h2>
            <p
              className="mt-0.5 text-[12.5px]"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.itReferenceSubtitle}
            </p>
          </div>

          <div
            className="grid grid-cols-2 gap-1 rounded-xl p-1"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            <button
              type="button"
              onClick={() => setRefTab('ports')}
              className="min-h-[36px] rounded-lg px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer touch-manipulation"
              style={{
                backgroundColor:
                  refTab === 'ports' ? 'var(--bg-surface-hover)' : 'transparent',
                color:
                  refTab === 'ports' ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {t.itPortsTab}
            </button>
            <button
              type="button"
              onClick={() => setRefTab('http')}
              className="min-h-[36px] rounded-lg px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer touch-manipulation"
              style={{
                backgroundColor:
                  refTab === 'http' ? 'var(--bg-surface-hover)' : 'transparent',
                color:
                  refTab === 'http' ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              {t.itHttpTab}
            </button>
          </div>
        </div>

        <div className="relative mb-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={refQuery}
            onChange={(e) => setRefQuery(e.target.value)}
            placeholder={t.itReferenceSearchPlaceholder}
            aria-label={t.itReferenceSearchPlaceholder}
            className="min-h-[44px] w-full rounded-xl border bg-transparent pl-9 pr-3 text-[13.5px] outline-none transition-colors focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {refTab === 'ports' ? (
          filteredPorts.length === 0 ? (
            <p className="py-4 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
              {t.itNoMatches}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredPorts.map((item) => (
                <div
                  key={item.port}
                  className="rounded-xl border px-3 py-2.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[13.5px] font-semibold"
                      style={{
                        color: 'var(--accent)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      :{item.port} · {item.service}
                    </span>
                    <span
                      className="shrink-0 text-[11px] font-medium"
                      style={{
                        color: 'var(--text-muted)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {item.protocol}
                    </span>
                  </div>
                  <p
                    className="mt-1 text-[12.5px] leading-snug"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.summary[language]}
                  </p>
                </div>
              ))}
            </div>
          )
        ) : filteredHttp.length === 0 ? (
          <p className="py-4 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
            {t.itNoMatches}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {filteredHttp.map((item) => (
              <div
                key={item.code}
                className="rounded-xl border px-3 py-2.5"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[13.5px] font-semibold"
                    style={{
                      color:
                        item.category === '5xx'
                          ? 'var(--danger)'
                          : item.category === '4xx'
                            ? '#f59e0b'
                            : 'var(--accent)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {item.code} {item.label}
                  </span>
                  <span
                    className="shrink-0 text-[11px]"
                    style={{
                      color: 'var(--text-muted)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {item.category}
                  </span>
                </div>
                <p
                  className="mt-1 text-[12.5px] leading-snug"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.summary[language]}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
