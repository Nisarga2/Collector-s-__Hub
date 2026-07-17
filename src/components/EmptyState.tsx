import { Button, Typography } from '@mui/material';

interface EmptyStateProps {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export default function EmptyState({ title, subtitle, actionLabel, onAction, icon }: EmptyStateProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '32px 20px', textAlign: 'center' }}>
      {icon ? <div>{icon}</div> : null}
      <Typography variant="h6">{title}</Typography>
      <Typography color="text.secondary">{subtitle}</Typography>
      {actionLabel && onAction ? (
        <Button variant="contained" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
