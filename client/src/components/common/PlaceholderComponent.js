import React from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';

const PlaceholderComponent = ({ name = 'Component' }) => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="200px"
      gap={2}
    >
      <CircularProgress size={40} />
      <Typography variant="h6" color="text.secondary">
        Loading {name}...
      </Typography>
      <Typography variant="body2" color="text.secondary">
        This component is being developed
      </Typography>
    </Box>
  );
};

export default PlaceholderComponent;