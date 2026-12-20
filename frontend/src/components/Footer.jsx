import { Box, Typography } from '@mui/material';

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        py: 2,
        textAlign: 'center',
        bgcolor: '#ffffff',
        borderTop: '1px solid #e0e0e0',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        © {new Date().getFullYear()} DevBoard. All rights reserved. Terms and conditions apply.
      </Typography>
    </Box>
  );
}