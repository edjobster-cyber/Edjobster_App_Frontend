import React, { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';

// material
import {
    Stack,
    Button,
    Container,
    Typography,
    useMediaQuery,
    useTheme,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Autocomplete,
    TextField
} from '@mui/material';
import Iconify from '../Iconify';
import { useGetJobListQuery } from '../../redux/services/jobs/JobListService';
import { useLazyCheckFeatureAvailabilityQuery } from '../../redux/services/feature/FeatureService';

const SubHeader = ({ Title, Url, disabled }) => {
    const navigate = useNavigate();
    const theme = useTheme();
    const [jobDialogOpen, setJobDialogOpen] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [triggerFeatureCheck, { data: featureData, error }] = useLazyCheckFeatureAvailabilityQuery();

    useEffect(() => {
        if (Title === "Job") {
            triggerFeatureCheck("total_records,JOB_POST")

        }
        else {
            triggerFeatureCheck("total_records")
        }
    }, [triggerFeatureCheck])

    // Fetch jobs for the job selection dialog
    const { data: jobsData } = useGetJobListQuery();
    const jobs = jobsData || [];

    // Get candidate information from URL parameters
    const navigateCancel = () => {
        navigate(-1);
    }

    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const handleJobSelect = (event, newValue) => {
        setSelectedJob(newValue);
    };

    const handleSearchCandidates = () => {
        if (selectedJob) {
            navigate(`/dashboard/candidate-search?jobId=${selectedJob.id}`, {
                state: { JobId: selectedJob.id }
            });
            setJobDialogOpen(false);
        }
    };

    const handleOpenJobDialog = () => {
        setSelectedJob(null);
        setJobDialogOpen(true);
    };

    return (

        <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={0} style={{ paddingLeft: "0px" }} sx={{ marginBottom: '0px' }}>
            <Container
                sx={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    paddingLeft: "0px !important",
                    maxWidth: '100% !important',
                    '@media (min-width: 1200px)': {
                        maxWidth: '100% !important'
                    }
                }}
            >
                <div
                    className="backbutton tt-back"
                    onClick={navigateCancel}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        cursor: "pointer"
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label="Go back"
                    onKeyDown={e => {
                        if (e.key === "Enter" || e.key === " ") navigateCancel();
                    }}
                >
                    <ArrowBackIosIcon
                        sx={{
                            width: "22px",
                            margin: "0px"
                        }}
                    />
                    <Typography
                        variant="h5"
                        color="textPrimary"
                        sx={{
                            backgroundColor: 'transparent !important',
                            // fontSize: "1.5rem",
                        }}
                    >
                        {Title}s
                    </Typography>
                </div>
            </Container>
            <Button
                style={{
                    width: isMobile ? "100%" : "auto",
                    height: "44px",
                    marginTop: isMobile ? "10px" : "",
                    marginBottom: isMobile ? "10px" : "",
                    whiteSpace: "nowrap"  // This prevents text wrapping
                }}
                variant="contained"
                component={RouterLink}
                to={Url}
                startIcon={<Iconify icon="eva:plus-fill" />}
                disabled={!featureData?.isAvailable || disabled}
            >
                Create {Title}
            </Button>
            {error && (
                <Typography variant="caption" color="error">
                    {error?.data?.message}
                </Typography>
            )}
            {/* {Title === "Candidate" && (
                <>
                    <Button
                        style={{
                            width: isMobile ? "100%" : "auto",
                            height: "44px",
                            marginTop: isMobile ? "10px" : "",
                            marginBottom: isMobile ? "10px" : "",
                            whiteSpace: "nowrap",  // This prevents text wrapping
                            marginLeft: isMobile ? "0px" : "10px",
                        }}
                        variant="contained"
                        onClick={handleOpenJobDialog}
                        disabled={disabled}
                    >
                        Search Candidates
                    </Button>
                  <Button
                style={{
                    width: isMobile ? "100%" : "auto",
                    height: "44px",
                    marginTop: isMobile ? "10px" : "",
                    marginBottom: isMobile ? "10px" : "",
                    whiteSpace: "nowrap",  // This prevents text wrapping
                    marginLeft: isMobile ? "0px" : "10px"
                }}
                variant="contained"
                component={RouterLink}
                to={"/dashboard/viewed-profiles"}
                // startIcon={<Iconify icon="eva:plus-fill" />}
                disabled={disabled}
            >
                Viewed Profiles
            </Button>
                </>
            )} */}

            {/* Job Selection Dialog */}
            <Dialog open={jobDialogOpen} onClose={() => setJobDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Select a Job</DialogTitle>
                <DialogContent>
                    <Autocomplete
                        options={jobs}
                        getOptionLabel={(option) => option?.dynamic_job_data?.['Create Job']?.title || ''}
                        value={selectedJob}
                        onChange={handleJobSelect}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Select Job"
                                variant="outlined"
                                fullWidth
                                margin="normal"
                                placeholder="Search jobs..."
                            />
                        )}
                        isOptionEqualToValue={(option, value) => option.id === value?.id}
                        filterOptions={(options, { inputValue }) =>
                            options.filter(option =>
                                option?.dynamic_job_data?.['Create Job']?.title?.toLowerCase().includes(inputValue.toLowerCase())
                            )
                        }
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setJobDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={handleSearchCandidates}
                        variant="contained"
                        color="primary"
                        disabled={!selectedJob}
                    >
                        Search Candidates
                    </Button>
                </DialogActions>
            </Dialog>
        </Stack>
    );
};

export default SubHeader;
