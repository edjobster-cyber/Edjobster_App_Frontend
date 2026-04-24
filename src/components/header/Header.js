import React, { useState, useRef, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useMediaQuery, Box, Typography, IconButton, Avatar, Button, Menu, MenuItem } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import PersonIcon from '@mui/icons-material/Person';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { Bolt } from '@mui/icons-material';
import AiCreditsPopover from "./AiCreditsPopover";
import { useCreditHistoryQuery, useGetCurrentSubscriptionQuery, usePlanFeatureCreditsQuery } from "../../redux/services/settings/BillingService";
import AccountPopover from "../../layouts/dashboard/AccountPopover";
import edjobster09 from "../../assets/images/edjobster09.png";
import DashboardSidebar from "../../layouts/dashboard/DashboardSidebar";
import { accountService } from "../../services/accountService";
import NotificationsPopover from "../../layouts/dashboard/NotificationsPopover";


const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
const safeParseGlobalUser = () => {
    try {
      const item = localStorage.getItem("globalUser");
      if (!item || item === "[object Object]") return null;
      return JSON.parse(item)?.account;
    } catch (e) {
      return null;
    }
  };

  const [userData, setUserData] = useState(safeParseGlobalUser());
  const isMobileOrTablet = useMediaQuery((theme) => theme.breakpoints.down('md'));
  // const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const isTrial = userData?.is_trial;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [remainingDays, setRemainingDays] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  // const [open, setOpen] = useState(null);
  // const userAnchorRef = useRef(null);
  const [accountAnchorEl, setAccountAnchorEl] = useState(null);
  const [plusMenuAnchor, setPlusMenuAnchor] = useState(null);

  const isAccountMenuOpen = Boolean(accountAnchorEl);
  const isPlusMenuOpen = Boolean(plusMenuAnchor);

  // AI Credits Popover
  const [aiCreditsAnchorEl, setAiCreditsAnchorEl] = useState(null);
  const isAiCreditsOpen = Boolean(aiCreditsAnchorEl);

  const { data: creditHistory } = useCreditHistoryQuery();
  const { data: subscriptionData } = useGetCurrentSubscriptionQuery();
  // const { data: planFeatures } = usePlanFeatureCreditsQuery(subscriptionData?.data?.plan?.id, {
  //   skip: !subscriptionData?.data?.plan?.id
  // });

  const handleAiCreditsClick = (event) => {
    setAiCreditsAnchorEl(event.currentTarget);
  };

  const handleAiCreditsClose = () => {
    setAiCreditsAnchorEl(null);
  };


  const handlePlusMenuClose = () => setPlusMenuAnchor(null);
  const handleAccountMenuOpen = (event) => {
    setAccountAnchorEl(event.currentTarget);
    setPlusMenuAnchor(null); // close + menu
  };

  const handleAccountMenuClose = () => {
    setAccountAnchorEl(null);
  };

  const handlePlusMenuOpen = (event) => {
    setPlusMenuAnchor(event.currentTarget);
    setAccountAnchorEl(null); // close account menu
  };

  // const handlePlusMenuClose = () => {
  //   setPlusMenuAnchor(null);
  // };


  // const handleAccountMenuOpen = () => {
  //   if (open) {
  //     setOpen(false)
  //     // No need to set ref to null as we're using useRef now
  //   }
  //   else {

  //     setOpen(true);
  //     handlePlusMenuClose(); // Close plus menu if open
  //   }
  // };
  useEffect(() => {
    setPlusMenuAnchor(null);
    setAccountAnchorEl(null);
  }, [location.pathname]);


  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  useEffect(() => {
    const refreshUser = () => {
      const updated = safeParseGlobalUser();
      setUserData(updated);
    };
    const storageHandler = (e) => {
      if (e.key === 'globalUser') refreshUser();
    };

    window.addEventListener('globalUser:updated', refreshUser);
    window.addEventListener('storage', storageHandler);

    refreshUser();

    return () => {
      window.removeEventListener('globalUser:updated', refreshUser);
      window.removeEventListener('storage', storageHandler);
    };
  }, []);

  useEffect(() => {
    const fetchTrialReminders = async () => {
      if (!isTrial) return;

      setIsLoading(true);
      setError(null);

      try {
        const response = await accountService.getTrialReminders();
        // If the API returns the data in the root object with remaining_days
        if (response && typeof response.remaining_days !== 'undefined') {
          setRemainingDays(response.remaining_days);
        } else if (response?.data?.remaining_days) {
          // Fallback in case the data is nested under a data property
          setRemainingDays(response.data.remaining_days);
        } else {
          console.log('Unexpected API response structure:', response);
          setError('Invalid trial data format');
        }
      } catch (err) {
        console.error('Error fetching trial reminder:', err);
        setError('Failed to load trial status');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTrialReminders();
  }, [isTrial]);
  const navigateAndCloseMenus = (path) => {
    handlePlusMenuClose();
    handleAccountMenuClose();
    navigate(path);
  };

  return (
    <>
      {isTrial && (
        <Box sx={{
          position: 'relative',
          width: '100%',
          overflow: 'hidden',
          boxShadow: 3,
          background: 'linear-gradient(90deg, #4f46e5 0%, #06b6d4 50%, #22c55e 100%)',
          backgroundSize: '200% 100%',
          animation: 'gradientShift 8s linear infinite',
          '@keyframes gradientShift': {
            '0%': { backgroundPosition: '100% 0' },
            '100%': { backgroundPosition: '0 0' }
          }
        }}>
          <Box sx={{ maxWidth: '1200px', mx: 'auto', px: 2, py: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.25rem', lineHeight: 1, whiteSpace: 'nowrap' }}>
                Unlock full hiring power & save 30% with an annual plan.
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccessTimeIcon sx={{ fontSize: 16, color: 'rgba(255,255,255,0.9)', flexShrink: 0 }} />
                <Typography sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.875rem', whiteSpace: 'nowrap' }}>

                  Trial ends in {remainingDays}  days

                </Typography>
              </Box>
              <Button
                onClick={() => navigate("/dashboard/bills")}
                sx={{
                  backgroundColor: '#FFC107',
                  '&:hover': { backgroundColor: '#FFB300', boxShadow: 4 },
                  color: '#1f2937',
                  fontWeight: 600,
                  borderRadius: 9999,
                  px: 3,
                  py: 1,
                  fontSize: '0.875rem',
                  boxShadow: 2,
                  transition: 'all 0.2s ease'
                }}
              >
                Upgrade Now
              </Button>
            </Box>
          </Box>
        </Box>
      )}
      <Box className="header" style={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent: 'center', alignItems: 'center', height: "65px" }}>
        <Box className="header-log-job-clip-path" width={{ xs: "150% !important", sm: "18% !important", md: "19% !important" }}>
          <Box className="header-logo-job" sx={{ width: { xs: "95% !important", md: "95% !important", lg: "97% !important" } }}>
            {/* <Box className="header-logo-job" sx={{ height: { xs: "65px !important", md: "66px !important", lg: "65px !important", xl: "67px !important" }, width: { xs: "200px !important", md: "165px !important" } }}> */}
            <NavLink to="/dashboard/app" className="header-logo" style={{ display: "flex", justifyContent: "center" }}>
              <img src={edjobster09} alt="logo" style={{ width: '60%' }} />
            </NavLink>
          </Box>
        </Box>
        <Box className="common-width" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '0 0px' }}>
          {isMobileOrTablet ? (
            <>
              <DashboardSidebar isOpenSidebar={drawerOpen} onCloseSidebar={handleDrawerToggle} />
            </>
          ) : (
            <Box className="header-menu-list" sx={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <NavLink to="/dashboard/app" className={({ isActive }) => isActive ? "header-job-active" : "header-menu"}>
                Dashboard
              </NavLink>
              <NavLink to="/dashboard/jobs" className={({ isActive }) => isActive ? "header-job-active" : "header-menu"}>
                Jobs
              </NavLink>
              <NavLink to="/dashboard/candidates" className={({ isActive }) => isActive ? "header-job-active" : "header-menu"}>
                Candidates
              </NavLink>
              <NavLink to="/dashboard/interviews" className={({ isActive }) => isActive ? "header-job-active" : "header-menu"}>
                Interviews
              </NavLink>
              <NavLink to="/dashboard/assessments" className={({ isActive }) => isActive ? "header-job-active" : "header-menu"}>
                Assessments
              </NavLink>
              <NavLink to="/dashboard/InstituteSettings/settings" className={({ isActive }) => isActive ? "header-job-active" : "header-menu"}>
                Settings
              </NavLink>
            </Box>
          )}
        </Box>
        <></>
        {!isMobileOrTablet && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: "nowrap", marginRight: "15px" }}>
            {/* AI Credits Button */}
            <Box>
              <Button
                onClick={handleAiCreditsClick}
                startIcon={<Bolt sx={{ color: '#fbbf24' }} />}
                sx={{
                  bgcolor: '#4f46e5',
                  color: 'white',
                  px: 2,
                  py: 0.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  minWidth: "152px",
                  fontWeight: 600,
                  '&:hover': { bgcolor: '#3f51b5' },
                  boxShadow: '0px 2px 4px rgba(79, 70, 229, 0.3)'
                }}
              >
                {creditHistory?.available_credit !== undefined ? Math.max(0, (creditHistory?.available_credit || 0)) : 0} AI Credits
              </Button>
              <AiCreditsPopover
                open={isAiCreditsOpen}
                anchorEl={aiCreditsAnchorEl}
                onClose={handleAiCreditsClose}
                creditHistory={creditHistory}
                subscriptionData={subscriptionData}
              // planFeatures={planFeatures}
              />
            </Box>

            {/* <SearchField /> */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: "16px" }}>
              <Box>
                <IconButton
                  onClick={(e) => setPlusMenuAnchor(e.currentTarget)}
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: "white",
                    color: "#000",
                    borderRadius: "50%",
                    border: "1px solid #ddd",
                    "&:hover": { backgroundColor: "#f0f0f0" }
                  }}
                >
                  +
                </IconButton>
                {/* <Menu
                  anchorEl={plusMenuAnchor}
                  open={Boolean(plusMenuAnchor)}
                  onClose={handlePlusMenuClose}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                  }}
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  PaperProps={{
                    style: {
                      marginTop: '8px',
                      minWidth: '200px',
                      boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
                      borderRadius: '8px',
                    },
                  }}
                >
                  <MenuItem onClick={() => navigateAndCloseMenus('/dashboard/jobs/create-job')}>
                    Create Job
                  </MenuItem>
                  <MenuItem onClick={() => navigateAndCloseMenus('/dashboard/candidates/newcreate')}>
                    Create Candidate
                  </MenuItem><MenuItem onClick={() => navigateAndCloseMenus('/dashboard/NewInterview')}>
                    Create Interview
                  </MenuItem><MenuItem onClick={() => navigateAndCloseMenus('/dashboard/assessments/create-assessment')}>
                    Create Assessment
                  </MenuItem>
                  {/* <MenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlusMenuClose();
                      navigate('/dashboard/candidates/newcreate');
                    }}
                    sx={{ py: 1.5, px: 2.5 }}
                  >
                    Add Candidate
                  </MenuItem>
                  <MenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlusMenuClose();
                      navigate('/dashboard/NewInterview');
                    }}
                    sx={{ py: 1.5, px: 2.5 }}
                  >
                    Create Interview
                  </MenuItem>
                  <MenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlusMenuClose();
                      navigate('/dashboard/assessments/create-assessment');
                    }}
                    sx={{ py: 1.5, px: 2.5 }}
                  >
                    Create Assessment
                  </MenuItem>
                </Menu> */}
                <Menu
                  anchorEl={plusMenuAnchor}
                  open={Boolean(plusMenuAnchor)}
                  onClose={() => setPlusMenuAnchor(null)}
                  keepMounted={false}
                  disableScrollLock
                >

                  <MenuItem onClick={() => navigate('/dashboard/jobs/create-job')}>
                    Create Job
                  </MenuItem>

                  <MenuItem onClick={() => navigate('/dashboard/candidates/newcreate')}>
                    Add Candidate
                  </MenuItem>

                  <MenuItem onClick={() => navigate('/dashboard/NewInterview')}>
                    Create Interview
                  </MenuItem>

                  <MenuItem onClick={() => navigate('/dashboard/assessments/create-assessment')}>
                    Create Assessment
                  </MenuItem>
                </Menu>

              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  cursor: "pointer",
                  padding: "4px 8px",
                  borderRadius: "8px",
                  "&:hover": { backgroundColor: "#f5f5f55c" },
                }}
                onClick={handleAccountMenuOpen}
              >

                <Avatar sx={{ width: 32, height: 32, bgcolor: "#4285f4" }}>
                  <PersonIcon sx={{ fontSize: 20 }} />
                </Avatar>

                <Typography sx={{ fontWeight: 500, textWrap: "nowrap", color: 'white' }}>
                  {`${userData?.first_name || ""} ${userData?.last_name || ""}`}
                </Typography>

                <IconButton size="small" sx={{ color: "white" }}>
                  <ArrowDropDownIcon />
                </IconButton>

                <AccountPopover
                  open={isAccountMenuOpen}
                  anchorEl={accountAnchorEl}
                  onClose={handleAccountMenuClose}
                />
              </Box>

              <NotificationsPopover />
              {/* Create Assessment
                  </MenuItem>
                </Menu> */}
              {/* <Typography className="header-role" sx={{ backgroundColor: 'transparent !important', color: "white !important", display: { md: "none", lg: "block" } }}>
              {userData?.role === 'A' ? 'Admin' : 'User'}
            </Typography> */}
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
};

export default Header;