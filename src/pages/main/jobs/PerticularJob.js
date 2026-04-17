import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  Button,
  Toolbar,
  Menu,
  MenuItem,
  ListItemIcon,
  Tooltip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Container,
  Paper,
  Tabs,
  Tab,
  useTheme,
  useMediaQuery,
  Fab,
  AppBar,
  CircularProgress,
  Chip,
} from '@mui/material';
import {
  ArrowBack,
  MoreVert,
  WhatsApp,
  Edit,
  Delete,
  Assignment,
  VideoCall,
  BarChart,
  AttachFile,
  Person,
  PersonAdd,
  Schedule,
  Share,
  ContentCopy,
  BusinessCenter,
  PersonSearch
} from '@mui/icons-material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useNavigate, useParams } from 'react-router-dom';
import { DataGrid } from '@mui/x-data-grid';
import Iconify from '../../../components/Iconify';
import { useGetModulesTypesDetailsQuery } from '../../../redux/services/settings/ModuleService';
import { useAddJobAssesmentMutation, useAddJobDocumentMutation, useDeleteJobDocumentMutation, useDeleteJobMutation, useGetJobDocumentQuery, useGetJobeDetailsQuery, useJobStatsQuery, useUpdateJobStatusMutation } from '../../../redux/services/jobs/JobServices';
import JobNotes from '../../../components/Notes/JobNotes';
import ToDoAppJobs from '../../../components/homePage/ToDoAppJobs';
import { useGetJobInterviewDetailsQuery } from '../../../redux/services/interview/InterviewServices';
import { useGetAssesmentCategoryQuery } from '../../../redux/services/main/AssesmentCatagoriesservice';
import { useGetAssesmentQuery } from '../../../redux/services/main/AssesmentService';
import { showToast } from '../../../utils/toast';
import { baseUrl } from '../../../utils/api';
import AssignCandidateJobModel from '../../../components/Mains/AssignCandidateJobModel';
import { useAddMultipleCandidateMutation, useGetCandidateListQuery } from '../../../redux/services/candidate/CandidateServices';
import ShareJobModal from './ShareJobModal';
import PDFViewer from '../candidates/PDFViewer';
import { useDashStatsQuery } from '../../../redux/dashboard';
import JobTimeline from './JobTimeline';
import ShareJobDialog from './ShareJobDialog';
import CustomTooltip from '../../../components/CustomTooltip';
import { useLazyCheckFeatureAvailabilityQuery } from '../../../redux/services/feature/FeatureService';



