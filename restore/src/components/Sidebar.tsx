import { useMemo, useState, useRef, useEffect } from 'react';
import {
  Check,
  Cpu,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Settings,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import type { Conversation, Language } from '../types/chat';
import type { TranslationStrings } from '../i18n/translations';
import { groupConversationsByDate, type DateBucket } from '../utils/storage';
import { TajLogo } from './TajLogo';

interface SidebarProps {
  isOpenMobile: boolean;
  isOpenDesktop: boolean;
  conversations: Conversation[];
  activeConversationId: string | null;
  activeView: 'chat' | 'settings' | 'it';
  language: Language;
  t: TranslationStrings;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (id: string, title: string) => void;
  onRequestDeleteConversation: (conversation: Conversation) => void;
  onOpenItSection: () => void;
  onOpenSettings: () => void;
  onOpenLocalAi: () => void;
  onChangeLanguage: (lang: Language) => void;
}

export function Sidebar({
  isOpenMobile,
  isOpenDesktop,
  conversations,
  activeConversationId,
  activeView,
  language,
  t,
  onCloseMobile,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onRequestDeleteConversation,
  onOpenItSection,
  onOpenSettings,
  onOpenLocalAi,
  onChangeLanguage,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const editInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return conversations;
    return conversations.filter(
      (conv) =>
        conv.title.toLowerCase().includes(trimmed) ||
        conv.messages.some((m) => m.text.toLowerCase().includes(trimmed))
    );
  }, [conversations, query]);

  const grouped = useMemo(() => groupConversationsByDate(filtered), [filtered]);

  const bucketLabel = (bucket: DateBucket): string => {
    if (bucket === 'today') return t.today;
    if (bucket === 'yesterday') return t.yesterday;
    if (bucket === 'previous7Days') return t.previous7Days;
    return t.older;
  };

  const startRename = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditValue(conv.title);
  };

  const commitRename = () => {
    if (!editingId) return;
    const trimmed = editValue.trim();
    if (trimmed) {
      onRenameConversation(editingId, trimmed.slice(0, 60));
    }
    setEditingId(null);
    setEditValue('');
  };

  const sidebarContent = (
    <div
      className="flex h-full w-full flex-col border-r"
      style={{
        backgroundColor: 'var(--bg-sidebar)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Top brand + New chat */}
      <div className="pt-safe shrink-0 px-3 pt-3 pb-2.5">
        <div className="mb-3 flex items-center justify-between px-1.5">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="flex min-h-[44px] items-center gap-2.5 rounded-lg pr-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            <TajLogo size={22} className="shrink-0 text-[var(--accent)]" />
            <span
              className="text-[15px] font-semibold tracking-tight whitespace-nowrap"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.appName}
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-11 w-11 items-center justify-center rounded-lg lg:hidden cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{ color: 'var(--text-secondary)' }}
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <Plus className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span className="truncate">{t.newChat}</span>
        </button>

        {/* Live chat search */}
        <div className="relative mt-2.5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchChats}
            aria-label={t.searchChats}
            className="min-h-[40px] w-full rounded-xl border bg-transparent pl-9 pr-8 text-[13px] outline-none transition-colors focus:border-[var(--border-strong)]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md cursor-pointer hover:bg-[var(--bg-surface-hover)]"
              style={{ color: 'var(--text-muted)' }}
              aria-label={t.close}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable conversation list */}
      <nav
        className="taj-scroll min-h-0 flex-1 overflow-y-auto px-2.5 py-2"
        aria-label={t.openMenu}
      >
        {grouped.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <MessageSquare
              className="mx-auto mb-2.5 h-5 w-5"
              style={{ color: 'var(--text-muted)' }}
            />
            <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {query.trim() ? t.noSearchResults : t.noChatsYet}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {grouped.map(({ bucket, items }) => (
              <div key={bucket}>
                <div
                  className="mb-1 px-2.5 text-[12px] font-medium"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {bucketLabel(bucket)}
                </div>
                <ul className="space-y-0.5">
                  {items.map((conv) => {
                    const isActive =
                      activeView === 'chat' && conv.id === activeConversationId;
                    const isEditing = editingId === conv.id;

                    if (isEditing) {
                      return (
                        <li
                          key={conv.id}
                          className="flex items-center gap-1 rounded-xl border px-2 py-1"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-strong)',
                          }}
                        >
                          <input
                            ref={editInputRef}
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename();
                              if (e.key === 'Escape') {
                                setEditingId(null);
                                setEditValue('');
                              }
                            }}
                            maxLength={60}
                            className="min-h-[34px] min-w-0 flex-1 bg-transparent px-1.5 text-[13px] outline-none"
                            style={{ color: 'var(--text-primary)' }}
                          />
                          <button
                            type="button"
                            onClick={commitRename}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                            style={{ color: 'var(--accent)' }}
                            aria-label={t.save}
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditValue('');
                            }}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg cursor-pointer hover:bg-[var(--bg-surface-hover)]"
                            style={{ color: 'var(--text-muted)' }}
                            aria-label={t.cancel}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </li>
                      );
                    }

                    return (
                      <li
                        key={conv.id}
                        className="group relative flex items-center rounded-xl transition-colors"
                        style={{
                          backgroundColor: isActive
                            ? 'var(--bg-surface-hover)'
                            : 'transparent',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectConversation(conv.id);
                            onCloseMobile();
                          }}
                          className="flex min-h-[44px] min-w-0 flex-1 items-center rounded-xl px-2.5 text-left text-[13.5px] transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                          style={{
                            color: isActive
                              ? 'var(--text-primary)'
                              : 'var(--text-secondary)',
                            fontWeight: isActive ? 500 : 400,
                          }}
                          title={conv.title}
                        >
                          <span className="truncate">{conv.title}</span>
                        </button>

                        <div
                          className={`flex shrink-0 items-center gap-0.5 pr-1 transition-opacity ${
                            isActive
                              ? 'opacity-100'
                              : 'opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => startRename(conv)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer hover:bg-[var(--bg-surface)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                            style={{ color: 'var(--text-muted)' }}
                            aria-label={t.rename}
                            title={t.rename}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDeleteConversation(conv)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                            style={{ color: 'var(--text-muted)' }}
                            aria-label={t.delete}
                            title={t.delete}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </nav>

      {/* Footer: language switch + Settings */}
      <div
        className="pb-safe shrink-0 space-y-2 border-t px-3 pt-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div
          className="grid grid-cols-2 gap-1 rounded-xl p-1"
          style={{ backgroundColor: 'var(--bg-surface)' }}
          role="group"
          aria-label={t.uiLanguageLabel}
        >
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className="min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{
              backgroundColor:
                language === 'en' ? 'var(--bg-surface-hover)' : 'transparent',
              color:
                language === 'en'
                  ? 'var(--text-primary)'
                  : 'var(--text-muted)',
            }}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('bn')}
            className="min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{
              backgroundColor:
                language === 'bn' ? 'var(--bg-surface-hover)' : 'transparent',
              color:
                language === 'bn'
                  ? 'var(--text-primary)'
                  : 'var(--text-muted)',
            }}
          >
            বাংলা
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onOpenItSection();
            onCloseMobile();
          }}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{
            backgroundColor:
              activeView === 'it' ? 'var(--bg-surface-hover)' : 'transparent',
            color:
              activeView === 'it' ? 'var(--text-primary)' : 'var(--text-secondary)',
          }}
          aria-pressed={activeView === 'it'}
        >
          <Terminal className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span className="truncate">{t.itSection}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenLocalAi();
            onCloseMobile();
          }}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{
            color: 'var(--text-secondary)',
          }}
        >
          <Cpu className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span className="truncate">{t.localAiSection}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer hover:bg-[var(--bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          style={{
            backgroundColor:
              activeView === 'settings'
                ? 'var(--bg-surface-hover)'
                : 'transparent',
            color:
              activeView === 'settings'
                ? 'var(--text-primary)'
                : 'var(--text-secondary)',
          }}
        >
          <Settings className="h-4 w-4 shrink-0" />
          <span>{t.settings}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible rail */}
      <aside
        className={`hidden shrink-0 transition-[transform,opacity] duration-200 lg:block ${
          isOpenDesktop ? 'w-[272px] opacity-100' : 'w-0 overflow-hidden opacity-0'
        }`}
        aria-hidden={!isOpenDesktop}
      >
        <div className="h-full w-[272px]">{sidebarContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          isOpenMobile ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!isOpenMobile}
      >
        <div
          onClick={onCloseMobile}
          className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-200 ${
            isOpenMobile ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-[min(86vw,308px)] shadow-2xl transition-transform duration-200 ease-out ${
            isOpenMobile ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent}
        </aside>
      </div>
    </>
  );
}
