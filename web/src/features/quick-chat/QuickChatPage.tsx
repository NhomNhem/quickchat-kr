import { useMemo, useState } from 'react';
import { phraseGroups } from './data/phrase-groups';
import { CopyButton } from '../../shared/components/CopyButton';
import type { PinnedPhrase } from '../pinned-phrases/types';

type QuickChatPageProps = {
  pinnedIds: Set<string>;
  onTogglePin: (phrase: PinnedPhrase) => void;
};

export function QuickChatPage({ pinnedIds, onTogglePin }: QuickChatPageProps) {
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState('all');

  const visibleGroups = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return phraseGroups
      .filter((group) => activeGroup === 'all' || group.id === activeGroup)
      .map((group) => ({
        ...group,
        items: group.items
          .map((item, originalIndex) => ({ item, originalIndex }))
          .filter(({ item }) => {
            const searchable = item.join(' ').toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            return !normalizedQuery || searchable.includes(normalizedQuery);
          }),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeGroup, query]);

  const visibleCount = visibleGroups.reduce((total, group) => total + group.items.length, 0);

  async function copyAllVisible() {
    const text = visibleGroups.flatMap((group) => group.items.map(({ item }) => item[0])).join('\n');
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Individual copy controls remain available if bulk clipboard access is blocked.
    }
  }

  return (
    <section className="page-stack">
      <div className="toolbar-row">
        <label className="search-field">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm câu tiếng Hàn hoặc nghĩa tiếng Việt..."
          />
        </label>
        <button className="button button-primary" type="button" onClick={copyAllVisible}>
          Copy tất cả ({visibleCount})
        </button>
      </div>

      <nav className="filter-tabs" aria-label="Lọc câu giao tiếp">
        <button className={activeGroup === 'all' ? 'active' : ''} onClick={() => setActiveGroup('all')} type="button">Tất cả</button>
        {phraseGroups.map((group) => (
          <button key={group.id} className={activeGroup === group.id ? 'active' : ''} onClick={() => setActiveGroup(group.id)} type="button">
            {group.title.replace(/^.+?\s/, '')}
          </button>
        ))}
      </nav>

      {visibleGroups.length === 0 ? (
        <div className="empty-state">Không tìm thấy câu phù hợp. Thử từ khóa khác nhé.</div>
      ) : (
        visibleGroups.map((group) => (
          <section className="content-section" key={group.id}>
            <div className="section-heading">
              <div><h2>{group.title}</h2><p>{group.sub}</p></div>
              <span>{group.items.length} câu</span>
            </div>
            <div className="phrase-grid">
              {group.items.map(({ item, originalIndex }) => {
                const id = group.id + ':' + originalIndex;
                const pinned = pinnedIds.has(id);
                const phrase: PinnedPhrase = {
                  id,
                  text: item[0],
                  meaning: item[1],
                  category: group.title,
                  createdAt: new Date().toISOString(),
                };
                return (
                  <article className="phrase-card" key={id}>
                    <div className="phrase-copy">
                      <strong lang="ko">{item[0]}</strong>
                      <p>{item[1]}</p>
                      {item[2] ? <small>{item[2]}</small> : null}
                    </div>
                    <div className="phrase-actions">
                      <CopyButton value={item[0]} />
                      <button className={'pin-btn ' + (pinned ? 'is-pinned' : '')} type="button" onClick={() => onTogglePin(phrase)} aria-pressed={pinned}>
                        {pinned ? '★ Đã ghim' : '☆ Ghim'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))
      )}
    </section>
  );
}