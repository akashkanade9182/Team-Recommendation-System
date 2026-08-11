import { Chip, Stack } from '@mui/material';
import { Skill } from '@/types/teamforge';

export const SkillTagList = ({ items, compact = false }: { items: Skill[]; compact?: boolean }) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <Stack direction="row" flexWrap="wrap" gap={1}>
      {items.map((item) => (
        <Chip
          key={item.id}
          label={item.name}
          size={compact ? 'small' : 'medium'}
          sx={{
            borderRadius: 999,
            backgroundColor: 'rgba(141, 220, 255, 0.12)',
            border: '1px solid rgba(141, 220, 255, 0.24)'
          }}
        />
      ))}
    </Stack>
  );
};

