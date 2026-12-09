export type ItemCategory = 'equipment' | 'consumable' | 'quest' | 'other';
export type ItemRecord = {
  id?: string; _localId?: string; name: string; meaning?: string; category: ItemCategory;
  icon?: string; image?: string; source?: string;
};

export const baseItems: readonly ItemRecord[] = [
  { id: '2000004', name: '엘릭서', meaning: 'MANA 10K · Elixir · hồi khoảng 50% HP và MP', category: 'consumable', icon: 'https://maplestory.io/api/KMS/384/item/2000004/icon?resize=2', source: 'https://maplezip.com/items/item-2000004' },
  { id: '2000005', name: '파워 엘릭서', meaning: 'MANA 15K · Power Elixir · hồi đầy HP và MP', category: 'consumable', icon: 'https://maplestory.io/api/KMS/384/item/2000005/icon?resize=2', source: 'https://maplezip.com/items/item-2000005' },
  { id: '5450000', name: '보따리상인 묘묘', meaning: 'SHOP BLT · Meso Merchant MyoMyo · cửa hàng di động', category: 'other', icon: 'https://maplestory.io/api/KMS/384/item/5450000/icon?resize=2', source: 'https://mapleplanet.gg/items/5450000-%EB%B3%B4%EB%94%B0%EB%A6%AC%EC%83%81%EC%9D%B8-%EB%AC%98%EB%AC%98' },
  { id: '2030000', name: '마을 귀환 주문서', meaning: 'Phù về thành · Return Scroll · về thị trấn gần nhất', category: 'consumable', icon: 'https://maplestory.io/api/KMS/384/item/2030000/icon?resize=2', source: 'https://maplezip.com/items/item-2030000' },
  { id: '5041000', name: '고성능 순간이동의 돌', meaning: 'TELEPORT · Hyper Teleport Rock · dịch chuyển đến map đã đăng ký / người chơi cùng channel', category: 'other', icon: 'https://maplestory.io/api/KMS/384/item/5041000/icon?resize=2', source: 'https://mapleplanet.gg/items/5041000-%EA%B3%A0%EC%84%B1%EB%8A%A5-%EC%88%9C%EA%B0%84%EC%9D%B4%EB%8F%99%EC%9D%98-%EB%8F%8C' },
  { name: '잿빛성벽 티켓', meaning: 'Ashen Wall Ticket · vé vào Rating Field', category: 'consumable', source: 'https://maplezip.com/items' },
];