const PerticularJob = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { id: jobId } = useParams();

  const { data, refetch: statsRefetch } = useDashStatsQuery()
  const { data: jobData, refetch, isLoading: jobDataLoading } = useGetJobeDetailsQuery(jobId, { skip: !jobId });
  const { data: moduleData, refetch: moduleRefetch, isLoading: moduleDataLoading } = useGetModulesTypesDetailsQuery("job_opening");
  const { data: interviewData, refetch: interviewRefetch } = useGetJobInterviewDetailsQuery(jobId);
  const { data: assesmentCategoryData, refetch: categoryRefetch } = useGetAssesmentCategoryQuery();
  const { data: assesmentData, refetch: refetchAssessment } = useGetAssesmentQuery();
  const [addJobAssesment] = useAddJobAssesmentMutation();
  const { data: jobDocumentData, refetch: jobDocumentDataRefetch } = useGetJobDocumentQuery(jobId);
  const [addJobDocument, addJobDocumentInfo] = useAddJobDocumentMutation()
  const { data: candidateListData } = useGetCandidateListQuery();
  const [addApplyCandidate, addApplyCandidateInfo] = useAddMultipleCandidateMutation()
  const [deleteJobDocument, deleteJobDocumentInfo] = useDeleteJobDocumentMutation()
  const [deleteJob, deleteJobInfo] = useDeleteJobMutation();
  const [updateJobStatus, updateJobStatusInfo] = useUpdateJobStatusMutation()
  const { data: cardData, refetch: cardRefetch } = useJobStatsQuery(jobId);
  const [triggerFeatureCheck, { data: featureData }] = useLazyCheckFeatureAvailabilityQuery();
  


  // State management
  const [anchorEl, setAnchorEl] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [openCreateAssessmentModal, setOpenCreateAssessmentModal] = useState(false);
  const [assessmentType, setAssessmentType] = useState('');
  const [selectedAssessment, setSelectedAssessment] = useState('');
  const [filteredAssessments, setFilteredAssessments] = useState(null);
  const [documents, setDocuments] = useState([]);
  const fileInputRef = useRef(null);
  const [fileType, setFileType] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const [documentIdToDelete, setDocumentIdToDelete] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [openDeleteModel, setOpenDeleteModel] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(jobId);
  const [candidatesModel, setCandidatesModel] = useState(false);
  const [anchorElUser, setAnchorElUser] = useState(null);
  const [timelineSection, setTimelineSection] = useState("none");

  const settings = ['In Progress', 'Filled', 'On Hold', 'Closed'];



  useEffect(() => {
    refetch();
    moduleRefetch();
    interviewRefetch();
    refetchAssessment();
    cardRefetch();
    triggerFeatureCheck("file_storage_per_organization");
    // jobDocumentDataRefetch();
  }, [])

  useEffect(() => {
    // Set initial active section based on first section in moduleData
    if (moduleData?.data?.length > 0 && moduleData.data[0].form?.length > 0) {
      const firstSection = moduleData.data[0].form[0];
      setActiveSection(`${firstSection.label}-section`);
    }
  }, [moduleData])

  useEffect(() => {
    if (jobDocumentData && jobDocumentData.document) {
      const documentPath = jobDocumentData.document.replace(/^\/+/, '');
      const documentUrl = `${documentPath}`;
      const documentFilename = jobDocumentData.document.split('/').pop();
      setDocuments([{ url: documentUrl, name: documentFilename }]);
    } else {
      setDocuments([]);
    }
  }, [jobDocumentData]);

  const interviewColumns = [
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      renderCell: (params) => (
        <IconButton onClick={() => navigate(`/dashboard/interviews/perticularInterview/${interviewData.list[params.id].id}`)}>
          <Iconify icon="mdi:eye" width={24} height={24} />
        </IconButton>
      ),
    },
    {
      field: 'title', headerName: 'Title', width: 400, renderCell: (params) => (
        <Button onClick={() => navigate(`/dashboard/interviews/perticularInterview/${interviewData.list[params.id].id}`)}>
          {params.value}
        </Button>
      )
    },
    {
      field: 'candidate', headerName: 'Candidate Name', width: 400, renderCell: (params) => (
        <Button onClick={() => {
          const rowInterview = interviewData.list[params.id];
          const basicInfo = rowInterview?.dynamic_interview_data?.basic_info || {};
          const candidates = Array.isArray(basicInfo.candidate) ? basicInfo.candidate : [];
          const firstCandidateId = candidates[0]?.id;
          if (firstCandidateId) {
            navigate(`/dashboard/candidate/perticularCandidate/${firstCandidateId}`);
          }
        }}>
          {params.value}
        </Button>
      )
    },
    { field: 'time', headerName: 'Time', width: 250 },
    { field: 'duration', headerName: 'Duration', width: 250 },
    { field: 'type', headerName: 'Type', width: 250 },
    { field: 'date', headerName: 'Date', width: 250 },
  ];

  const interviewRows = interviewData?.list?.map((interview, index) => {
    const interviewBasicInfo = interview.dynamic_interview_data?.basic_info || {};
    const interviewSchedule = interview.dynamic_interview_data?.schedule || {};
    const candidates = Array.isArray(interviewBasicInfo.candidate) ? interviewBasicInfo.candidate : [];
    const candidateNames = candidates
      .map((c) => (c?.name || '').trim())
      .filter((n) => n.length > 0)
      .join(', ');
    // format date as dd-mm-yyyy
    const formatDdMmYyyy = (inputDate) => {
      if (!inputDate) return '';
      const d = new Date(inputDate);
      if (Number.isNaN(d.getTime())) return String(inputDate);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = d.getFullYear();
      return `${dd}-${mm}-${yyyy}`;
    };

    return {
      id: index,
      title: interviewBasicInfo.interview_title,
      candidate: candidateNames,
      time: interviewSchedule.time,
      duration: interviewSchedule.duration,
      type: interviewBasicInfo.interview_type,
      date: formatDdMmYyyy(interviewSchedule.date),
    };
  }) || [];

  const assessmentColumns = [
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      renderCell: (params) => (
        <IconButton onClick={() => navigate(`/dashboard/assessments/assessment-preview`, { state: params.row })}>
          <Iconify icon="mdi:eye" width={24} height={24} />
        </IconButton>
      ),
    },
    {
      field: 'name', headerName: 'Name', width: 400, renderCell: (params) => (
        <Button onClick={() => navigate(`/dashboard/assessments/assessment-preview`, { state: params.row })}>
          {params.value}
        </Button>
      )
    },
    { field: 'owner_name', headerName: 'Owner', width: 300 },
    { field: 'category_name', headerName: 'Category', width: 250 },
    {
      field: 'form',
      headerName: 'Questions',
      width: 150,
      renderCell: (params) => (
        <div>{params.value?.length}</div>
      ),
    },
    { field: 'created', headerName: 'Date Created', width: 300 },
  ];

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  // console.log(assesmentData?.data?.filter(assessment => assessment.id === jobData?.assesment));
  const assessmentRows = assesmentData?.data
    ?.filter(assessment => assessment.id === jobData?.assesment) // Filter assessments
    .map((assessment) => ({
      id: assessment?.id,
      name: assessment?.name,
      owner_name: assessment?.owner_name,
      category_name: assessment?.category_name,
      form: assessment?.form,
      created: formatDate(assessment?.created)
    })) || [];

  const documentColumns = [
    {
      field: 'view',
      headerName: 'View',
      width: 100,
      renderCell: (params) => (
        <IconButton
          onClick={() => handleClickDocument(params.row.url)}
        >
          <Iconify icon="mdi:eye" width={24} height={24} />
        </IconButton>
      ),
    },
    {
      field: 'name',
      headerName: 'Document Name',
      width: 800,
      renderCell: (params) => (
        <Typography
          role="button"
          tabIndex={0}
          style={{ cursor: 'pointer' }}
          color="primary"
          onClick={() => handleClickDocument(params.row.url)}
          onKeyPress={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              handleClickDocument(params.row.url);
            }
          }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Button
          variant="contained"
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteDialogOpen(params.row.id);
          }}
          style={{ textTransform: 'capitalize' }}
        >
          Delete
        </Button>
      ),
    },
  ];

  const documentRows = documents.map((doc, index) => ({
    id: index,
    name: doc.name,
    url: doc.url,
  }));

  const handleScrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      const headerHeight = 280; // Adjust this value based on your header height (AppBar + Tabs)
      const elementPosition = section.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      setActiveSection(sectionId); // Add this line to update active section
    }
  };


  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleCreateInterview = () => {
    // localStorage.setItem('job_id',id)
    navigate('/dashboard/NewInterview', { state: { jobsId: jobId } });
  };

  const handleCreateAssessment = () => {
    setOpenCreateAssessmentModal(true);
  };

  const handleCloseCreateAssessmentModal = () => {
    setOpenCreateAssessmentModal(false);
  };

  const handleNewCreateAssessment = () => {
    navigate('/dashboard/assessments/create-assessment');
  };

  const handleAssessmentTypeChange = (event) => {
    setAssessmentType(event.target.value);
    const filteredAssessments = assesmentData?.data?.filter(
      (assessment) => assessment?.dynamic_assessment_data?.Assessment?.assessment_category?.id === event.target.value
    );
    setFilteredAssessments(filteredAssessments);
  };

  const handleSelectedAssessmentChange = (event) => {
    setSelectedAssessment(event.target.value);
  };
  const handleSaveAssessment = async () => {
    try {
      await addJobAssesment({
        jobId,
        assesmentId: selectedAssessment,
      }).unwrap();
      showToast("success", "Assessment added to job successfully!");
      handleCloseCreateAssessmentModal();
      refetch();
      refetchAssessment();
    } catch (error) {
      showToast("error", "Failed to add assessment to job!");
    }
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileSelectAndUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('jobId', jobId);

      try {
        const response = await addJobDocument(formData).unwrap();
        const documentPath = response.document.replace(/^\/+/, ''); // Remove leading slashes
        const documentUrl = `${baseUrl}${documentPath}`;
        const documentFilename = response.document.split('/').pop();
        setDocuments([{ url: documentUrl, name: documentFilename }]);
        showToast("success", "Document uploaded successfully!");
        jobDocumentDataRefetch();
        if (fileInputRef.current) {
          fileInputRef.current.value = ''; // Clear the input file field
        }
      } catch (error) {
        showToast("error", "Failed to upload document!");
      }
    } else {
      showToast("error", "No file selected!");
    }
  };

  const handleClickDocument = (documentUrl) => {
    const fileExtension = documentUrl.split('.').pop();
    setFileType(fileExtension);
    setPdfUrl(documentUrl);
    setPdfViewerOpen(true);
  };

  const handleDeleteDialogOpen = (id) => {
    setDocumentIdToDelete(id);
    setDeleteDialogOpen(true);
  };
  const handleClosePdfViewer = () => {
    setPdfViewerOpen(false);
    setPdfUrl('');
  };

  const handleCloneJob = async () => {
    try {
      // const response = await cloneJob(id).unwrap();

      // showToast("success", "Job cloned successfully!");
      // navigate(`/dashboard/jobs/edit-job/${response.id}`);
      navigate(`/dashboard/jobs/create-job`, { state: { editJobType: 'cloneJob', CloneJobid: jobId } })
    } catch (error) {
      showToast("error", "Job not published!");
    }
  };

  const handleDeleteClickOpen = () => {
    setOpenDeleteModel(true);
  };

  const handleChangeSelectedCandidate = (e) => setSelectedCandidate(e.target.value)

  const handleUpdateSelectedJob = async () => {
    await addApplyCandidate({
      data: [jobId],
      id: selectedCandidate,
    })
    refetch()
  }

  const handleDeleteDialogClose = () => {
    setDeleteDialogOpen(false);
    setDocumentIdToDelete(null);
  };

  const handleDeleteConfirm = async () => {
    if (documentIdToDelete !== null) {
      try {
        await deleteJobDocument({ jobId });
        showToast("success", "Document deleted successfully!");
        setDocuments((prevDocuments) => prevDocuments.filter((_, i) => i !== documentIdToDelete));
        jobDocumentDataRefetch();
      } catch (error) {
        showToast("error", "Failed to delete document!");
      }
      handleDeleteDialogClose();
    }
  };

  const handleDeleteClose = () => {
    setOpenDeleteModel(false);
  };

  const handleDeleteJob = async () => {
    try {
      await deleteJob(jobId);
      showToast("success", "Job deleted successfully!");
      navigate('/dashboard/jobs');
    } catch (error) {
      showToast("error", "Failed to delete job!");
    }
  };

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleChangeJobStatus = async (e) => {
    try {
      await updateJobStatus({
        job: jobId,
        status: e
      });
      showToast("success", "Job status updated successfully!");
      // refetch();
      cardRefetch();
      setAnchorElUser(null);
    } catch (error) {
      showToast("error", "Failed to update job status!");
    }
  }

  const handleAllClick = () => {
    navigate('/dashboard/candidates/', { state: { ids: jobId } })
  }

  const assignJobModel = () => {
    setModelOpen(true);
  };

  const assignJobModelClosed = () => {
    setModelOpen(false);
    setCandidatesModel(false);
  };

  const stats = data?.data.find(job => job.job_id === Number(jobId));

  // Placeholder for hiring pipeline data
  const hiringPipelineData = jobData?.hiring_pipeline_data || {
    "Screening": stats?.pipeline_stage_stats.Screening || 0,
    "Shortlisted": stats?.pipeline_stage_stats.Shortlisted || 0,
    "Interviews": stats?.pipeline_stage_stats.Interview || 0,
    "Offered": stats?.pipeline_stage_stats.Offered || 0,
    "Hired": stats?.pipeline_stage_stats.Hired || 0,
    "On Board": stats?.pipeline_stage_stats.Onboarded || 0,
    "No of candidates": stats?.no_of_candidates || 0
  };

  const pipelineStages = [
    { name: "Screening", count: hiringPipelineData.Screening, stage: 'Screening' },
    { name: "Shortlisted", count: hiringPipelineData.Shortlisted, stage: 'Shortlisted' },
    { name: "Interviews", count: hiringPipelineData.Interviews, stage: 'Interview' },
    { name: "Offered", count: hiringPipelineData.Offered, stage: 'Offered' },
    { name: "Hired", count: hiringPipelineData.Hired, stage: 'Hired' },
    { name: "On Board", count: hiringPipelineData["On Board"], stage: 'Onboarded' },
  ];

  const handleClick = (value, stage, id) => {
    if (value > 0) {
      navigate('/dashboard/candidates', {
        state: {
          id,  // Using property shorthand
          status: stage
        }
      });
    }
  };

  const TimelineSection = () => {
    if (timelineSection === "none") return null;

    return (
      <Container maxWidth={false} sx={{ px: 2 }}>
        <div id="timeline-section">
          <Card elevation={2} sx={{ mb: 3, mt: 1 }}>
            <CardContent>
              <JobTimeline jobId={jobId} />
            </CardContent>
          </Card>
        </div>
      </Container>
    );
  };

  // Show loading screen while data is being fetched
  if (jobDataLoading || moduleDataLoading) {
    return (
      <Box sx={{ px: 2, py: 4, backgroundColor: 'white', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  const handleMobileJobStatusClick = (event) => {
    handleMenuClose(); // Close the main menu first
    setAnchorElUser(event.currentTarget); // Set the anchor for job status menu
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'white' }}>
      {/* Header */}
      <AppBar
        position="sticky"
        sx={{ top: isMobile ? '80px' : '65px' }}
        style={{ backgroundColor: "white", boxShadow: "none" }}
      >
        <Container maxWidth={false} sx={{ px: 2, marginTop: "10px" }}>
          <Paper elevation={1} sx={{ marginBottom: "15px" }}>
            <Toolbar>
              <IconButton edge="start" onClick={() => window.history.back()}>
                <ArrowBack />
              </IconButton>
              <Box sx={{ flex: 1, ml: 2 }}>
                <Typography variant="h5" fontWeight="bold" display="flex">
                  {jobData?.dynamic_job_data?.['Create Job']?.title}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 35,
                      height: 35,
                      borderRadius: "50%",
                      transition: "0.3s",
                      cursor: "pointer",
                      "&:hover": {
                        bgcolor: "primary.main",
                        borderRadius: "50%",     // keep shape consistent
                        color: "white"
                      },
                    }}
                    onClick={() => setShareModalOpen(true)}
                  >
                    <Share
                      sx={{
                        fontSize: 17,
                        transition: "0.3s",
                        "&:hover": {
                          fontSize: 20,
                        },
                      }}
                    />
                  </Box>

                </Typography>
                <Typography variant="body2" color="textSecondary">
                  ID: JOB{jobData?.id} &nbsp; <Chip color="primary" size="small" label={cardData?.data?.job_status && `${cardData?.data?.job_status}`} />
                </Typography>
              </Box>

              {/* Action Buttons added here */}
              {!isMobile && (
                // <ActionButtons candidateData={} isMobile={isMobile} />
                <Box sx={{
                  display: 'flex',
                  gap: 2,
                  flexWrap: 'wrap',
                  justifyContent: isMobile ? 'center' : 'flex-end',
                  // mb: 3
                }}>
                  <CustomTooltip text={cardData?.data?.job_status && `${cardData?.data?.job_status}`}  >
                    <IconButton
                      color="secondary"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={handleOpenUserMenu}
                    >
                      <BusinessCenter />
                    </IconButton>
                  </CustomTooltip>
                  <Menu
                    sx={{ mt: '45px' }}
                    id="menu-appbar"
                    anchorEl={anchorElUser}
                    anchorOrigin={{
                      vertical: 'top',
                      horizontal: 'right',
                    }}
                    keepMounted
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'right',
                    }}
                    open={Boolean(anchorElUser)}
                    onClose={handleCloseUserMenu}
                  >
                    {settings.map((setting) => (
                      <MenuItem key={setting} value={setting} onClick={() => handleChangeJobStatus(setting)}>
                        {setting}
                      </MenuItem>
                    ))}
                  </Menu>
                  {/* <Tooltip 
                    title="All Candidate" 
                    placement="top"
                    componentsProps={{
                      tooltip: {
                        sx: {
                          position: 'fixed',
                          zIndex: 9999,
                          '& .MuiTooltip-arrow': {
                            color: 'common.black',
                          },
                        },
                      },
                      popper: {
                        sx: {
                          zIndex: 9999,
                        },
                      },
                    }}
                    PopperProps={{
                      disablePortal: true,
                      style: { zIndex: 9999 },
                      modifiers: [
                        {
                          name: 'preventOverflow',
                          enabled: true,
                          options: {  
                            altAxis: true,
                            altBoundary: true,
                            tether: true,
                            rootBoundary: 'document',
                            padding: 8,
                          },
                        },
                      ],
                    }}
                    arrow
                  > */}
                  <CustomTooltip text="All Candidate">
                    <IconButton
                      color="success"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={handleAllClick}
                    >
                      <PersonSearch />
                    </IconButton>
                  </CustomTooltip>
                  <CustomTooltip text="Associate Candidate">
                    <Button
                      color="info"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={assignJobModel}
                    >
                      <Box display="flex" gap={1}>
                        <PersonAddIcon /> Associate Candidate
                      </Box>
                    </Button>
                  </CustomTooltip>
                </Box>
              )}

              <IconButton onClick={handleMenuOpen}>
                <MoreVert />
              </IconButton>
            </Toolbar>
          </Paper>

          {/* Navigation Tabs */}
          <Paper elevation={1} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant={timelineSection === "none" ? "contained" : "outlined"}
                color="primary"
                size="small"
                onClick={() => setTimelineSection('none')}
                sx={{
                  textTransform: 'none',
                  fontWeight: 300,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  minWidth: 60,
                  boxShadow: timelineSection === "none" ? '0 8px 16px 0 rgba(32, 101, 209, 0.24)' : 'none',
                  '&:hover': {
                    boxShadow: timelineSection === "none" ? '0 8px 16px 0 rgba(32, 101, 209, 0.24)' : '0 4px 8px 0 rgba(0, 0, 0, 0.12)'
                  }
                }}
              >
                Overview
              </Button>
              <Button
                variant={timelineSection === "block" ? "contained" : "outlined"}
                color="primary"
                onClick={() => setTimelineSection('block')}
                size="small"
                sx={{
                  textTransform: 'none',
                  fontWeight: 300,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  minWidth: 60,
                  boxShadow: timelineSection === "block" ? '0 8px 16px 0 rgba(32, 101, 209, 0.24)' : 'none',
                  '&:hover': {
                    boxShadow: timelineSection === "block" ? '0 8px 16px 0 rgba(32, 101, 209, 0.24)' : '0 4px 8px 0 rgba(0, 0, 0, 0.12)'
                  }
                }}
              >
                Timeline
              </Button>
            </Box>
          </Paper>

          <Paper elevation={1} sx={{ display: timelineSection === "none" ? "block" : "none", mt: 1 }} >
            <Tabs
              value={false} // disable active tab logic
              variant={isMobile ? "scrollable" : "standard"}
              scrollButtons="auto"
              sx={{ borderBottom: 1, borderColor: 'divider' }}
            >
              {moduleData?.data?.flatMap((module, moduleIndex) =>
                module.form?.map((section, sectionIndex) => (
                  <Tab
                    key={`${moduleIndex}-${sectionIndex}`}
                    label={section.label === 'Create Job' ? 'Job Overview' : section.label}
                    onClick={() => handleScrollToSection(`${section.label}-section`)}
                    sx={{
                      color: activeSection === `${section.label}-section` ? 'primary.main' : 'text.primary',
                      fontWeight: activeSection === `${section.label}-section` ? 'bold' : 'normal',
                      '&:hover': { color: 'primary.main' }
                    }}
                  />
                ))
              )}
              <Tab
                label="Add Note"
                onClick={() => handleScrollToSection('Add Note-section')}
                sx={{
                  color: activeSection === 'Add Note-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'Add Note-section' ? 'bold' : 'normal',
                  '&:hover': { color: 'primary.main' }
                }}
              />
              <Tab
                label="To-Dos"
                onClick={() => handleScrollToSection('To-Dos-section')}
                sx={{
                  color: activeSection === 'To-Dos-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'To-Dos-section' ? 'bold' : 'normal',
                  '&:hover': { color: 'primary.main' }
                }}
              />
              <Tab
                label="Associated Interviews"
                onClick={() => handleScrollToSection('Associated Interviews-section')}
                sx={{
                  color: activeSection === 'Associated Interviews-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'Associated Interviews-section' ? 'bold' : 'normal',
                  '&:hover': { color: 'primary.main' }
                }}
              />
              <Tab
                label="Associated Assessments"
                onClick={() => handleScrollToSection('Associated Assessments-section')}
                sx={{
                  color: activeSection === 'Associated Assessments-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'Associated Assessments-section' ? 'bold' : 'normal',
                  '&:hover': { color: 'primary.main' }
                }}
              />
              <Tab
                label="Attachment Documents"
                onClick={() => handleScrollToSection('Attachment Documents-section')}
                sx={{
                  color: activeSection === 'Attachment Documents-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'Attachment Documents-section' ? 'bold' : 'normal',
                  '&:hover': { color: 'primary.main' }
                }}
              />
            </Tabs>
          </Paper>
        </Container>
      </AppBar>


      <Container maxWidth={false} sx={{ px: 2, py: 3, mt: 3, display: timelineSection === "none" ? "block" : "none" }}>
        <div id="pipeline-section">
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <BarChart /> Hiring Pipeline
                </Typography>
                <Typography variant="h6" color="textSecondary">
                  Total Candidates: <Typography component="span" variant="h6" color="primary" fontWeight="bold">{hiringPipelineData["No of candidates"]}</Typography>
                </Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              <Grid container spacing={3} justifyContent="center">
                {pipelineStages.map((stage, index) => (
                  <Grid item xs={12} sm={6} md={4} lg={2} key={stage.name}>
                    <Card
                      onClick={() => stage.stage ? handleClick(stage.count, stage.stage, jobId) : stage.onClick()}
                      sx={{
                        textAlign: 'center',
                        p: 2,
                        bgcolor: theme.palette.mode === 'dark' ? '#333' : 'background.paper',
                        boxShadow: 3,
                        transition: 'transform 0.2s ease-in-out',
                        cursor: 'pointer',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: 6,
                        },
                      }}
                    >
                      <Typography variant="h6" color="text.secondary" gutterBottom>
                        {stage.name}
                      </Typography>
                      <Typography variant="h4" fontWeight="bold" color="primary">
                        {stage.count}
                      </Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </div>
        {/* Tab Panels */}
        {moduleData?.data?.map((module, moduleIndex) =>
          module.form?.map((section, sectionIndex) => (
            <div id={`${section.label}-section`} key={`${moduleIndex}-${sectionIndex}`}>
              <Card elevation={2} sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Person /> {section.label === 'Create Job' ? 'Job Overview' : section.label}
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Grid container spacing={3}>
                    {section.fields?.map((field, fieldIndex) => (
                      <Grid
                        item
                        xs={12}
                        sm={field.name === "description" ? 12 : 6}
                        md={field.name === "description" ? 12 : 4}
                        key={`${moduleIndex}-${sectionIndex}-${fieldIndex}`}
                      >
                        <Box>
                          <Typography variant="body2" color="textSecondary">{field.label}</Typography>

                          <Typography variant="body1" fontWeight="medium">
                            {(() => {
                              const value = jobData?.dynamic_job_data?.[section.name]?.[field.name];

                              if (field.name === "members") {
                                const value = jobData?.dynamic_job_data?.[section.name]?.[field.name];
                                // console.log("value",jobData?.dynamic_job_data?.[section.name]?.[field.name]);
                                if (Array.isArray(value)) {
                                  return value?.map(member => member?.name).filter(Boolean).join(', ') || '-';
                                }
                                if (value && typeof value === 'object') {
                                  return value.name || '-';
                                }
                              }
                              if (field.name === "speciality") {
                                return Array.isArray(value) ? value.map(specialites => specialites).filter(Boolean).join(', ') || '-' : '-';
                              }
                              if (field.name === "description") {
                                // Handle the description object with multiple sub-fields
                                if (value && typeof value === 'object') {
                                  return (
                                    <Box sx={{ mt: 1 }}>
                                      {/* Job Description */}
                                      {value.job_description && (
                                        <Box sx={{ mb: 3 }}>
                                          {/* <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 'bold' }}>
                                            Job Description:
                                          </Typography> */}
                                          <Box
                                            sx={{
                                              border: '1px solid #e0e0e0',
                                              borderRadius: '8px',
                                              padding: '16px',
                                              backgroundColor: '#fafafa',
                                              minHeight: '80px',
                                              '& p': {
                                                margin: '8px 0',
                                                lineHeight: '1.6',
                                              },
                                              '& ul, & ol': {
                                                marginLeft: '20px',
                                                marginTop: '8px',
                                                marginBottom: '8px',
                                              },
                                              '& li': {
                                                marginBottom: '4px',
                                              },
                                              '& strong, & b': {
                                                fontWeight: '600',
                                              },
                                              '& em, & i': {
                                                fontStyle: 'italic',
                                              }
                                            }}
                                          >
                                            <div
                                              dangerouslySetInnerHTML={{ __html: value.job_description }}
                                            />
                                          </Box>
                                        </Box>
                                      )}

                                      {/* Requirements */}
                                      {value.requirements && (
                                        <Box sx={{ mb: 3 }}>
                                          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                            Requirements
                                          </Typography>
                                          <Box
                                            sx={{
                                              border: '1px solid #e0e0e0',
                                              borderRadius: '8px',
                                              padding: '16px',
                                              backgroundColor: '#fafafa',
                                              minHeight: '80px',
                                              '& p': {
                                                margin: '8px 0',
                                                lineHeight: '1.6',
                                              },
                                              '& ul, & ol': {
                                                marginLeft: '20px',
                                                marginTop: '8px',
                                                marginBottom: '8px',
                                              },
                                              '& li': {
                                                marginBottom: '4px',
                                              },
                                              '& strong, & b': {
                                                fontWeight: '600',
                                              },
                                              '& em, & i': {
                                                fontStyle: 'italic',
                                              }
                                            }}
                                          >
                                            <div
                                              dangerouslySetInnerHTML={{ __html: value.requirements }}
                                            />
                                          </Box>
                                        </Box>
                                      )}

                                      {/* Benefits */}
                                      {value.benefits && (
                                        <Box sx={{ mb: 3 }}>
                                          <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                            Benefits
                                          </Typography>
                                          <Box
                                            sx={{
                                              border: '1px solid #e0e0e0',
                                              borderRadius: '8px',
                                              padding: '16px',
                                              backgroundColor: '#fafafa',
                                              minHeight: '80px',
                                              '& p': {
                                                margin: '8px 0',
                                                lineHeight: '1.6',
                                              },
                                              '& ul, & ol': {
                                                marginLeft: '20px',
                                                marginTop: '8px',
                                                marginBottom: '8px',
                                              },
                                              '& li': {
                                                marginBottom: '4px',
                                              },
                                              '& strong, & b': {
                                                fontWeight: '600',
                                              },
                                              '& em, & i': {
                                                fontStyle: 'italic',
                                              }
                                            }}
                                          >
                                            <div
                                              dangerouslySetInnerHTML={{ __html: value.benefits }}
                                            />
                                          </Box>
                                        </Box>
                                      )}

                                      {/* Show fallback if no description fields exist */}
                                      {!value.job_description && !value.requirements && !value.benefits && (
                                        <Box
                                          sx={{
                                            border: '1px solid #e0e0e0',
                                            borderRadius: '8px',
                                            padding: '16px',
                                            backgroundColor: '#fafafa',
                                            minHeight: '80px',
                                            mt: 1,
                                          }}
                                        >
                                          <p style={{ color: '#666', fontStyle: 'italic', margin: 0 }}>No description provided</p>
                                        </Box>
                                      )}
                                    </Box>
                                  );
                                }

                                // Fallback for string description (backward compatibility)
                                return (
                                  <Box
                                    sx={{
                                      border: '1px solid #e0e0e0',
                                      borderRadius: '8px',
                                      padding: '16px',
                                      backgroundColor: '#fafafa',
                                      minHeight: '120px',
                                      mt: 1,
                                      '& p': {
                                        margin: '8px 0',
                                        lineHeight: '1.6',
                                      },
                                      '& ul, & ol': {
                                        marginLeft: '20px',
                                        marginTop: '8px',
                                        marginBottom: '8px',
                                      },
                                      '& li': {
                                        marginBottom: '4px',
                                      },
                                      '& strong, & b': {
                                        fontWeight: '600',
                                      },
                                      '& em, & i': {
                                        fontStyle: 'italic',
                                      }
                                    }}
                                  >
                                    <div
                                      dangerouslySetInnerHTML={{ __html: value || '<p style="color: #666; font-style: italic;">No description provided</p>' }}
                                    />
                                  </Box>
                                );
                              }
                              // Handle object fields (owner, pipeline, location, members, etc.)
                              if (value && typeof value === 'object' && value !== null) {
                                return value.name || '-';
                              }
                              // Handle non-object fields (string, number, etc.)
                              return value || '-';
                            })()}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </div>
          ))
        )}

        <div id="Add Note-section">
          <JobNotes jobId={jobId} />

        </div>

        <div id="To-Dos-section">
          <ToDoAppJobs jobId={jobId} />

        </div>

        <div id="Associated Interviews-section">
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <VideoCall /> Associated Interviews
                </Typography>
                <Button variant="contained" size="small" onClick={handleCreateInterview} >
                  Create Interview
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              <Box sx={{ height: 300, width: '100%' }}>
                <DataGrid
                  rows={interviewRows}
                  columns={interviewColumns}
                  pageSizeOptions={[5, 10, 20]}
                  initialState={{
                    pagination: {
                      paginationModel: { pageSize: 5 },
                    },
                  }}
                  disableRowSelectionOnClick
                  autoHeight={false}
                />
              </Box>
            </CardContent>
          </Card>
        </div>

        <div id="Associated Assessments-section">
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Assignment /> Associated Assessments
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button variant="contained" size="small" onClick={handleCreateAssessment} >
                    Add Existing Assessment
                  </Button>
                  <Button variant="contained" size="small" onClick={handleNewCreateAssessment} >
                    New Create Assessment
                  </Button>
                </Box>
              </Box>
              <Divider sx={{ mb: 2 }} />

              <Box sx={{ height: 300, width: '100%' }}>
                <DataGrid
                  rows={assessmentRows}
                  columns={assessmentColumns}
                  pageSizeOptions={[5, 10, 20]}
                  initialState={{
                    pagination: {
                      paginationModel: { pageSize: 5 },
                    },
                  }}
                  disableRowSelectionOnClick
                  autoHeight={false}
                />
              </Box>
            </CardContent>
          </Card>
        </div>

        <div id="Attachment Documents-section">
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AttachFile /> Attachment Documents
                </Typography>
                <input
                  type="file"
                  disabled={!featureData?.isAvailable}
                  onChange={(event) => { 
                    handleFileSelectAndUpload(event);
                    // handleUploadDocument();
                  }}
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                />
                <Button variant="contained" size="small" onClick={handleButtonClick} disabled={!featureData?.isAvailable}>
                  Choose File
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              <Box sx={{ height: 300, width: '100%' }}>
                <DataGrid
                  rows={documentRows}
                  columns={documentColumns}
                  pageSizeOptions={[5, 10, 20]}
                  initialState={{
                    pagination: {
                      paginationModel: { pageSize: 5 },
                    },
                  }}
                  disableRowSelectionOnClick
                  autoHeight={false}
                />
              </Box>
            </CardContent>
          </Card>
        </div>

      </Container>

      <TimelineSection />

      {/* Floating WhatsApp Button for Mobile */}
      {isMobile && (
        <Fab
          color="success"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          // href={`https://wa.me/${mobile}`}
          // href={`https://wa.me/${mobile}`}
          target="_blank"
        >
          <WhatsApp />
        </Fab>
      )}

      {/* Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {isMobile && (
          <>
            <MenuItem
              sx={{ minHeight: isMobile ? "30px" : "auto", marginBottom: isMobile ? "0px" : "auto", marginTop: isMobile ? "0px" : "auto" }}
              onClick={handleMobileJobStatusClick}>
              <ListItemIcon>
                <BusinessCenter fontSize="small" />
              </ListItemIcon>
              Change Job Status
            </MenuItem>
            <MenuItem sx={{ minHeight: isMobile ? "30px" : "auto", marginBottom: isMobile ? "0px" : "auto", marginTop: isMobile ? "0px" : "auto" }} onClick={handleAllClick}>
              <ListItemIcon>
                <PersonSearch fontSize="small" />
              </ListItemIcon>
              All Candidates
            </MenuItem>
            <MenuItem onClick={assignJobModel}>
              <ListItemIcon>
                <PersonAdd fontSize="small" />
              </ListItemIcon>
              Associate Candidate
            </MenuItem>
            <Divider />
          </>
        )}
        <MenuItem onClick={() => navigate(`/dashboard/jobs/edit-job/${jobId}`)}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          Edit Job
        </MenuItem>
        <MenuItem onClick={handleCreateInterview}>
          <ListItemIcon>
            <Schedule fontSize="small" />
          </ListItemIcon>
          Schedule Interview
        </MenuItem>
        <MenuItem onClick={handleCloneJob}>
          <ListItemIcon>
            <ContentCopy fontSize="small" />
          </ListItemIcon>
          Clone Job
        </MenuItem>
        <MenuItem onClick={handleDeleteClickOpen}>
          <ListItemIcon>
            <Delete fontSize="small" />
          </ListItemIcon>
          Delete Job
        </MenuItem>
        <MenuItem onClick={() => setShareModalOpen(true)}>
          <ListItemIcon>
            <Share fontSize="small" />
          </ListItemIcon>
          Share This Job
        </MenuItem>
      </Menu>

      {/* Job Status Menu - Keep this for mobile job status selection */}
      <Menu
        sx={{ mt: '45px' }}
        id="menu-appbar"
        anchorEl={anchorElUser}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={Boolean(anchorElUser)}
        onClose={handleCloseUserMenu}
      >
        {settings.map((setting) => (
          <MenuItem key={setting} value={setting} onClick={() => handleChangeJobStatus(setting)}>
            {setting}
          </MenuItem>
        ))}
      </Menu>

      {/* Delete Dialog */}


      <AssignCandidateJobModel
        open={modelOpen}
        handleClose={assignJobModelClosed}
        candidates={candidateListData}
        value={selectedCandidate}
        handleChange={handleChangeSelectedCandidate}
        handleSubmit={handleUpdateSelectedJob}
        name="Candidate"
      />

      <Dialog
        open={openCreateAssessmentModal}
        onClose={handleCloseCreateAssessmentModal}
        sx={{ '& .MuiDialog-paper': { height: '50%', maxHeight: '80vh' } }}
      >
        <DialogTitle>Pre-Screening Assessment</DialogTitle>
        <DialogContent>
          <p>Note: This Pre-Screening assessments will be displayed to candidates while applying for this job opening. You can also manually share this assessments with candidates via mail.</p>
          <FormControl fullWidth margin="normal">
            <InputLabel>Category Type</InputLabel>
            <Select
              value={assessmentType}
              onChange={handleAssessmentTypeChange}
              label="Category Type"
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 48 * 4 + 8,
                    width: 250,
                  },
                },
              }}
            >
              <MenuItem value=""><em>Select</em></MenuItem>
              {assesmentCategoryData?.data?.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth margin="normal">
            <InputLabel>Assessment</InputLabel>
            <Select
              value={selectedAssessment}
              onChange={handleSelectedAssessmentChange}
              label="Assessment"
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 48 * 4 + 8,
                    width: 250,
                  },
                },
              }}
            >
              <MenuItem value=""><em>Select</em></MenuItem>
              {filteredAssessments?.map((assessment) => (
                <MenuItem key={assessment.id} value={assessment.id}>
                  {assessment?.dynamic_assessment_data?.Assessment?.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCreateAssessmentModal}>Cancel</Button>
          <Button onClick={handleSaveAssessment}>Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete Candidate</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this candidate? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={() => setOpenDeleteDialog(false)} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteDialogClose}
        sx={{ '& .MuiDialog-paper': { minHeight: '200px' } }} // Adjust the height as needed
      >
        <DialogTitle>Delete Document</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this document?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteDialogClose} color="primary">
            Disagree
          </Button>
          <Button onClick={handleDeleteConfirm} color="primary" autoFocus>
            Agree
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openDeleteModel}
        onClose={handleDeleteClose}
        aria-labelledby="responsive-dialog-title"
        sx={{ '& .MuiDialog-paper': { height: '200px' } }}
      >

        <DialogTitle>{'Delete'}</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to delete this job?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose}>Disagree</Button>
          <Button onClick={handleDeleteJob} autoFocus>
            Agree
          </Button>
        </DialogActions>
      </Dialog>

      <ShareJobDialog
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        jobId={jobId}
      />
      {
        pdfUrl && (
          <PDFViewer open={pdfViewerOpen} onClose={handleClosePdfViewer} fileUrl={pdfUrl} fileType={fileType} />
        )
      }
    </Box>
  );
};

export default PerticularJob;