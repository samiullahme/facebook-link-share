import React from 'react';
import { Container, Typography, Box, Card, CardContent, Chip } from '@mui/material';
import { Construction } from '@mui/icons-material';

const PlaceholderPage = ({ title, description }) => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Construction sx={{ fontSize: 64, color: 'warning.main', mb: 2 }} />
        <Typography variant="h4" component="h1" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {description || 'This page is currently under development.'}
        </Typography>
      </Box>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🚧 Development Status
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            This page is part of the Facebook Link Share Platform and will be implemented soon.
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip label="✅ Redux Store" color="success" size="small" />
            <Chip label="✅ API Services" color="success" size="small" />
            <Chip label="🚧 UI Components" color="warning" size="small" />
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default PlaceholderPage;