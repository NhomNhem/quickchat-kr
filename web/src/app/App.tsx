import { useMemo, useState } from 'react';
import { QuickChatPage } from '../features/quick-chat/QuickChatPage';
import { MapGuidePage } from '../features/maps/MapGuidePage';
import { ItemBookPage } from '../features/item-book/ItemBookPage';
import { PinnedPhrasesPage } from '../features/pinned-phrases/PinnedPhrasesPage';
import { TeamWorkspacePage } from '../features/team/TeamWorkspacePage';
import { pinnedPhraseRepository } from '../features/pinned-phrases/repository';
import type { PinnedPhrase } from '../features/pinned-phrases/types';

type View = 'quick-chat' | 'map-guide' | 'item-book' | 'pinned' | 'team';
const nav: { id: View; label: string; icon: string }[] = [
  { id: 'quick-chat', label: 'Quick Chat', icon: '💬' },
  { id: 'map-guide', label: 'Map Guide', icon: '🗺️' },
  { id: 'item-book', label: 'Item Book', icon: '🎒' },
  { id: 'pinned', label: 'Đã ghim', icon: '★' },
  { id: 'team', label: 'Team / Chấm công', icon: '👥' },
];

export default function App() {
  const [view, setView] = useState<View>('quick-chat');
  const [pinned, setPinned] = useState<PinnedPhrase[]>(() => pinnedPhraseRepository.list());
  const pinnedIds = useMemo(() => new Set(pinned.map((item) => item.id)), [pinned]);

  function togglePin(phrase: PinnedPhrase) {
    const next = pinned.some((item) => item.id === phrase.id)
      ? pinned.filter((item) => item.id !== phrase.id)
      : [...pinned, phrase];
    pinnedPhraseRepository.save(next);
    setPinned(next);
  }

  function removePin(id: string) {
    const next = pinned.filter((item) => item.id !== id);
    pinnedPhraseRepository.save(next);
    setPinned(next);
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero-decoration" aria-hidden="true">🍁</div>
        <div className="eyebrow">MAPLE PLANET · COMPANION WORKSPACE</div>
        <div className="hero-row">
          <div><h1>한국어 Quick Chat</h1><p>Tra cứu câu tiếng Hàn, map, quái và vật phẩm. Copy một chạm để dùng trong game.</p></div>
          <span className="local-status">PLAYER TOOLKIT</span>
        </div>
      </header>
      <nav className="main-nav" aria-label="Khu vực công cụ">
        {nav.map((item) => <button key={item.id} className={view === item.id ? 'active' : ''} type="button" onClick={() => setView(item.id)}><span>{item.icon}</span>{item.label}{item.id === 'pinned' ? <small>{pinned.length}</small> : null}</button>)}
      </nav>
      <main>
        {view === 'quick-chat' ? <QuickChatPage pinnedIds={pinnedIds} onTogglePin={togglePin} /> : null}
        {view === 'map-guide' ? <MapGuidePage /> : null}
        {view === 'item-book' ? <ItemBookPage /> : null}
        {view === 'pinned' ? <PinnedPhrasesPage items={pinned} onRemove={removePin} /> : null}
        {view === 'team' ? <TeamWorkspacePage /> : null}
      </main>
      <footer className="app-footer"><span>Maple Planet Companion · React + Vite</span><span>Team data chỉ kết nối khi Supabase đã cấu hình</span></footer>
    </div>
  );
}