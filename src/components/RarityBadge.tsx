import { Chip } from '@mui/material';
import { Rarity } from '../types';

const rarityColors: Record<Rarity, 'default' | 'primary' | 'secondary' | 'success' | 'warning'> = {
  Common: 'default',
  Rare: 'primary',
  Epic: 'secondary',
  Legendary: 'warning',
};

export default function RarityBadge({ rarity }: { rarity: Rarity }) {
  return <Chip label={rarity} color={rarityColors[rarity]} size="small" variant="outlined" />;
}
