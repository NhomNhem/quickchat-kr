import { useState } from 'react';
import { CopyButton } from '../../shared/components/CopyButton';

type MapEntry = {
  id: string; name: string; english: string; monster: string; ticket?: string;
  questions: readonly (readonly [string, string])[];
  farm?: { title: string; steps: readonly string[]; note: string; video: string; source: string };
};

const maps: readonly MapEntry[] = [
  {
    id: 'wall3', name: '낮은 성벽3', english: 'Low Castle Wall 3', monster: '그레이 벌쳐', ticket: '잿빛성벽 티켓',
    questions: [
      ['티켓 있어요?', 'Bạn có ticket không?'], ['네, 있어요.', 'Có, mình có.'],
      ['아니요, 없어요.', 'Không, mình không có.'], ['몇 장 필요하세요?', 'Bạn cần mấy vé?'],
      ['한 장 필요해요.', 'Mình cần một vé.'], ['잠시만요, 확인해 볼게요.', 'Chờ chút, để mình kiểm tra.'],
      ['여기서 사냥 중이세요?', 'Bạn đang săn ở đây à?'], ['이 맵 자리 있어요?', 'Map này còn chỗ không?'],
    ],
  },
  {
    id: 'wood1', name: '월하죽림1', english: 'Wolha Bamboo Forest 1', monster: '물도깨비',
    questions: [
      ['여기서 사냥하세요?', 'Bạn đang săn ở đây à?'], ['자리 있어요?', 'Còn chỗ không?'],
      ['다른 채널로 가실 수 있어요?', 'Bạn có thể chuyển channel khác không?'], ['네, 잠시만요.', 'Vâng, chờ chút nhé.'],
    ],
  },
  {
    id: 'boogie', name: '부기 사냥터', english: 'Boogie Farm Route', monster: '부기',
    questions: [
      ['부기 사냥 중이세요?', 'Bạn đang farm Boogie à?'], ['자리 있어요?', 'Còn chỗ không?'],
      ['파티 사냥 가능해요?', 'Có thể farm party không?'], ['네, 같이 해요!', 'Được, cùng farm nhé!'],
    ],
    farm: {
      title: 'Route farm + nhặt meso (ghi chú theo video)',
      steps: [
        'Tầng 3 và tầng 4: dọn quái trước khi hai đợt spawn chồng lên nhau.',
        'Tầng 1 và tầng 2: chờ hai đợt spawn chồng nhau rồi dọn quái.',
        'Sau khi dọn tầng 1–2, đi lên trên và lặp lại vòng farm.',
        'Khi thu hồi meso/item: chạy một vòng theo lộ trình trong video; trước khi đợt spawn tiếp theo xuất hiện, dùng Blizzard dọn quái một lần rồi quay lại vòng farm ban đầu.',
      ],
      note: 'Đây là route được chia sẻ cho farm/boost Boogie; cần quan sát nhịp spawn thực tế và điều chỉnh theo sát thương, tốc độ dọn quái của nhân vật.',
      video: 'https://www.youtube.com/watch?v=eCS6W1FiWEw&t=6s',
      source: 'https://gall.dcinside.com/mgallery/board/view/?id=mapleplanet&no=125826',
    },
  },
];

export function MapGuidePage() {
  const [selectedMap, setSelectedMap] = useState('wall3');
  const map = maps.find((entry) => entry.id === selectedMap) ?? maps[0];

  return (
    <section className="page-stack">
      <div className="section-heading page-heading"><div><h2>Map Guide</h2><p>Copy nhanh tên map, quái, vé và câu hỏi thường gặp.</p></div><span>LOCAL DATABASE</span></div>
      <label className="select-field"><span>Chọn map</span>
        <select value={selectedMap} onChange={(event) => setSelectedMap(event.target.value)}>
          {maps.map((entry) => <option value={entry.id} key={entry.id}>{entry.name} · {entry.english}</option>)}
        </select>
      </label>
      <div className="map-identity-grid">
        <div className="map-identity-card"><small>MAP</small><strong lang="ko">{map.name}</strong><span>{map.english}</span><CopyButton value={map.name} label="Copy map" /></div>
        <div className="map-identity-card"><small>MONSTER</small><strong lang="ko">{map.monster}</strong><span>Tên quái</span><CopyButton value={map.monster} label="Copy quái" /></div>
        {map.ticket ? <div className="map-identity-card"><small>DROP / ITEM</small><strong lang="ko">{map.ticket}</strong><span>Vật phẩm liên quan</span><CopyButton value={map.ticket} label="Copy item" /></div> : null}
      </div>
      <section className="content-section">
        <div className="section-heading"><div><h2>Câu hỏi tại bãi săn</h2><p>Copy từng câu tiếng Hàn để trao đổi nhanh.</p></div><span>{map.questions.length} câu</span></div>
        <div className="qa-grid">
          {map.questions.map(([text, meaning]) => <article className="qa-card" key={text}><div><strong lang="ko">{text}</strong><p>{meaning}</p></div><CopyButton value={text} /></article>)}
        </div>
      </section>
      {map.farm ? <section className="farm-card"><h2>{map.farm.title}</h2><ol>{map.farm.steps.map((step) => <li key={step}>{step}</li>)}</ol><p>{map.farm.note}</p><div className="link-row"><a href={map.farm.video} target="_blank" rel="noreferrer">Mở video hướng dẫn ↗</a><a href={map.farm.source} target="_blank" rel="noreferrer">Mở bài chia sẻ gốc ↗</a></div></section> : null}
    </section>
  );
}