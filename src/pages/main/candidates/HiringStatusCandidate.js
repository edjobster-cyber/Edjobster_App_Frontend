import React, { useEffect } from 'react';
import { Box, Typography, Stack, CircularProgress, Container } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { useGetHiringStatusTimelineQuery } from '../../../redux/services/candidate/CandidateServices';
// import { useGetHiringStatusTimelineQuery } from '../../../redux/services/candidate/CandidateServices';

// const steps = [
//   { label: 'Screening', days: 12, status: 'completed' },
//   { label: 'Applied', days: 5, status: 'active' },
//   { label: 'Interview', days: null, status: 'pending' },
//   { label: 'Offered', days: null, status: 'pending' },
//   { label: 'Hired', days: null, status: 'pending' }
// ];

const Time = ({ candidateId, refreshKey }) => {
  const { data: HiringStatus, refetch: HiringStatusRefetch, isLoading: HiringStatusLoading } = useGetHiringStatusTimelineQuery(candidateId);

  // Refetch on mount
  useEffect(() => {
    HiringStatusRefetch();
  }, [HiringStatusRefetch]);

  // Refetch when parent indicates a refresh is needed (e.g., after status update)
  useEffect(() => {
    if (refreshKey !== undefined) {
      HiringStatusRefetch();
    }
  }, [refreshKey, HiringStatusRefetch]);

  // if (HiringStatusLoading){
  //   return (
  //     <Container sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
  //       <CircularProgress />
  //     </Container>
  //   );
  // }
  if (HiringStatus?.length>0){
  return (
    <Box
      sx={{
        display: 'flex',
        border: '1px solid #ccc',
        borderRadius: 2,
        overflow: 'hidden',
        overflowX: 'auto',
        // mt: 2
        width: { xs: "100%", md: "90%" },
        // height: "60px",
        // Custom scrollbar styling
        '&::-webkit-scrollbar': {
          height: '2px', // Set scrollbar height
        },
        // '&::-webkit-scrollbar-track': {
        //   background: '#f1f1f1',
        //   borderRadius: '4px',
        // },
        // '&::-webkit-scrollbar-thumb': {
        //   background: '#888',
        //   borderRadius: '4px',
        //   '&:hover': {
        //     background: '#555',
        //   },
        // },
      }}
    >
      {HiringStatus?.map((step, index) => {
        let icon;
        if (step.status === 'completed') {
          icon = <CheckCircleIcon sx={{ color: 'green', fontSize: 20 }} />;
        } else if (step.status === 'active') {
          icon = <RadioButtonCheckedIcon sx={{ color: '#1976d2', fontSize: 20 }} />;
        } else {
          icon = <RadioButtonUncheckedIcon sx={{ color: '#ccc', fontSize: 20 }} />;
        }

        return (
          <Box
            key={index}
            sx={{
              display: "flex",
              flex: 1,
              borderRight: index !== HiringStatus.length - 1 ? '1px solid #ccc' : 'none',
              px: 2,
              py: 1,
              textAlign: 'center',
              alignItems: "center"
              // backgroundColor: step.status === 'active' ? '#f0f8ff' : 'white'
            }}
          >
            <Stack direction="row" display="flex" justifyContent="center" alignItems="center" spacing={1} width="100%">
              {icon}
              <Typography fontWeight="300" textAlign="center">
                {step.label} {step.day !== null && (
                  <>
                    -  {step.day} Days
                  </>
                )}
              </Typography>
            </Stack>
          </Box>
        );
      })}
    </Box >
  );}
};

export default Time;
