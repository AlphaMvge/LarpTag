import {
  Anchor,
  BookOpen,
  Camera,
  Clock,
  CloudRain,
  Coffee,
  Compass,
  Crown,
  Dices,
  Disc,
  Drama,
  Eye,
  Feather,
  Flame,
  Flower2,
  Gem,
  Ghost,
  Headphones,
  HeartCrack,
  KeyRound,
  Leaf,
  Moon,
  Music,
  Shield,
  Shirt,
  Skull,
  Sparkles,
  Star,
  Sword,
  Zap,
} from 'lucide-react';
import type { ComponentType } from 'react';

export interface IconOption {
  id: string;
  label: string;
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

export const ICON_LIBRARY: IconOption[] = [
  { id: 'moon', label: 'Moon', Icon: Moon },
  { id: 'dices', label: 'Dice', Icon: Dices },
  { id: 'leaf', label: 'Leaf', Icon: Leaf },
  { id: 'clock', label: 'Clock', Icon: Clock },
  { id: 'flower', label: 'Rose', Icon: Flower2 },
  { id: 'eye', label: 'Eye', Icon: Eye },
  { id: 'zap', label: 'Bolt', Icon: Zap },
  { id: 'drama', label: 'Mask', Icon: Drama },
  { id: 'ghost', label: 'Phantom', Icon: Ghost },
  { id: 'compass', label: 'Compass', Icon: Compass },
  { id: 'crown', label: 'Crown', Icon: Crown },
  { id: 'flame', label: 'Flame', Icon: Flame },
  { id: 'coffee', label: 'Coffee', Icon: Coffee },
  { id: 'rain', label: 'Rain', Icon: CloudRain },
  { id: 'headphones', label: 'Audio', Icon: Headphones },
  { id: 'music', label: 'Music', Icon: Music },
  { id: 'disc', label: 'Vinyl', Icon: Disc },
  { id: 'book', label: 'Journal', Icon: BookOpen },
  { id: 'shirt', label: 'Hoodie', Icon: Shirt },
  { id: 'key', label: 'Key', Icon: KeyRound },
  { id: 'sparkles', label: 'Spark', Icon: Sparkles },
  { id: 'star', label: 'Star', Icon: Star },
  { id: 'gem', label: 'Gem', Icon: Gem },
  { id: 'feather', label: 'Feather', Icon: Feather },
  { id: 'sword', label: 'Blade', Icon: Sword },
  { id: 'shield', label: 'Shield', Icon: Shield },
  { id: 'skull', label: 'Skull', Icon: Skull },
  { id: 'heart-crack', label: 'Fracture', Icon: HeartCrack },
  { id: 'camera', label: 'Lens', Icon: Camera },
  { id: 'anchor', label: 'Anchor', Icon: Anchor },
];

export function DossierIcon({
  iconId,
  className = 'w-4 h-4',
  strokeWidth = 1.9,
}: {
  iconId: string;
  className?: string;
  strokeWidth?: number;
}) {
  const found = ICON_LIBRARY.find((item) => item.id === iconId);
  const IconComp = found ? found.Icon : Sparkles;
  return <IconComp className={className} strokeWidth={strokeWidth} />;
}
