
import { TarotCardData } from '../types';

// 使用 jsDelivr 镜像以优化国内访问速度
const BASE_IMG_URL = 'https://cdn.jsdelivr.net/gh/metabismuth/tarot-json@master/cards';

const majorArcana = [
  "愚者", "魔术师", "女祭司", "女皇", "皇帝", "教皇", "恋人", "战车", "力量", "隐士",
  "命运之轮", "正义", "倒吊人", "死神", "节制", "恶魔", "高塔", "星星", "月亮", "太阳",
  "审判", "世界"
].map((name, i) => ({
  id: `m${i.toString().padStart(2, '0')}`,
  name,
  value: i.toString(),
  image: `${BASE_IMG_URL}/m${i.toString().padStart(2, '0')}.jpg`
}));

const suits = [
  { key: 'w', name: '权杖' },
  { key: 'c', name: '圣杯' },
  { key: 's', name: '宝剑' },
  { key: 'p', name: '星币' }
];

const minorValues = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14"];
const minorNames = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "随从", "骑士", "圣母", "国王"];

const minorArcana: TarotCardData[] = suits.flatMap(suit => 
  minorValues.map((val, i) => ({
    id: `${suit.key}${val}`,
    name: `${suit.name}${minorNames[i]}`,
    suit: suit.name,
    value: minorNames[i],
    image: `${BASE_IMG_URL}/${suit.key}${val}.jpg`
  }))
);

export const ALL_TAROT_CARDS: TarotCardData[] = [...majorArcana, ...minorArcana];
