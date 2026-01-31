import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { styled } from '@mui/material/styles';

const HeroGlow = styled(Box)(({ theme }) => ({
  position: 'absolute',
  width: '80%',
  height: '70%',
  background: `radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, rgba(56, 189, 248, 0) 70%)`,
  top: '15%',
  left: '10%',
  zIndex: 0,
  pointerEvents: 'none',
}));

const KontourCoinWebsite = () => {
  return (
    <Box sx={{ 
      fontFamily: 'Inter, sans-serif',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      color: '#f8fafc',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Navigation */}
      <Box sx={{
        bgcolor: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '1px solid',
        borderColor: 'rgba(30, 41, 59, 1)'
      }}>
        <Container maxWidth="xl" sx={{ px: 4, py: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="#38bdf8" strokeWidth="2" fill="none"/>
                <path d="M7 12L10 15L17 8" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>KONTOUR</Typography>
            </Box>
            
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 4 }}>
              <Button href="#about" sx={{ color: 'rgba(203, 213, 225, 1)', '&:hover': { color: 'white' } }}>About</Button>
              <Button href="#features" sx={{ color: 'rgba(203, 213, 225, 1)', '&:hover': { color: 'white' } }}>Features</Button>
              <Button href="#tokenomics" sx={{ color: 'rgba(203, 213, 225, 1)', '&:hover': { color: 'white' } }}>Tokenomics</Button>
              <Button href="#roadmap" sx={{ color: 'rgba(203, 213, 225, 1)', '&:hover': { color: 'white' } }}>Roadmap</Button>
            </Box>
            
            <Button 
              variant="contained" 
              sx={{
                background: 'linear-gradient(to right, #38bdf8, #818cf8)',
                color: 'white',
                px: 4,
                py: 1,
                borderRadius: '9999px',
                fontWeight: 'medium',
                '&:hover': {
                  boxShadow: '0 0 20px rgba(56, 189, 248, 0.2)'
                }
              }}
            >
              Buy Kontour
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Hero Section */}
      <Box sx={{ position: 'relative', flexGrow: 1, display: 'flex', alignItems: 'center', py: 10, overflow: 'hidden' }}>
        <HeroGlow />
        <Container maxWidth="xl" sx={{ px: 4, zIndex: 10 }}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'center' }}>
            <Box sx={{ width: { md: '50%' }, mb: { xs: 6, md: 0 } }}>
              <Typography variant="h2" sx={{ fontWeight: 'bold', mb: 3, fontSize: { xs: '2.5rem', md: '3.75rem' } }}>
                The Future of <Box component="span" sx={{ 
                  background: 'linear-gradient(90deg, #38bdf8, #818cf8)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>Digital Currency</Box>
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(203, 213, 225, 1)', mb: 4, fontSize: '1.125rem' }}>
                Kontour is revolutionizing the cryptocurrency space with advanced blockchain technology, enhanced security, and seamless transactions.
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                <Button 
                  variant="contained" 
                  sx={{
                    background: 'linear-gradient(to right, #38bdf8, #818cf8)',
                    color: 'white',
                    px: 6,
                    py: 1.5,
                    borderRadius: '9999px',
                    fontWeight: 'medium',
                    '&:hover': {
                      boxShadow: '0 0 20px rgba(56, 189, 248, 0.2)'
                    }
                  }}
                >
                  Get Started
                </Button>
                <Button 
                  variant="outlined" 
                  sx={{
                    borderColor: 'rgba(30, 41, 59, 1)',
                    backgroundColor: 'rgba(30, 41, 59, 0.5)',
                    color: 'white',
                    px: 6,
                    py: 1.5,
                    borderRadius: '9999px',
                    fontWeight: 'medium',
                    '&:hover': {
                      backgroundColor: 'rgba(30, 41, 59, 0.8)'
                    }
                  }}
                >
                  Learn More
                </Button>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default KontourCoinWebsite;