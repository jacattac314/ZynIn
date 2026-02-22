import { ZenType } from '../types';

export const ZEN_TYPES: ZenType[] = [
  {
    id: 'happy',
    label: 'Happy Zen',
    emoji: '😊',
    color: '#FFD700',
  },
  {
    id: 'chill',
    label: 'Chill Zen',
    emoji: '😌',
    color: '#87CEEB',
  },
  {
    id: 'party',
    label: 'Party Zen',
    emoji: '🎉',
    color: '#FF69B4',
  },
  {
    id: 'focused',
    label: 'Focus Zen',
    emoji: '🎯',
    color: '#9370DB',
  },
  {
    id: 'social',
    label: 'Social Zen',
    emoji: '🤝',
    color: '#32CD32',
  },
  {
    id: 'foodie',
    label: 'Foodie Zen',
    emoji: '🍕',
    color: '#FF6347',
  },
  {
    id: 'active',
    label: 'Active Zen',
    emoji: '🏃',
    color: '#00CED1',
  },
  {
    id: 'tired',
    label: 'Tired Zen',
    emoji: '😴',
    color: '#778899',
  },
  {
    id: 'creative',
    label: 'Creative Zen',
    emoji: '🎨',
    color: '#FF8C00',
  },
  {
    id: 'love',
    label: 'Love Zen',
    emoji: '❤️',
    color: '#DC143C',
  },
];

export const ZEN_TYPES_MAP: Record<string, ZenType> = ZEN_TYPES.reduce(
  (acc, zen) => ({ ...acc, [zen.id]: zen }),
  {}
);

export const DEFAULT_ZEN_TYPE = ZEN_TYPES[0];
