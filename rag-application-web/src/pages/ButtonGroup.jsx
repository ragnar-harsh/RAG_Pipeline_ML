import React from 'react';
import { Logout, Cancel, Refresh, Search } from '@mui/icons-material';
import { NeonButton } from './../components/common/NeonButton';

export function NeonButtonGroup() {
  return (
    <div style={{ display: 'flex', gap: '16px', padding: '32px' }}>
      <NeonButton variant="contained" intent="primary">
        Submit
      </NeonButton>

      <NeonButton variant="contained" intent="logout" startIcon={<Logout />}>
        Logout
      </NeonButton>

      <NeonButton variant="outlined" intent="cancel" startIcon={<Cancel />}>
        Cancel
      </NeonButton>

      <NeonButton variant="contained" intent="refresh" startIcon={<Refresh />}>
        Refresh
      </NeonButton>

      <NeonButton variant="outlined" intent="search" startIcon={<Search />}>
        Search
      </NeonButton>
    </div>
  );
}