import {
  Anchor,
  BookOpen,
  Camera,
  Car,
  Clapperboard,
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
  Film,
  Flame,
  Flower2,
  Gamepad2,
  Gauge,
  Gem,
  Ghost,
  Headphones,
  HeartCrack,
  KeyRound,
  Leaf,
  MapPin,
  Mic2,
  Moon,
  Music,
  Paintbrush,
  Radio,
  Shield,
  Shirt,
  Skull,
  Sparkles,
  SprayCan,
  Star,
  Sword,
  Ticket,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import type { ComponentType } from 'react';

export interface IconOption {
  id: string;
  label: string;
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

export const ICON_LIBRARY: IconOption[] = [
  { id: 'spray-can', label: 'Spray Can', Icon: SprayCan },
  { id: 'paintbrush', label: 'Brush / Paint', Icon: Paintbrush },
  { id: 'film', label: 'Film / Edit', Icon: Film },
  { id: 'clapperboard', label: 'Cutroom', Icon: Clapperboard },
  { id: 'gamepad', label: 'Controller', Icon: Gamepad2 },
  { id: 'car', label: 'Drift / Ride', Icon: Car },
  { id: 'gauge', label: 'Boost / RPM', Icon: Gauge },
  { id: 'wind', label: 'Smoke / Flow', Icon: Wind },
  { id: 'mic', label: 'Stage Mic', Icon: Mic2 },
  { id: 'ticket', label: 'Wristband', Icon: Ticket },
  { id: 'radio', label: 'FM / Set', Icon: Radio },
  { id: 'wrench', label: 'Wrench', Icon: Wrench },
  { id: 'map-pin', label: 'Spot / Pin', Icon: MapPin },
  { id: 'camera', label: '35mm Lens', Icon: Camera },
  { id: 'headphones', label: 'Headphones', Icon: Headphones },
  { id: 'music', label: 'Track', Icon: Music },
  { id: 'disc', label: 'Vinyl', Icon: Disc },
  { id: 'flame', label: 'Lighter / Fire', Icon: Flame },
  { id: 'coffee', label: 'Cold Brew', Icon: Coffee },
  { id: 'leaf', label: 'Herb / Green', Icon: Leaf },
  { id: 'moon', label: 'Late Night', Icon: Moon },
  { id: 'clock', label: 'Timecode', Icon: Clock },
  { id: 'sparkles', label: 'LED / Glow', Icon: Sparkles },
  { id: 'zap', label: 'Voltage', Icon: Zap },
  { id: 'eye', label: 'Vision', Icon: Eye },
  { id: 'crown', label: 'Crown', Icon: Crown },
  { id: 'key', label: 'Keys', Icon: KeyRound },
  { id: 'shirt', label: 'Hoodie / Fit', Icon: Shirt },
  { id: 'book', label: 'Blackbook', Icon: BookOpen },
  { id: 'rain', label: 'Rain', Icon: CloudRain },
  { id: 'dices', label: 'Dice', Icon: Dices },
  { id: 'drama', label: 'Persona', Icon: Drama },
  { id: 'ghost', label: 'Ghost', Icon: Ghost },
  { id: 'compass', label: 'Compass', Icon: Compass },
  { id: 'flower', label: 'Rose', Icon: Flower2 },
  { id: 'star', label: 'Star', Icon: Star },
  { id: 'gem', label: 'Gem', Icon: Gem },
  { id: 'feather', label: 'Feather', Icon: Feather },
  { id: 'sword', label: 'Blade', Icon: Sword },
  { id: 'shield', label: 'Shield', Icon: Shield },
  { id: 'skull', label: 'Skull', Icon: Skull },
  { id: 'heart-crack', label: 'Heartbreak', Icon: HeartCrack },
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
