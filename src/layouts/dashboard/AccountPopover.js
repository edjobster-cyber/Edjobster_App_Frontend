import { useRef, useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
// @mui
import { alpha } from '@mui/material/styles';

import { Box, Divider, Typography, Stack, MenuItem, Avatar, IconButton } from '@mui/material';
// components
import MenuPopover from '../../components/MenuPopover';
// mocks_
import account from '../../_mock/account';

// ----------------------------------------------------------------------

const MENU_OPTIONS = [
  {
    label: 'Home',
    icon: 'eva:home-fill',
    linkTo: '/dashboard/app',
  },
  {
    label: 'Settings',
    icon: 'eva:person-fill',
    linkTo: '/dashboard/InstituteSettings/settings',
  },
  {
    label: 'Billing',
    icon: 'eva:settings-2-fill',
    linkTo: '/dashboard/bills',
  },
  {
    label: 'AI Docs HR',
    icon: 'eva:settings-2-fill',
    linkTo: 'https://ai.edjobster.com/',
  },
];

// ----------------------------------------------------------------------

export default function AccountPopover({ open, onClose, anchorEl }) {
  const navigate = useNavigate()
  const getStoredUserAccount = () => {
    try {
      const raw = localStorage.getItem('globalUser')
      if (!raw) return null
      const parsed = JSON.parse(raw)
      return parsed && parsed.account ? parsed.account : null
    } catch (err) {
      return null
    }
  }

  const userData = getStoredUserAccount()
  const anchorRef = useRef(null);
  
  const handleClose = () => {
    onClose();
  };

  const removeAllCookies = () => {
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    });
  };

  const handleLogOut = () => {

    localStorage.clear()
    sessionStorage.clear()
    removeAllCookies()

    navigate('/login')
  }

  return (
    <>
      <MenuPopover
        open={Boolean(open)}
        anchorEl={anchorEl}
        onClose={handleClose}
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
        sx={{
          '& .MuiMenuItem-root': {
            typography: 'body2',
            borderRadius: 1,
            py: 1.5,
            px: 2.5,
            '&:hover': {
              backgroundColor: 'action.hover',
            },
          },
        }}
      >
        <Box sx={{ my: 1.5, px: 2.5 }}>
          <Typography variant="subtitle2" noWrap>
            {userData ? `${userData.first_name || 'User'} ${userData.last_name || ''}`.trim() : 'User'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }} noWrap>
            {userData?.email || ''}
          </Typography>
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        <Stack sx={{ p: 1 }}>
        {MENU_OPTIONS.map((option) => (
          <MenuItem 
            key={option.label} 
            to={option.linkTo} 
            component={RouterLink} 
            onClick={handleClose}
          >
            {option.label}
          </MenuItem>
        ))}
        </Stack>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={handleLogOut}>
          Logout
        </MenuItem>
      </MenuPopover>
    </>
  );
}
