import { useState, type ComponentType } from 'react';
import {
  ArrowLeft,
  Code2,
  GraduationCap,
  Network,
  Newspaper,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { Language } from '../types/chat';
import type { ItSectionTab } from '../types/it';
import type { TranslationStrings } from '../i18n/translations';
import { NetworkingToolsPanel } from './it/NetworkingToolsPanel';
import { CybersecurityPanel } from './it/CybersecurityPanel';
import { ProgrammingToolsPanel } from './it/ProgrammingToolsPanel';
import { TroubleshootingPanel } from './it/TroubleshootingPanel';
import { AiLearningPanel } from './it/AiLearningPanel';
import { TechNewsPanel } from './it/TechNewsPanel';

interface ItSectionViewProps {
  language: Language;
  t: TranslationStrings;
  onBack: () => void;
  onAskAi: (prompt: string) => void;
}

interface TabDef {
  id: ItSectionTab;
  label: (t: TranslationStrings) => string;
  desc: (t: TranslationStrings) => string;
  icon: ComponentType<{ className?: string }>;
  badge?: (t: TranslationStrings) => string;
}

const IT_TABS: ReadonlyArray<TabDef> = [
  {
    id: 'networking',
    label: (t) => t.itTabNetworking,
    desc: (t) => t.itTabNetworkingDesc,
    icon: Network,
  },
  {
    id: 'cybersecurity',
    label: (t) => t.itTabCybersecurity,
    desc: (t) => t.itTabCybersecurityDesc,
    icon: ShieldCheck,
  },
  {
    id: 'programming',
    label: (t) => t.itTabProgramming,
    desc: (t) => t.itTabProgrammingDesc,
    icon: Code2,
  },
  {
    id: 'troubleshooting',
    label: (t) => t.itTabTroubleshooting,
    desc: (t) => t.itTabTroubleshootingDesc,
    icon: Wrench,
  },
  {
    id: 'learning',
    label: (t) => t.itTabLearning,
    desc: (t) => t.itTabLearningDesc,
    icon: GraduationCap,
  },
  {
    id: 'news',
    label: (t) => t.itTabNews,
    desc: (t) => t.itTabNewsDesc,
    icon: Newspaper,
  },
];

export function ItSectionView({
  language,
  t,
  onBack,
  onAskAi,
}: ItSectionViewProps) {
  const [activeTab, setActiveTab] = useState<ItSectionTab>('networking');

  return (
    <main className="taj-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
      <div className="mx-auto w-full max-w-[820px] px-3.5 py-4 sm:px-6 sm:py-6">
        {/* Header */}
        <div className="mb-4 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-[13.5px] font-medium transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>{t.itBackToChat}</span>
            </button>

            <span
              className="truncate text-[11.5px]"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.itLocalOnlyNote}
            </span>
          </div>

          <div>
            <h1
              className="text-[20px] font-semibold tracking-tight sm:text-[22px]"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.itSection}
            </h1>
            <p
              className="mt-0.5 text-[13px] leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.itSectionSubtitle}
            </p>
          </div>
        </div>

        {/* 6-module navigation (scrollable row on small Android screens, 3-col grid on sm+) */}
        <div
          className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3"
          role="tablist"
          aria-label={t.itSection}
        >
          {IT_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className="flex min-h-[52px] min-w-0 flex-col items-start justify-center rounded-2xl border px-3 py-2 text-left transition-colors cursor-pointer touch-manipulation hover:bg-[var(--bg-surface-hover)]"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent)' : 'var(--text-primary)',
                }}
              >
                <div className="flex w-full items-center justify-between gap-1.5">
                  <span className="flex min-w-0 items-center gap-1.5 text-[13px] font-medium">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{tab.label(t)}</span>
                  </span>
                </div>
                {tab.badge && (
                  <span
                    className="mt-0.5 truncate text-[10.5px]"
                    style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }}
                  >
                    {tab.badge(t)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active module */}
        {activeTab === 'networking' && (
          <NetworkingToolsPanel language={language} t={t} onAskAi={onAskAi} />
        )}
        {activeTab === 'cybersecurity' && (
          <CybersecurityPanel language={language} t={t} onAskAi={onAskAi} />
        )}
        {activeTab === 'programming' && (
          <ProgrammingToolsPanel language={language} t={t} onAskAi={onAskAi} />
        )}
        {activeTab === 'troubleshooting' && (
          <TroubleshootingPanel language={language} t={t} onAskAi={onAskAi} />
        )}
        {activeTab === 'learning' && (
          <AiLearningPanel language={language} t={t} onAskAi={onAskAi} />
        )}
        {activeTab === 'news' && (
          <TechNewsPanel language={language} t={t} onAskAi={onAskAi} />
        )}

        <div className="h-6" />
      </div>
    </main>
  );
}
