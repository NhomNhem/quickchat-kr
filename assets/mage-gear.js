(() => {
'use strict';
const MAGE_GEAR_SOURCE = {
 weapons: 'https://toolog.tistory.com/12?category=1349172',
 armor: 'https://toolog.tistory.com/20',
 accessories: 'https://toolog.tistory.com/15',
 weaponDb: 'https://chowayo.com/items/equip?category=weapon&req_job=2&sort=mad',
 armorDb: 'https://chowayo.com/items/equip?category=armor&req_job=2&req_level=120&sort=req_level',
 planetHelper: 'https://planet-helper.com/items',
 currentBuild: 'https://gongnote.com/planet/info/item-setting/'
};
const MAGE_GEAR = [
/* WANDS — standard drop-confirmed progression */
{slot:'wand',level:33,name:'위저드 완드',attack:30,magic:48,stats:'ATK 30 · MATK 48',drop:'바나드 그레이, 엑스텀프, 염소, 티키, 흰 닭',source:'weapons'},
{slot:'wand',level:38,name:'페어리 완드',attack:33,magic:53,stats:'ATK 33 · MATK 53',drop:'머쉬맘, 북치는 토끼, 트위터, 플레이 씰',source:'weapons'},
{slot:'wand',level:38,name:'크리스탈 완드',attack:33,magic:53,stats:'ATK 33 · MATK 53',drop:'모래거인, 스톤골렘, 주니어 씰, 파이어보어',source:'weapons'},
{slot:'wand',level:48,name:'크로미',attack:39,magic:63,stats:'ATK 39 · MATK 63',drop:'단지, 롬바드, 메카티안, 미스릴 뮤테, 세르프, 스톤버그, 총리대신, 틱톡, 파우스트',source:'weapons'},
{slot:'wand',level:54,name:'하트 완드',attack:45,magic:68,int:2,mp:50,stats:'ATK 45 · MATK 68 · INT +2 · HP +50',drop:'타이머',source:'weapons'},
{slot:'wand',level:58,name:'이블테일러',attack:45,magic:73,stats:'ATK 45 · MATK 73',drop:'레드 드레이크, 믹스골렘, 소울테니, 타이머',source:'weapons'},
{slot:'wand',level:68,name:'엔젤윙즈',attack:51,magic:83,stats:'ATK 51 · MATK 83',drop:'다일, 다크 드레이크, 듀얼 비틀, 레드 슬라임, 불독, 실버 슬라임, 태륜',source:'weapons'},
{slot:'wand',level:78,name:'피닉스 완드',attack:57,magic:93,stats:'ATK 57 · MATK 93',drop:'데스테니, 듀얼 버크, 레드 슬라임, 불독, 실버 슬라임, 암슈트S, 요괴선사',source:'weapons'},
{slot:'wand',level:88,name:'마기코라스',attack:63,magic:103,int:1,stats:'ATK 63 · MATK 103 · INT +1',drop:'블루 드래곤터틀, 키메라, 파풀라투스',source:'weapons'},
{slot:'wand',level:98,name:'다이몬의 완드',attack:69,magic:113,stats:'ATK 69 · MATK 113',drop:'그리프, 레비아탄, 마뇽, 블루 와이번, 자쿰, 혼테일 등',source:'weapons',detail:'https://chowayo.com/items/1372010'},
{slot:'wand',level:108,name:'드래곤 완드',attack:75,magic:123,stats:'ATK 75 · MATK 123',drop:'획득처가 서로 다르게 기록됨: Toolog—혼테일·카오스 혼테일 / Chowayo—혼테일 40%',source:'weapons',detail:'https://chowayo.com/items/1372032',note:'구매 전 인게임 드롭 정보를 한 번 더 확인하세요. DB 요구 INT 325 · LUK 110 · 공속 6 · 업그레이드 7회.'},
{slot:'wand',level:118,name:'리버스 엔릴 티어',attack:81,magic:133,stats:'ATK 81 · MATK 133',drop:'핑크빈',source:'weapons',note:'Toolog 도감 기준 기본 옵션. 성장/서버 변형 여부는 인게임 확인.'},
{slot:'wand',level:118,name:'타임리스 엔릴 티어',attack:84,magic:140,stats:'ATK 84 · MATK 140',drop:'핑크빈 · Chowayo DB 표기 1%',source:'weapons',detail:'https://chowayo.com/items/1372044',note:'수치 차이: Toolog 정옵 표기는 82/138, Chowayo 아이템 상세는 84/140. 거래 전 실제 아이템 창을 우선 확인하세요.'},
/* STAFFS — standard drop-confirmed progression */
{slot:'staff',level:30,name:'써클윈드 스태프',attack:30,magic:44,stats:'ATK 30 · MATK 44',drop:'겁먹은 와일드보어, 노란 도마뱀, 로랑, 리티, 목도리 프릴드, 아이언 호그, 와일드보어, 크립',source:'weapons'},
{slot:'staff',level:35,name:'페탈 스태프',attack:35,magic:50,stats:'ATK 35 · MATK 50',drop:'레츠, 마스크피쉬, 소, 스카이세이버, 스톤볼, 트리플 루모',source:'weapons'},
{slot:'staff',level:40,name:'홀 스태프',attack:38,magic:55,stats:'ATK 38 · MATK 55',drop:'네펜데스, 블랙 라츠, 블루 퍼퓸, 스켈독, 크로코, 틱톡 등',source:'weapons'},
{slot:'staff',level:45,name:'아크 스태프',attack:41,magic:60,stats:'ATK 41 · MATK 60',drop:'강화된 아이언 뮤테, 좀비루팡, 카파 드레이크, 큰 구름여우, 클랑, 홍화사',source:'weapons'},
{slot:'staff',level:55,name:'쏜즈',attack:47,magic:70,stats:'ATK 47 · MATK 70',drop:'다크 주니어 예티, 드레이크, 머쉬맘, 물도깨비, 세르프, 총리대신, 파우스트, 페페, 폭주족 원숭이',source:'weapons'},
{slot:'staff',level:65,name:'이블윙즈',attack:53,magic:80,stats:'ATK 53 · MATK 80',drop:'니벨룽겐 전함, 다크 스톤골렘, 대왕지네, 블루 머쉬맘, 비틀, 예티, 웨어울프, 주니어 발록, 타이머, 포장마차, 호문',source:'weapons',note:'공격속도 예외형으로 알려져 있어 무기 상세에서 공속을 같이 확인하세요.'},
{slot:'staff',level:75,name:'레이든 스태프',attack:59,magic:90,stats:'ATK 59 · MATK 90',drop:'다일, 다크 클라크, 블러드 하프, 오버로드B, 타우로스피어, 태륜, 프로토타입로드',source:'weapons'},
{slot:'staff',level:85,name:'케이그',attack:65,magic:100,stats:'ATK 65 · MATK 100',drop:'G.팬텀워치, 검은 켄타우로스, 요괴선사, 키메라',source:'weapons'},
{slot:'staff',level:95,name:'블루마린',attack:71,magic:110,stats:'ATK 71 · MATK 110',drop:'그리프, 다크코니언, 레비아탄, 마뇽, 붉은 켄타우로스, 스노우맨, 자쿰, 혼테일 등',source:'weapons'},
{slot:'staff',level:105,name:'레바테인',attack:77,magic:120,int:1,mp:70,stats:'INT +1 · MP +70 · ATK 77 · MATK 120',drop:'Chowayo DB: 몬스터 드롭 없음',source:'weapons',detail:'https://chowayo.com/items/1382058',note:'거래 제한 있음 · 전용 주문서만 사용 가능 · 공속 8 · 7회 업그레이드.'},
{slot:'staff',level:110,name:'드래곤 스태프',attack:80,magic:125,stats:'ATK 80 · MATK 125',drop:'획득처가 서로 다르게 기록됨: Toolog—혼테일·카오스 혼테일 / Chowayo—혼테일 40%',source:'weapons',detail:'https://chowayo.com/items/1382036',note:'DB 요구 INT 333 · LUK 113 · 공속 8 · 7회 업그레이드. 실제 드롭 표기는 인게임 확인.'},
{slot:'staff',level:120,name:'리버스 에아스 핸드',attack:86,magic:135,stats:'ATK 86 · MATK 135',drop:'핑크빈',source:'weapons',note:'Toolog 정옵 기준. 별도 성장형 표에서는 마력 130으로 집계된 자료도 있어 구매 시 강화/성장 단계를 확인하세요.'},
{slot:'staff',level:120,name:'타임리스 에아스 핸드',attack:90,magic:142,stats:'ATK 90 · MATK 142',drop:'핑크빈 · Chowayo DB 표기 1%',source:'weapons',detail:'https://chowayo.com/items/1382057',note:'DB 요구 INT 363 · LUK 123 · 공속 8 · 7회 업그레이드 · 거래 제한 없음. Toolog 표는 88/140으로 달라 인게임 옵션 우선.'},
/* SPECIAL / NON-DROP LISTINGS — do not confuse with common farm drops */
{slot:'special',level:103,name:'엘리멘탈 스태프 4종',magic:118,stats:'4가지 속성 계열 · MATK 118 · 공속 4 (참고 자료)',drop:'Planet DB에서 이름/드롭 개별 확인 필요',source:'weapons',note:'별도 무기 로드맵에서 103제 속성 스태프 4종으로 언급되지만, 이번 도감 자료만으로 정확한 개별 이름과 입수처를 확인하지 못해 구매 확정 목록에서 제외.'},
{slot:'special',level:105,name:'레볼루션 코라스',attack:96,magic:148,int:5,luk:5,stats:'INT +5 · LUK +5 · ATK 96 · MATK 148 · 명중 +10',drop:'Chowayo DB: 몬스터 드롭 없음',source:'weaponDb',detail:'https://chowayo.com/items/1382222',note:'특수 장비 · 공속 8 · 8회 업그레이드 · 거래 제한 없음. 매물/획득 경로 확인 후 비교.'},
{slot:'special',level:105,name:'레볼루션 완드',attack:90,magic:146,int:5,luk:5,stats:'INT +5 · LUK +5 · ATK 90 · MATK 146 · 명중 +50',drop:'Chowayo DB: 몬스터 드롭 없음',source:'weaponDb',detail:'https://chowayo.com/items/1372188',note:'특수 장비 · 공속 6 · 8회 업그레이드 · 거래 제한 없음. 매물/획득 경로 확인 후 비교.'},
{slot:'special',level:120,name:'레드 스태프',attack:91,magic:140,stats:'ATK 91 · MATK 140',drop:'Chowayo DB: 몬스터 드롭 없음',source:'weaponDb',detail:'https://chowayo.com/items/1382226',note:'요구 INT 228 · 공속 8 · 7회 업그레이드 · 거래 제한 없음. 기본 옵션만 보면 Timeless Aeas Hand보다 마력이 낮지만 요구 INT가 낮은 편.'},
/* MAGE ARMOR — 78+ level bands */
{slot:'hat',level:80,name:'그린 크로스햇',int:2,luk:3,stats:'INT +2 · LUK +3 · DEF 42 · MDEF 70',drop:'다크 예티, 라이칸스로프, 스퀴드',source:'armor'},
{slot:'hat',level:80,name:'블루 크로스햇',int:3,luk:2,stats:'INT +3 · LUK +2 · DEF 42 · MDEF 70',drop:'듀얼 파이렛, 암슈트A, 타우로마시스',source:'armor'},
{slot:'hat',level:80,name:'퍼플 크로스햇',int:4,luk:1,stats:'INT +4 · LUK +1 · DEF 42 · MDEF 70',drop:'D.로이, 루이넬, 웨어울프, 파이렛',source:'armor'},
{slot:'hat',level:80,name:'다크 크로스햇',int:5,stats:'INT +5 · DEF 42 · MDEF 70',drop:'루이넬, 마스터 데스테니, 붉은 켄타우로스, 암슈트D',source:'armor'},
{slot:'hat',level:90,name:'적견랑건',int:4,luk:2,stats:'INT +4 · LUK +2 · DEF 48 · MDEF 75',drop:'레드 드래곤터틀, 레드 와이번, 스퀴드',source:'armor'},
{slot:'hat',level:90,name:'청견랑건',int:3,luk:3,stats:'INT +3 · LUK +3 · DEF 48 · MDEF 75',drop:'파이어 독',source:'armor'},
{slot:'hat',level:90,name:'흑견랑건',int:5,mp:30,stats:'INT +5 · MP +30 · DEF 48 · MDEF 75',drop:'샤크, 엘리쟈, 좀비버섯, 추억의 신관',source:'armor'},
{slot:'hat',level:100,name:'그린 바르햇',int:3,luk:4,stats:'INT +3 · LUK +4 · DEF 52 · MDEF 80',drop:'뉴트주니어',source:'armor'},
{slot:'hat',level:100,name:'레드 바르햇',int:4,luk:4,stats:'INT +4 · LUK +4 · DEF 52 · MDEF 80',drop:'후회의 수호병',source:'armor'},
{slot:'hat',level:100,name:'다크 바르햇',int:5,mp:40,stats:'INT +5 · MP +40 · DEF 52 · MDEF 80',drop:'롤링 돌리온, 마몬, 망각의 수호대장, 바이킹베어, 밸리베어, 블러드 좀비 등',source:'armor'},
{slot:'hat',level:120,name:'리버스 코랄',int:6,luk:5,mp:25,stats:'INT +6 · LUK +5 · MP +25 · DEF 60 · MDEF 90',drop:'핑크빈',source:'armor',detail:'https://chowayo.com/items/equip?category=armor&req_job=2&req_level=120&sort=req_level'},
{slot:'hat',level:120,name:'타임리스 코랄',int:7,luk:5,mp:25,stats:'INT +7 · LUK +5 · MP +25 · DEF 60 · MDEF 90',drop:'핑크빈',source:'armor',detail:'https://chowayo.com/items/equip?category=armor&req_job=2&req_level=120&sort=req_level'},
{slot:'overall',level:78,name:'그린 크리시스',int:2,luk:6,mp:35,stats:'INT +2 · LUK +6 · MP +35 · DEF 68 · MDEF 34',drop:'바이킹, 웨어울프, 타나토스, 파워암슈트B',source:'armor'},
{slot:'overall',level:78,name:'블루 크리시스',int:6,luk:2,mp:35,stats:'INT +6 · LUK +2 · MP +35 · DEF 68 · MDEF 34',drop:'데스테니, 클라크, 타우로스피어',source:'armor'},
{slot:'overall',level:78,name:'그린 크리시아',int:2,luk:6,mp:35,stats:'INT +2 · LUK +6 · MP +35 · DEF 68 · MDEF 34',drop:'웨어울프, 타우로스피어, 팬텀워치',source:'armor'},
{slot:'overall',level:78,name:'퍼플 크리시아',int:6,luk:2,mp:35,stats:'INT +6 · LUK +2 · MP +35 · DEF 68 · MDEF 34',drop:'다크 클라크, 듀얼 파이렛, 블러드 하프, 암슈트A, 오버로드B, 타우로스피어, 프로토타입로드',source:'armor'},
{slot:'overall',level:78,name:'다크 크리시아',int:6,luk:2,mp:35,stats:'INT +6 · LUK +2 · MP +35 · DEF 68 · MDEF 34',drop:'기간틱 바이킹, 딥 버푼, 로비, 예티',source:'armor'},
{slot:'overall',level:88,name:'적견랑포',int:6,luk:3,mp:40,stats:'INT +6 · LUK +3 · MP +40 · DEF 76 · MDEF 38',drop:'레드 드래곤터틀, 팬텀워치',source:'armor'},
{slot:'overall',level:88,name:'녹견랑포',int:3,luk:6,mp:40,stats:'INT +3 · LUK +6 · MP +40 · DEF 76 · MDEF 38',drop:'라이칸스로프, 리스튼',source:'armor'},
{slot:'overall',level:98,name:'다크 바루나',int:7,luk:4,stats:'INT +7 · LUK +4 · DEF 84 · MDEF 42',drop:'도도',source:'armor'},
{slot:'overall',level:98,name:'레드 바루나',int:3,luk:7,stats:'INT +3 · LUK +7 · DEF 84 · MDEF 42',drop:'후회의 수호대장',source:'armor'},
{slot:'overall',level:118,name:'리버스 미스트 블루',int:8,luk:4,mp:50,stats:'INT +8 · LUK +4 · MP +50 · DEF 100 · MDEF 50',drop:'핑크빈',source:'armor'},
{slot:'overall',level:118,name:'타임리스 미스트 블루',int:9,luk:4,mp:50,stats:'INT +9 · LUK +4 · MP +50 · DEF 100 · MDEF 50',drop:'핑크빈',source:'armor'},
{slot:'glove',level:80,name:'그린 와이즈',int:2,luk:1,mp:10,stats:'INT +2 · LUK +1 · MP +10 · DEF 30 · MDEF 7',drop:'듀얼 파이렛, 암슈트A, 파이어독',source:'armor'},
{slot:'glove',level:80,name:'블루 와이즈',int:3,luk:2,mp:15,stats:'INT +3 · LUK +2 · MP +15 · DEF 31 · MDEF 8',drop:'G.팬텀워치, 듀얼 버크, 버푼, 암슈트S',source:'armor'},
{slot:'glove',level:80,name:'다크 와이즈',int:4,luk:2,mp:30,stats:'INT +4 · LUK +2 · MP +30 · DEF 32 · MDEF 9',drop:'게이트키퍼, 데스테니',source:'armor'},
{slot:'glove',level:90,name:'다크 파쵸네',int:5,luk:2,stats:'INT +5 · LUK +2 · DEF 36 · MDEF 11',drop:'기간틱 바이킹, 블루 드래곤터틀, 엘리쟈, 파이어 독',source:'armor'},
{slot:'glove',level:100,name:'그린 시아르',int:3,luk:3,stats:'INT +3 · LUK +3 · DEF 37 · MDEF 11',drop:'구름여우, 까마귀, 망령, 불너구리, 브레스튼, 스켈로스, 큰 구름여우',source:'armor'},
{slot:'glove',level:100,name:'블루 시아르',int:4,luk:3,stats:'INT +4 · LUK +3 · DEF 38 · MDEF 12',drop:'네스트골렘',source:'armor'},
{slot:'glove',level:120,name:'리버스 헤르모사',int:5,luk:5,mp:15,stats:'INT +5 · LUK +5 · MP +15 · DEF 50 · MDEF 17',drop:'핑크빈',source:'armor'},
{slot:'glove',level:120,name:'타임리스 헤르모사',int:6,luk:6,mp:15,stats:'INT +6 · LUK +6 · MP +15 · DEF 50 · MDEF 17',drop:'핑크빈',source:'armor'},
{slot:'shoe',level:80,name:'그린 크리시아슈즈',int:2,luk:3,stats:'INT +2 · LUK +3 · DEF 31 · MDEF 15',drop:'데스테니, 루이넬, 스켈레톤 지휘관, 오버로드A, 타나토스, 푸른 켄타우로스, 호문쿨루',source:'armor'},
{slot:'shoe',level:80,name:'퍼플 크리시아슈즈',int:3,luk:2,stats:'INT +3 · LUK +2 · DEF 31 · MDEF 15',drop:'다크 레쉬, 라이칸스로프, 타나토스',source:'armor'},
{slot:'shoe',level:80,name:'다크 크리시아슈즈',int:4,luk:1,stats:'INT +4 · LUK +1 · DEF 31 · MDEF 15',drop:'G.팬텀워치, 검은 켄타우로스, 게이트키퍼, 비단벌레 공주, 시간의 눈, 애프터로드',source:'armor'},
{slot:'shoe',level:90,name:'그린 넬리슈즈',int:3,luk:2,magic:1,stats:'MATK +1 · INT +3 · LUK +2 · DEF 35 · MDEF 17',drop:'기간틱 바이킹, 스퀴드, 파이렛, 후회의 사제',source:'armor'},
{slot:'shoe',level:120,name:'리버스 카바티나',int:4,luk:4,magic:1,stats:'MATK +1 · INT +4 · LUK +4 · DEF 47 · MDEF 23',drop:'핑크빈',source:'armor'},
{slot:'shoe',level:120,name:'타임리스 카바티나',int:5,luk:4,magic:1,stats:'MATK +1 · INT +5 · LUK +4 · DEF 47 · MDEF 23',drop:'핑크빈',source:'armor'},
/* MAGE SHIELDS */
{slot:'shield',level:33,name:'에스터 실드',int:1,stats:'INT +1 · DEF 15 · MDEF 20',drop:'플래툰 크로노스',source:'weapons'},
{slot:'shield',level:120,name:'리버스 프렐류드',int:3,stats:'INT +3 · DEF 60 · MDEF 110',drop:'핑크빈',source:'weapons'},
{slot:'shield',level:120,name:'타임리스 프렐류드',int:5,stats:'INT +5 · DEF 60 · MDEF 110',drop:'핑크빈',source:'weapons',detail:'https://chowayo.com/items/equip?category=armor&req_job=2&req_level=120&sort=req_level'},
/* SHARED ACCESSORIES — stat/useful slots for a Mage build */
{slot:'accessory',level:75,name:'렉스의 그린 이어링',int:3,luk:3,stats:'INT +3 · LUK +3 · MDEF 30',drop:'렉스',source:'accessories',note:'Màu xanh có INT/LUK; tránh nhầm Rex Red/Blue vì chỉ số khác.'},
{slot:'accessory',level:80,name:'골드 에메랄드 이어링',int:5,dex:2,stats:'INT +5 · DEX +2 · MDEF 58',drop:'천구',source:'accessories'},
{slot:'accessory',level:120,name:'타임리스 이어링',mp:30,stats:'MP +30 · MDEF 100 · Accuracy +3',drop:'핑크빈',source:'accessories'},
{slot:'accessory',level:75,name:'검은색 세라프의 망토',stats:'DEF 27 · MDEF 32',drop:'데스테니, 본피쉬, 블러드 하프, 천구, 프로토타입로드',source:'accessories'},
{slot:'accessory',level:85,name:'검은색 자일즈의 망토',stats:'DEF 33 · MDEF 38',drop:'망둥이',source:'accessories'},
{slot:'accessory',level:120,name:'타임리스 문라이트',stats:'DEF 55 · MDEF 60',drop:'핑크빈',source:'accessories'},
{slot:'accessory',level:120,name:'혼테일의 목걸이',int:7,luk:7,stats:'STR +7 · DEX +7 · INT +7 · LUK +7 · DEF 108',drop:'혼테일',source:'accessories',note:'공용 목걸이. INT +7 포함; 잠재/추옵과 거래 조건은 개별 매물 확인.'},
{slot:'accessory',level:120,name:'응축된 힘의 결정석',int:5,luk:5,stats:'STR +5 · DEX +5 · INT +5 · LUK +5 · ATK +1',drop:'Chowayo 120제 공용 장신구 검색 결과; 세부 획득처는 아이템 상세 확인',source:'armorDb',note:'공용 장신구. 상세 세부 옵션·획득처 확인 후 구매.'}
];
const MAGE_ICON_IDS = {
 '렉스의 그린 이어링':1032077,'골드 에메랄드 이어링':1032026,'타임리스 이어링':1032031,
 '혼테일의 목걸이':1122000,'응축된 힘의 결정석':1012478,
 '검은색 세라프의 망토':1102030,'검은색 자일즈의 망토':1102035,'타임리스 문라이트':1102172,
 '타임리스 프렐류드':1092057,

 '위저드 완드':1372001,'페어리 완드':1372000,'크리스탈 완드':1372012,'크로미':1372007,'이블테일러':1372014,'엔젤윙즈':1372015,
 '피닉스 완드':1372016,'마기코라스':1372009,'다이몬의 완드':1372010,'드래곤 완드':1372032,'리버스 엔릴 티어':1372045,'타임리스 엔릴 티어':1372044,
 '써클윈드 스태프':1382136,'페탈 스태프':1382137,'홀 스태프':1382138,'쏜즈':1382139,'이블윙즈':1382140,'레이든 스태프':1382141,'케이그':1382008,'블루마린':1382035,'드래곤 스태프':1382036,'리버스 에아스 핸드':1382059,'타임리스 에아스 핸드':1382057,'레바테인':1382058,

 '그린 크로스햇':1002271,'블루 크로스햇':1002272,'퍼플 크로스햇':1002273,'다크 크로스햇':1002274,
 '청견랑건':1002364,'흑견랑건':1002366,'레드 바르햇':1002400,'다크 바르햇':1002401,'리버스 코랄':1002791,'타임리스 코랄':1002777,
 '그린 크리시스':1050072,'블루 크리시스':1050073,'녹견랑포':1050092,'다크 바루나':1050105,'타임리스 미스트 블루':1052156,
 '그린 와이즈':1082121,'블루 와이즈':1082122,'다크 와이즈':1082123,'그린 시아르':1082151,'리버스 헤르모사':1082240,'타임리스 헤르모사':1082235,
 '그린 크리시아슈즈':1072177,'퍼플 크리시아슈즈':1072178,'다크 크리시아슈즈':1072179,'그린 넬리슈즈':1072207
};
const MAGE_SLOT_LABELS = {
 all:'Tất cả', wand:'Wand', staff:'Staff', hat:'Mũ', overall:'Áo liền thân',
 glove:'Găng tay', shoe:'Giày', shield:'Khiên', accessory:'Phụ kiện', special:'Biến thể đặc biệt'
};
const SOURCE_LABELS = {
 weapons:'Danh sách vũ khí Mage 30–120',
 armor:'Danh sách giáp Mage 30–120',
 accessories:'Phụ kiện dùng chung',
 weaponDb:'Chowayo · DB vũ khí Mage',
 armorDb:'Chowayo · DB giáp 120'
};
const $mage = id => document.getElementById(id);
let activeMageSlot = 'all';
function mageValue(item,key){return Number(item[key]||0)}
function mageSourceUrl(item){return item.detail||MAGE_GEAR_SOURCE[item.source]||MAGE_GEAR_SOURCE.weapons}
function mageIconUrl(item){
 const id=MAGE_ICON_IDS[item.name];
 return id ? 'https://maplestorydb.wiki/icons/item/'+id+'.png' : '';
}
function mageFallbackIcon(slot){
 return ({wand:'🪄',staff:'🔮',special:'✨',hat:'🎩',overall:'👘',glove:'🧤',shoe:'👢',shield:'🛡️',accessory:'💠'})[slot]||'🎒';
}
function mageMatches(item,q){
 if(!q)return true;
 return [item.name,item.slot,item.stats,item.drop,item.note].join(' ').toLowerCase().includes(q);
}
function renderMageGear(){
 const query=($mage('mageGearSearch')?.value||'').trim().toLowerCase();
 const range=$mage('mageGearRange')?.value||'78-120';
 const sort=$mage('mageGearSort')?.value||'level';
 let rows=MAGE_GEAR.filter(item=>{
  if(activeMageSlot!=='all'&&item.slot!==activeMageSlot)return false;
  if(!mageMatches(item,query))return false;
  if(range==='78-120'&&(item.level<78||item.level>120))return false;
  if(range==='all'&&(item.level<30||item.level>120))return false;
  if(range==='78-89'&&(item.level<78||item.level>89))return false;
  if(range==='90-105'&&(item.level<90||item.level>105))return false;
  if(range==='106-120'&&(item.level<106||item.level>120))return false;
  return true;
 });
 rows.sort((a,b)=>{
  if(sort==='int')return mageValue(b,'int')-mageValue(a,'int')||mageValue(b,'magic')-mageValue(a,'magic')||a.level-b.level;
  if(sort==='magic')return mageValue(b,'magic')-mageValue(a,'magic')||mageValue(b,'int')-mageValue(a,'int')||a.level-b.level;
  if(sort==='name')return a.name.localeCompare(b.name,'ko');
  return a.level-b.level||a.name.localeCompare(b.name,'ko');
 });
 const count=$mage('mageGearCount');
 if(count)count.textContent=rows.length+' món';
 const target=$mage('mageGearGrid');
 if(!target)return;
 target.innerHTML='';
 if(!rows.length){
  target.innerHTML='<div class="mage-empty">Không tìm thấy món phù hợp. Hãy thử đổi tab, cấp độ hoặc từ khóa.</div>';
  return;
 }
 rows.forEach(item=>{
  const card=document.createElement('article');card.className='mage-gear-card';
  const top=document.createElement('div');top.className='mage-gear-card-top';
  const lv=document.createElement('span');lv.className='mage-level';lv.textContent='Lv. '+item.level;
  const slot=document.createElement('span');slot.className='mage-slot-tag';slot.textContent=MAGE_SLOT_LABELS[item.slot]||item.slot;
  top.append(lv,slot);
  const main=document.createElement('div');main.className='mage-gear-main';
  const visual=document.createElement('div');visual.className='mage-gear-visual';
  const fallback=document.createElement('span');fallback.className='mage-icon-fallback';fallback.textContent=mageFallbackIcon(item.slot);
  visual.append(fallback);
  const iconUrl=mageIconUrl(item);
  if(iconUrl){
   const icon=document.createElement('img');icon.className='mage-item-icon';icon.src=iconUrl;icon.alt=item.name+' item icon';icon.loading='lazy';
   icon.onerror=()=>{icon.remove();visual.classList.add('mage-icon-missing');const label=visual.querySelector('.mage-icon-source');if(label)label.textContent='NO ICON'};
   icon.onload=()=>{fallback.remove();visual.classList.add('has-item-icon')};
   visual.append(icon);
   const iconSource=document.createElement('small');iconSource.className='mage-icon-source';iconSource.textContent='MAPLE DB';visual.append(iconSource);
  }else{
   visual.classList.add('mage-icon-missing');
   const missing=document.createElement('small');missing.className='mage-icon-source';missing.textContent='NO ICON';visual.append(missing);
  }
  const info=document.createElement('div');info.className='mage-gear-info';
  const name=document.createElement('h5');name.textContent=item.name;
  const stats=document.createElement('p');stats.className='mage-stats';stats.textContent=item.stats||'Chưa có chỉ số được xác minh';
  info.append(name,stats);main.append(visual,info);
  const drop=document.createElement('div');drop.className='mage-drop';
  const dropTitle=document.createElement('b');dropTitle.textContent='Nguồn / quái rơi';
  const dropText=document.createElement('span');dropText.textContent=item.drop||'Chưa xác minh nguồn lấy';
  drop.append(dropTitle,dropText);
  card.append(top,main,drop);
  if(item.note){
   const note=document.createElement('p');note.className='mage-gear-note';note.textContent=item.note;card.append(note);
  }
  const link=document.createElement('a');link.className='mage-db-link';link.href=mageSourceUrl(item);link.target='_blank';link.rel='noopener';link.textContent='Mở DB chi tiết ↗';
  card.append(link);
  target.append(card);
 });
}
function setMageGearTab(slot){
 activeMageSlot=slot;
 document.querySelectorAll('[data-mage-slot]').forEach(btn=>{
  const active=btn.dataset.mageSlot===slot;
  btn.classList.toggle('active',active);
  btn.setAttribute('aria-pressed',String(active));
 });
 renderMageGear();
}
document.querySelectorAll('[data-mage-slot]').forEach(btn=>{
 btn.addEventListener('click',()=>setMageGearTab(btn.dataset.mageSlot));
});
['mageGearSearch','mageGearRange','mageGearSort'].forEach(id=>{
 $mage(id)?.addEventListener(id==='mageGearSearch'?'input':'change',renderMageGear);
});
renderMageGear();
})();
