import React from 'react';
import { Box, Container, Typography, Link, Grid } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'background.paper',
        borderTop: 1,
        borderColor: 'divider',
        py: 3,
        mt: 'auto'
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              Facebook Link Share
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Share and manage your Facebook links efficiently with our powerful platform.
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              Features
            </Typography>
            <Link component={RouterLink} to="/links" variant="body2" color="text.secondary" display="block">
              Link Management
            </Link>
            <Link component={RouterLink} to="/analytics" variant="body2" color="text.secondary" display="block">
              Analytics
            </Link>
            <Link component={RouterLink} to="/reports" variant="body2" color="text.secondary" display="block">
              Reports
            </Link>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              Support
            </Typography>
            <Link component={RouterLink} to="/help" variant="body2" color="text.secondary" display="block">
              Help Center
            </Link>
            <Link component={RouterLink} to="/contact" variant="body2" color="text.secondary" display="block">
              Contact Us
            </Link>
            <Link component={RouterLink} to="/about" variant="body2" color="text.secondary" display="block">
              About
            </Link>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              Legal
            </Typography>
            <Link component={RouterLink} to="/privacy" variant="body2" color="text.secondary" display="block">
              Privacy Policy
            </Link>
            <Link component={RouterLink} to="/terms" variant="body2" color="text.secondary" display="block">
              Terms of Service
            </Link>
          </Grid>
        </Grid>
        
        <Box sx={{ mt: 3, pt: 3, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="body2" color="text.secondary" align="center">
            © {new Date().getFullYear()} Facebook Link Share Platform. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;