import React from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Chip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Link as LinkIcon,
  Analytics,
  Share,
  TrendingUp,
  People
} from '@mui/icons-material';

const Dashboard = () => {
  const stats = [
    {
      title: 'Total Links',
      value: '0',
      icon: <LinkIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      color: 'primary'
    },
    {
      title: 'Total Shares',
      value: '0',
      icon: <Share sx={{ fontSize: 40, color: 'success.main' }} />,
      color: 'success'
    },
    {
      title: 'Analytics Views',
      value: '0',
      icon: <Analytics sx={{ fontSize: 40, color: 'info.main' }} />,
      color: 'info'
    },
    {
      title: 'Engagement Rate',
      value: '0%',
      icon: <TrendingUp sx={{ fontSize: 40, color: 'warning.main' }} />,
      color: 'warning'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome to your Facebook Link Share dashboard. Here's an overview of your activity.
        </Typography>
      </Box>

      {/* Development Status */}
      <Card sx={{ mb: 4, bgcolor: 'info.50', borderLeft: 4, borderColor: 'info.main' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🚧 Development Progress
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            This dashboard is currently under development. Here's what we've completed:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip label="✅ Redux Store Setup" color="success" size="small" />
            <Chip label="✅ API Services" color="success" size="small" />
            <Chip label="✅ Authentication Slice" color="success" size="small" />
            <Chip label="✅ Links Management Slice" color="success" size="small" />
            <Chip label="✅ Analytics Slice" color="success" size="small" />
            <Chip label="✅ Users Management Slice" color="success" size="small" />
            <Chip label="🚧 UI Components" color="warning" size="small" />
            <Chip label="🚧 Page Components" color="warning" size="small" />
          </Box>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {stat.icon}
                  <Box sx={{ ml: 2 }}>
                    <Typography variant="h4" component="div">
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Quick Actions
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Quick action buttons will be available here once the components are fully implemented.
          </Typography>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Dashboard;