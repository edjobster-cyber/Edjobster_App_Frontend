import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Modal,
  Box,
  Card,
  Grid,
  Button,
  Typography,
  Stack,
  Input,
  FormGroup,
  FormControlLabel,
  Switch,
  CardActions,
  CardContent,
  CardMedia,
  TextField,
  Container,
  Backdrop,
  useMediaQuery,
} from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import linkedinnn from '../../../assets/images/job-boards/linkedin.png';
import naukri from '../../../assets/images/job-boards/naukri.png';
import indeedlogo from '../../../assets/images/job-boards/indeed.png';
import edjobster09 from "../../../assets/images/edjobster09.png";
import googlelogo from "../../../assets/images/google.png";
import { useGetJobBoardListQuery } from '../../../redux/services/jobs/JobBoardServices';
import { jobAction } from '../../../redux/job/JobReducer';
import { useGetLinkedInCompanyQuery } from '../../../redux/services/settings/linkedinCompanyService';


const CreateJobBoards = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const job = useSelector((state) => state.job.job);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm')); 
  const { data: jobBoardData, refetch: getJobBoardRefetch} = useGetJobBoardListQuery();
  const { data: LinkedIn, refetch: getLinkedInRefetch} =useGetLinkedInCompanyQuery();
  const [openLinkedin, setOpenLinkedin] = useState(false);
  const [OpenNaukri, setOpenNaukri] = useState(false);
  const [Openindeeed, setOpenindeeed] = useState(false);

  useEffect(() =>{
    getJobBoardRefetch()
    getLinkedInRefetch()
  },[])

  const isGoogleAvailable = jobBoardData?.some(board => board.platform === "Google");

  const handleChange = (event) => {
    const platform = "Google"; // Assuming the platform name is "Google"
    const isChecked = event.target.checked;

    let updatedJobBoards = [...job.job_boards];
    if (isChecked) {
      if (!updatedJobBoards.includes(platform)) {
        updatedJobBoards.push(platform);
      }
    } else {
      updatedJobBoards = updatedJobBoards.filter(board => board !== platform);
    }

    dispatch(jobAction({ ...job, job_boards: updatedJobBoards }));
  };
  
  const handleOpen = () => {
    setOpenLinkedin(true);
  };
  const handleClose = () => {
    setOpenLinkedin(false);
  };
  // naukri
  const naukriOpen = () => {
    setOpenNaukri(true);
  };
  const naukriClose = () => {
    setOpenNaukri(false);
  };
  // indeed
  const indeedOpen = () => {
    setOpenindeeed(true);
  };
  const indeedClose = () => {
    setOpenindeeed(false);
  };

  return (
    <Grid container spacing={2} sx={{mt: 2}}>
        {isGoogleAvailable && (
        <Grid item xs={12} style={{ display: 'flex', justifyContent: isMobile ? 'center' : 'flex-start', flexDirection: 'row', flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
          <Grid item xs={isMobile ? 10 : 4} style={{ margin: 10 }}>
            <Card align="center">
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Card>
                    <br />
                    <Box>
                      <img src={googlelogo} alt="googlelogo" style={{ height: '150px', width: '200px' }} />
                    </Box>
                    <Box>
                      <FormGroup style={{ alignContent: 'center' }}>
                        <FormControlLabel
                          textAlign="center"
                          component={Button}
                          control={<Switch onChange={handleChange} name="checkedA" />}
                          label=" "
                        />
                      </FormGroup>
                    </Box>
                  </Card>
                </Grid>
              </Grid>
            </Card>
          </Grid>
        </Grid>
      )}
    </Grid>
  );
};

export default CreateJobBoards;
