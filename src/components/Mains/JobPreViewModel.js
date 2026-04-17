import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Slide from '@mui/material/Slide';
import { makeStyles } from '@mui/styles';
import { useSelector } from 'react-redux';

import {
  CardContent,
  Typography,
  Card,
  Grid,
  Divider,
  ListItemIcon,
  TextField,
  InputLabel,
  Box,
  Menu,
  FormControl,
  Select,
  MenuItem,
  Tooltip,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
} from '@mui/material';

import Iconify from '../Iconify';

const useStyles = makeStyles({
  card_heading: {
    display: 'flex',
    justifyContent: 'center',
  },
  description: {
    fontSize: '32px',
    fontWeight: '37px',
  },
});

const Transition = React.forwardRef((props, ref) => {
  return <Slide direction="up" ref={ref} {...props} />;
});

const JobPreViewModel = (props) => {
  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);
  const [expanded, setExpanded] = React.useState(false);
  const [age, setAge] = useState('');

  const job = useSelector((state) => state.job.job);

  const selecttextfiled = (event) => {
    setAge(event.target.value);
  };

  const { open, handleClose } = props;
  const data = [
    { id: 1, title: ' Job title', description: job.title },
    { id: 2, title: 'Department', description: job.department },
    { id: 3, title: 'Team Members', description: job.member_names },
    { id: 4, title: 'Job Nature', description: job.nature },
    { id: 5, title: 'Major/ Speciality', description: job.speciality },
    { id: 6, title: 'Salary Minimum', description: job.salary_min },
    { id: 7, title: 'Salary Maximum', description: job.salary_max },
    { id: 8, title: 'State', description: job.state_name },
    { id: 9, title: ' Number of Vacancies', description: job.vacancies },
    { id: 10, title: 'Type', description: job.type },
    { id: 11, title: 'education', description: job.education_names },
    { id: 12, title: 'Work Ex. min. (Years)*', description: job.exp_min },
    { id: 13, title: 'Work Ex. max. (Years)*', description: job.exp_max },
    { id: 14, title: 'Currency', description: job.currency },
    { id: 15, title: 'Salary Type', description: job.salary_type },
    { id: 16, title: 'City', description: job.city },
    { id: 17, title: 'Job Owner', description: job.owner_name },
  ];

  const settings = ['Profile', 'Account', 'Dashboard', 'Logout'];

  //   const [open, setOpen] = React.useState(false);

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handleClickOpen = () => {
    // setOpen(true);
  };

  //   const handleClose = () => {
  //     // setOpen(false);
  //   };

  return (
    <>
      <Dialog fullScreen open={open} onClose={handleClose} TransitionComponent={Transition}>
        <AppBar sx={{ position: 'relative' }} style={{ backgroundColor: '#fff' }}>
          <Toolbar>
            <IconButton edge="start" color="secondary" onClick={handleClose} aria-label="close">
              <CloseIcon />
            </IconButton>
            <Grid container spacing={3}>
              <Grid item md={12} style={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="subtitle1" style={{ color: '#000' }} sx={{ mt: 2, mb: 2 }}>
                  Preview | {job.title}
                </Typography>
              </Grid>
            </Grid>
          </Toolbar>
        </AppBar>

        {/* <Grid container sx={{ mt: 5, pl: 2, pr: 2 }}>
          <Grid item md={3} />
          <Grid item md={3}>
            <Typography variant="subtitle1">
              Job title
              <Typography variant="body2">{job.title}</Typography>
            </Typography>

            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Department
            </Typography>
            <Typography variant="body2">{job.department}</Typography>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Team Members Involved
            </Typography>
            <Typography variant="body2">{job.member_names}</Typography>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Job Nature
            </Typography>
            <Typography variant="body2">{job.nature}</Typography>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Major/ Speciality
            </Typography>
            <Typography variant="body2">{job.speciality}</Typography>
            <Grid container>
              <Grid item md={4}>
                <Typography variant="subtitle1" sx={{ mt: 2 }}>
                  Salary Minimum
                </Typography>
                <Typography variant="body2">{job.salary_min}</Typography>
              </Grid>
              <Grid item md={6}>
                <Typography variant="subtitle1" sx={{ mt: 2 }}>
                  Salary Max
                </Typography>
                <Typography variant="body2">{job.salary_max}</Typography>
              </Grid>
            </Grid>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              State
            </Typography>
            <Typography variant="body2">{job.state_name}</Typography>
            <Grid item md={6}>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Description
            </Typography>
            <Typography variant="body2">{job.description}</Typography>
          </Grid>
          </Grid>
          <Grid item md={1} />
          <Grid item md={5}>
            <Typography variant="subtitle1">
              Number of Vacancies
              <Typography variant="body2">{job.vacancies}</Typography>
            </Typography>

            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Job Owner
            </Typography>
            <Typography variant="body2">{job.owner_name}</Typography>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Type
            </Typography>
            <Typography variant="body2">{job.type}</Typography>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Education
            </Typography>
            <Typography variant="body2">{job.education_names}</Typography>
            <Grid container>
              <Grid item md={4}>
                <Typography variant="subtitle1" sx={{ mt: 2 }}>
                  Work Ex. min. (Years)*
                </Typography>
                <Typography variant="body2">{job.exp_min}</Typography>
              </Grid>
              <Grid item md={6}>
                <Typography variant="subtitle1" sx={{ mt: 2 }}>
                  Work Ex. max.(Years)
                </Typography>
                <Typography variant="body2">{job.exp_max}</Typography>
              </Grid>
              <Grid item md={4}>
                <Typography variant="subtitle1" sx={{ mt: 2 }}>
                  Currency
                </Typography>
                <Typography variant="body2">{job.currency}</Typography>
              </Grid>
              <Grid item md={6}>
                <Typography variant="subtitle1" sx={{ mt: 2 }}>
                  Salary Type
                </Typography>
                <Typography variant="body2">{job.salary_type}</Typography>
              </Grid>
            </Grid>
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              City
            </Typography>
            <Typography variant="body2">{job.city}</Typography>
            
          </Grid>
          
        </Grid> */}
        <Grid container spacing={2}>
          {data.map((item) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
              <Typography variant="h6" gutterBottom>
                {item.title}
              </Typography>
              <Typography variant="body1">{item.description || 'N/A'}</Typography>
            </Grid>
          ))}
        </Grid>
      </Dialog>
    </>
  );
};

export default JobPreViewModel;
