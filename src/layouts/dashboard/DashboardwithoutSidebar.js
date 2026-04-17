import { useState } from 'react';
import { Outlet } from 'react-router-dom';
// material
import { styled } from '@mui/material/styles';
//
import { red } from 'material-ui-colors';
import { Container } from '@mui/material';
import DashboardNavbar from './DashboardNavbar';
import DashboardSidebar from './DashboardSidebar';

// ----------------------------------------------------------------------

const APP_BAR_MOBILE = 64;
const APP_BAR_DESKTOP = 92;

const RootStyle = styled('div')({
  // display: 'flex',
  minHeight: '100%',
  overflow: 'hidden',
  border: '1px solid',
  borderColor: red[500]
});

// const MainStyle = styled('div')(({ theme }) => ({
//   flexGrow: 1,
//   overflow: 'auto',
//   minHeight: '100%',
//   paddingTop: APP_BAR_MOBILE + 24,
//   paddingBottom: theme.spacing(10),
//   [theme.breakpoints.up('lg')]: {
//     paddingTop: APP_BAR_DESKTOP + 50,
//     paddingLeft: theme.spacing(2),
//     paddingRight: theme.spacing(2),
//   },
// }));

// const MainStyle = styled('div')(({ theme }) => ({
//   flexGrow: 1,
//   overflow: 'auto',
//   minHeight: '100%',
//   paddingTop: APP_BAR_MOBILE + 24, // Adjust this value if needed
//   paddingBottom: theme.spacing(10),
//   marginTop: 15, // Add this line to ensure MainStyle is not hidden
//   [theme.breakpoints.up('lg')]: {
//     // paddingTop: APP_BAR_DESKTOP + 24, // Adjust this value if needed
//     paddingLeft: theme.spacing(2),
//     paddingRight: theme.spacing(2),
//     marginTop: 15, // Add this line to ensure MainStyle is not hidden
//   },
// }));

const MainStyle = styled('div')(({ theme }) => ({
  paddingTop: '0px'
}));

// ----------------------------------------------------------------------

export default function DashboardWithoutSidebar() {
  const [open, setOpen] = useState(false);
  const userData = JSON.parse(localStorage.getItem('globalUser'));
  const isTrial = userData?.account?.is_trial || false;
  const containerHeight = isTrial ? '110px' : '60px';

  return (
    <>
    <Container style={{ height: containerHeight }}>

      <DashboardNavbar onOpenSidebar={() => setOpen(true)} />
    </Container>
    {/* <RootStyle> */}
      {/* <MainStyle> */}
    <Container 
      sx={{ 
        paddingLeft: { xs: '0px'},
        paddingRight: { xs: '0px'}
      }}
    >
      <Outlet />
    </Container>
      {/* </MainStyle> */}
    {/* </RootStyle> */}
    </>
  );
}
