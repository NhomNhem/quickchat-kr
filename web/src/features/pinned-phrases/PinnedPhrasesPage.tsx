import type { PinnedPhrase } from './types';
import { CopyButton } from '../../shared/components/CopyButton';

type Props = { items: PinnedPhrase[]; onRemove: (id: string) => void };

export function PinnedPhrasesPage({ items, onRemove }: Props) {
  return (
    <section className="page-stack">
      <div className="section-heading page-heading">
        <div><h2>Câu đã ghim</h2><p>Câu ghim đang lưu trên trình duyệt hiện tại, chưa đồng bộ nhiều thiết bị.</p></div>
        <span>{items.length} câu</span>
      </div>
      {items.length === 0 ? (
        <div className="empty-state">Chưa có câu nào. Mở Quick Chat và nhấn ☆ Ghim ở câu muốn lưu.</div>
      ) : (
        <div className="phrase-grid">
          {items.map((item) => (
            <article className="phrase-card" key={item.id}>
              <div className="phrase-copy"><strong lang="ko">{item.text}</strong><p>{item.meaning}</p><small>{item.category}</small></div>
              <div className="phrase-actions">
                <CopyButton value={item.text} />
                <button className="pin-btn is-pinned" type="button" onClick={() => onRemove(item.id)}>Bỏ ghim</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}