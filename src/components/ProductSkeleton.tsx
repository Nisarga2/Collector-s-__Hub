import { Box, Skeleton, Stack } from '@mui/material';

export default function ProductSkeleton() {
  return (
    <Box sx={{ p: 1.5, borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)', bgcolor: 'background.paper' }}>
      <Skeleton variant="rectangular" height={140} sx={{ borderRadius: 2, mb: 1.5 }} />
      <Skeleton height={24} width="70%" />
      <Skeleton height={18} width="50%" />
      <Skeleton height={18} width="40%" />
      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
        <Skeleton height={32} width={80} />
        <Skeleton height={32} width={80} />
      </Stack>
    </Box>
  );
}
