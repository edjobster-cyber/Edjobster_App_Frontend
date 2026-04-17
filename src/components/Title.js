import React from 'react';
import Typography from '@mui/material/Typography';

const Title = ({ children }) => {
  return (
    <Typography
      variant="h4"
      component="h1"
      gutterBottom
      sx={{
        backgroundColor: '#f4f4f4', // Change this to your desired background color
        padding: '10px',
        borderRadius: '5px',
      }}
    >
      {children}
    </Typography>
  );
};

export default Title;