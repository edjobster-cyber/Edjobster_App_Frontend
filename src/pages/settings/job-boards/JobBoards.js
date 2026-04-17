import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Switch,
} from "@mui/material";
import { InfoOutlined } from "@mui/icons-material";
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';

import naukri from '../../../assets/images/job-boards/naukri.png';
import indeedlogo from '../../../assets/images/job-boards/indeed.png';
import LinkedinCompanyDialog from "./Job Board/LinkedinCompanyDialog";
import { useGetLinkedInCompanyQuery } from "../../../redux/services/settings/linkedinCompanyService";
import { useGetJobBoardListQuery, useGetJobBoardQuery, useJobBoardMutation } from "../../../redux/services/jobs/JobBoardServices";


const JobBoards = ({ onSelectionChange = () => { }, selectedPlatforms = [], isCreateJob = NaN }) => {
  const { data: linkedInResponse, refetch: getLinkedInRefetch } = useGetLinkedInCompanyQuery();
  const { data: jobBoardListResponse, refetch: getJobBoardListRefetch } = useGetJobBoardListQuery();
  const { data: jobBoardResponse, refetch: getJobBoardRefetch } = useGetJobBoardQuery();
  const [jobBoard] = useJobBoardMutation()

  const linkedInCompany = linkedInResponse?.[0] || null;
  const [selected, setSelected] = useState(selectedPlatforms);
  const [openLinkedin, setOpenLinkedin] = useState(false);
  const [boardItems, setBoardItems] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch data on component mount
  useEffect(() => {
    getLinkedInRefetch();
    getJobBoardListRefetch();
    getJobBoardRefetch();
  }, [getLinkedInRefetch, getJobBoardListRefetch, getJobBoardRefetch]);

  useEffect(() => {
    // Handle selected items
    if (jobBoardResponse?.job_board_lists && jobBoardListResponse?.length && !isCreateJob) {
      const selectedIds = jobBoardResponse.job_board_lists;
      const selectedItems = jobBoardListResponse
        .filter(item => selectedIds.includes(item.id))
        .map(item => item.value);
      setSelected(selectedItems);
    } else {
      setSelected([]);
    }

    // Handle board items
    if (isCreateJob && jobBoardListResponse?.length && jobBoardResponse?.job_board_lists) {
      setBoardItems(
        jobBoardListResponse.filter(item =>
          jobBoardResponse.job_board_lists.includes(item.id)
        )
      );
    } else {
      setBoardItems(jobBoardListResponse || []);
    }
  }, [jobBoardResponse, jobBoardListResponse, isCreateJob]);

  // Handle initial selection when LinkedIn data is loaded
  useEffect(() => {
    if (linkedInResponse?.[0] && !selected.includes('linkedin')) {
      setSelected(prevSelected => [...prevSelected, 'linkedin']);
    }
  }, [linkedInResponse, selected]);


  const handleOpen = () => {
    // if (!linkedInCompany) {
    setOpenLinkedin(true);
    // }
  };

  const handleClose = () => {
    setOpenLinkedin(false);
    getLinkedInRefetch(); // Refresh the LinkedIn company data when closing the dialog
  };

  const comingSoonItems = [
    // { id: 1, title: "LinkedIn", logo: linkedin },
    { id: 2, title: "naukri.com", logo: naukri },
    { id: 3, title: "indeed", logo: indeedlogo },
  ];

  const handleLinkedInSuccess = () => {
    const newSelected = [...selected, 'linkedin'];
    setSelected(newSelected);
    onSelectionChange(newSelected);
    getLinkedInRefetch(); // Refresh the LinkedIn company data
  };

  const handleToggle = async (value, item) => {
    // If toggling off, just update the state
    if (!isCreateJob) {
      jobBoard({ job_board_lists: [item.id], action: selected.includes(value) ? 'remove' : 'add' })
    }
    if (selected.includes(value)) {
      const newSelected = selected.filter(item => item !== value);
      setSelected(newSelected);
      onSelectionChange(newSelected);
      return;
    }

    // Special handling for LinkedIn
    if (value === 'linkedin') {
      handleOpen();
      if (linkedInCompany) {
        // If already connected, just toggle the switch
        setSelected([...selected, value]);
        onSelectionChange([...selected, value]);
      }
    } else {
      // For other platforms, just toggle normally
      setSelected([...selected, value]);
      onSelectionChange([...selected, value]);
    }
  };
  const globalUser = JSON.parse(localStorage.getItem("globalUser"));
  const isTrial = globalUser?.account?.is_trial;
  return (
    <Box sx={{ width: "100%",paddingTop: `${isTrial ? "30px" : "0px"}` }}>

      {/* HEADER */}
      <Typography
        variant="h5"
        sx={{ fontWeight: 700, mb: 3, display: location.pathname === '/dashboard/job-boards' ? 'flex' : 'none', alignItems: "center", cursor: "pointer" }}
        onClick={() => navigate(-1)}
      >
        <ArrowBackIosIcon
          sx={{
            width: "22px",
            margin: "0px",
            cursor: "pointer"
          }}
        />
        Job-Boards
      </Typography>

      {/* NOTICE */}
      <Card
        sx={{
          mb: 4,
          borderRadius: 1,
          background: "#EEF4FF",
          p: 2,
          fontSize: 14,
          color: "#4B5B76",
          display: "flex",
          gap: 1
        }}
      >
        <InfoOutlined />
        It can take up to 48 hours for the job to appear on the job board
        subjected to the job board's T&C
      </Card>

      {/* ENABLED JOB BOARDS */}
      {boardItems?.map((item) => (
        <Card
          key={item.id}
          sx={{
            mb: 2,
            borderRadius: 3,
            p: 2,
          }}
        >
          <CardContent
            sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}
          >
            <Switch
              checked={selected.includes(item.value)}
              onChange={() => handleToggle(item.value, item)}
              sx={{
                '& .MuiSwitch-track': {
                  backgroundColor: '#bdbdbd', // gray track when OFF
                  opacity: 1,
                },
                '& .Mui-checked + .MuiSwitch-track': {
                  backgroundColor: '#1976d2', // blue when ON
                },
                '& .MuiSwitch-thumb': {
                  backgroundColor: '#9e9e9e', // gray thumb when OFF
                },
                '& .Mui-checked .MuiSwitch-thumb': {
                  backgroundColor: '#2065D1', // white thumb when ON
                },
              }}
            />



            <Box display="flex">
              <img src={`${process.env.REACT_APP_API_BASE_URL}${item.logo}`} alt={item.title} width="160px" style={{ maxHeight: "100px" }} />
              <div>
                <Typography sx={{ fontWeight: 700, fontSize: 18 }}>
                  {item.title}
                </Typography>
                <Typography sx={{ mt: 0.5, color: "#5A6775", fontSize: 15 }}>
                  {item.subtitle}
                </Typography>
              </div>
            </Box>
          </CardContent>
        </Card>
      ))}

      {/* COMING SOON */}
      <Typography
        variant="h6"
        sx={{
          textAlign: "center",
          fontWeight: 700,
          my: 3,
        }}
      >
        Coming Soon …
      </Typography>

      {/* GRID FOR COMING SOON */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" },
          gap: 3,
        }}
      >
        {comingSoonItems.map((item) => (
          <Card
            key={item.id}
            sx={{
              borderRadius: 3,
              p: 3,
              textAlign: "center",
              background: "#FFFFFF",
            }}
          >
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, mb: 3, color: "#5988F7" }}
            >
              {item.title}
            </Typography>

            <Switch disabled />

            <Typography sx={{ mt: 1, color: "#666" }}>
              {item.title}
            </Typography>
          </Card>
        ))}
      </Box>

      {/* LinkedIn Connection Dialog */}
      <LinkedinCompanyDialog
        open={openLinkedin}
        handleClose={handleClose}
        onSuccess={handleLinkedInSuccess}
      />
    </Box>
  );
};

JobBoards.propTypes = {
  onSelectionChange: PropTypes.func,
  selectedPlatforms: PropTypes.arrayOf(PropTypes.string),
  isCreateJob: PropTypes.bool,
};

export default JobBoards;
