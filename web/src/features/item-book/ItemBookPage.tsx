import { useMemo, useState, type FormEvent } from 'react';
import { CopyButton } from '../../shared/components/CopyButton';
import { baseItems, type ItemCategory, type ItemRecord } from './data/items';

const STORAGE_KEY = 'mp-companion-items';
const categoryOptions: { value: 'all' | ItemCategory; label: string }[] = [
  { value: 'all', label: 'Tất cả danh mục' }, { value: 'equipment', label: 'Equipment · 장비' },
  { value: 'consumable', label: 'Consumables · 소비' }, { value: 'quest', label: 'Quest Items · 퀘스트' },
  { value: 'other', label: 'Other · 기타' },
];

function readCustomItems(): ItemRecord[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    let changed = false;
    const migrated = (parsed as ItemRecord[]).map((item, index) => {
      if (item._localId) return item;
      changed = true;
      return { ...item, _localId: 'legacy-' + index + '-' + Date.now().toString(36) };
    });
    if (changed) localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
    return migrated;
  } catch { return []; }
}

export function ItemBookPage() {
  const [customItems, setCustomItems] = useState<ItemRecord[]>(readCustomItems);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ItemCategory>('all');
  const [name, setName] = useState('');
  const [meaning, setMeaning] = useState('');
  const [newCategory, setNewCategory] = useState<ItemCategory>('consumable');
  const [image, setImage] = useState('');

  const filteredItems = useMemo(() => [...baseItems, ...customItems].filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    const searchable = (item.name + ' ' + (item.meaning || '')).toLocaleLowerCase('vi');
    return matchesCategory && (!query.trim() || searchable.includes(query.trim().toLocaleLowerCase('vi')));
  }), [category, customItems, query]);

  function persist(items: ItemRecord[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setCustomItems(items);
    } catch {
      window.alert('Bộ nhớ trình duyệt đầy. Hãy dùng ảnh nhỏ hơn hoặc xóa bớt item cá nhân.');
    }
  }

  function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const next: ItemRecord = {
      _localId: 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
      name: trimmedName, meaning: meaning.trim(), category: newCategory, image,
    };
    persist([...customItems, next]);
    setName(''); setMeaning(''); setImage(''); setNewCategory('consumable');
  }

  function readImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 700000) {
      window.alert('Chọn file ảnh hợp lệ, tối đa 700 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  function removeItem(id: string) {
    if (!window.confirm('Xóa item cá nhân này khỏi Item Book?')) return;
    persist(customItems.filter((item) => item._localId !== id));
  }

  return (
    <section className="page-stack">
      <div className="section-heading page-heading"><div><h2>Item Book</h2><p>Mỗi item đều có nút copy tên tiếng Hàn.</p></div><span>{filteredItems.length} items</span></div>
      <div className="toolbar-row">
        <label className="search-field"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm tên item tiếng Hàn hoặc tiếng Việt..." /></label>
        <select className="select-control" value={category} onChange={(event) => setCategory(event.target.value as 'all' | ItemCategory)}>{categoryOptions.map((entry) => <option value={entry.value} key={entry.value}>{entry.label}</option>)}</select>
      </div>
      <form className="add-item-form" onSubmit={addItem}>
        <div className="section-heading"><div><h3>＋ Thêm item cá nhân</h3><p>Dữ liệu giữ theo khóa localStorage cũ để tiếp tục dùng được item đã lưu.</p></div></div>
        <div className="form-grid">
          <input value={name} onChange={(event) => setName(event.target.value)} required placeholder="Tên item tiếng Hàn" />
          <input value={meaning} onChange={(event) => setMeaning(event.target.value)} placeholder="Ghi chú / nghĩa tiếng Việt" />
          <select value={newCategory} onChange={(event) => setNewCategory(event.target.value as ItemCategory)}>{categoryOptions.filter((entry) => entry.value !== 'all').map((entry) => <option value={entry.value} key={entry.value}>{entry.label}</option>)}</select>
          <label className="file-field">Chọn ảnh (tối đa 700 KB)<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => readImage(event.target.files?.[0])} /></label>
          <input value={image.startsWith('data:') ? 'Đã chọn ảnh từ máy' : image} onChange={(event) => setImage(event.target.value)} placeholder="Hoặc dán URL ảnh trực tiếp" />
          <button className="button button-primary" type="submit">Thêm vào Item Book</button>
        </div>
        {image ? <div className="image-preview"><img src={image} alt="Xem trước item" /><button className="text-button" type="button" onClick={() => setImage('')}>Bỏ ảnh</button></div> : null}
      </form>
      {filteredItems.length === 0 ? <div className="empty-state">Không tìm thấy item.</div> : (
        <div className="item-grid">
          {filteredItems.map((item) => (
            <article className="item-card" key={item.id || item._localId || item.name}>
              <div className="item-icon">{item.image || item.icon ? <img src={item.image || item.icon} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} /> : <span>📦</span>}</div>
              <div className="item-details"><strong lang="ko">{item.name}</strong><p>{item.meaning || 'Item tiếng Hàn'}</p><div className="item-actions"><CopyButton value={item.name} label="Copy tên" />{item.source ? <a href={item.source} target="_blank" rel="noreferrer">Data ↗</a> : null}{item._localId ? <button className="text-button danger" type="button" onClick={() => removeItem(item._localId!)}>Xóa</button> : null}</div></div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}