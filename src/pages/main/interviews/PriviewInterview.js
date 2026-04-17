import { AccessTime, ArrowBack, BusinessCenter, CalendarToday, Cancel, Close, Delete, Edit, Email, ErrorOutline, EventBusyOutlined, MoreVert, Person, PersonSearch, Phone } from "@mui/icons-material";
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { AppBar, Box, Button, Card, CardContent, Chip, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider, Grid, IconButton, ListItemIcon, Menu, MenuItem, Paper, Rating, Select, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, Toolbar, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useChangeCandidateStatusMutation, useChangeInterviewerStatusMutation, useChangeInterviewStatusMutation, useDeleteInterviewMutation, useGetInterviewDetailsQuery, useGetInterviewFeedbackQuery } from "../../../redux/services/interview/InterviewServices";
import { useGetModulesTypesDetailsQuery } from "../../../redux/services/settings/ModuleService";
import { showToast } from "../../../utils/toast";
import { useUpdateRescheduleActionMutation } from "../../../redux/services/headless/HeadlessServices";
import CustomTooltip from "../../../components/CustomTooltip";
// import { useUpdateRescheduleActionMutation, useChangeInterviewStatusMutation, useChangeCandidateStatusMutation, useChangeInterviewerStatusMutation } from "../../../redux/services/headless/HeadlessServices";
// import { TableBody } from "mui-datatables";

const PriviewInterview = () => {

  const theme = useTheme();
  const navigate = useNavigate();

  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { id } = useParams();
  const isPriviewId = Boolean(id);

  const { data: moduleData, refetch: moduleRefetch, isLoading: moduleLoading } = useGetModulesTypesDetailsQuery("interview");
  const { data: interviewData, refetch: interviewDataRefetch, isLoading: interviewDataLoading } = useGetInterviewDetailsQuery(id, { skip: !isPriviewId });
  const [deleteInterview, deleteInterviewInfo] = useDeleteInterviewMutation();
  const [updateRescheduleAction, updateRescheduleActionInfo] = useUpdateRescheduleActionMutation();
  const [changeInterviewStatus] = useChangeInterviewStatusMutation();
  const [changeCandidateStatus] = useChangeCandidateStatusMutation();
  const [changeInterviewerStatus] = useChangeInterviewerStatusMutation();
  const { data: feedbackData, refetch: feedbackDataRefetch, isLoading: feedbackDataLoading } = useGetInterviewFeedbackQuery(id, { skip: !isPriviewId });


  const [anchorEl, setAnchorEl] = useState(null);
  const [statusMenuAnchorEl, setStatusMenuAnchorEl] = useState(null);
  const [openDeleteModel, setOpenDeleteModel] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [rescheduleDialog, setRescheduleDialog] = useState({
    open: false,
    data: null
  });  
  const [openFeedbackDialog, setOpenFeedbackDialog] = useState(false);
  const [feedbackForCandidateId, setFeedbackForCandidateId] = useState(null);
  const [declineDialog, setDeclineDialog] = useState({
    open: false,
    data: null,
  });
  const [openCancelDialog, setOpenCancelDialog] = useState(false);

  const isCancelled = interviewData?.interview?.status === "cancelled" || interviewData?.interview?.status === "completed" ;

  const formatDdMmYyyy = (inputDate) => {
    if (!inputDate) return '—';
    const d = new Date(inputDate);
    if (Number.isNaN(d.getTime())) return String(inputDate);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };

  const formatHhMmAmPm = (timeStr) => {
    if (!timeStr) return '—';
    try {
      // Accepts "HH:mm" or "HH:mm:ss"
      const [hRaw, mRaw] = String(timeStr).split(":");
      const h = Number(hRaw);
      const m = Number(mRaw || 0);
      const date = new Date();
      date.setHours(h, m, 0, 0);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch {
      return String(timeStr);
    }
  };

  useEffect(() => {
    moduleRefetch();
    interviewDataRefetch();
  }, [moduleRefetch, interviewDataRefetch])

  const formatFieldValue = (fieldName, value) => {
    if (value === null || value === undefined || value === '') return '-';

    if (["job", "time_zone", "interview_location"].includes(fieldName)) {
      if (typeof value === 'object') return value?.name || value?.id || '-';
    }

    if (["candidate", "interviewers"].includes(fieldName)) {
      let list = [];
      if (Array.isArray(value)) {
        list = value;
      } else if (Array.isArray(value?.interviewers)) {
        list = value.interviewers;
      }
      if (!list || list.length === 0) return '-';
      return list.map((item) => (typeof item === 'object' ? (item?.name || item?.id || '-') : String(item))).join(', ');
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return '-';
      return value.map((item) => (typeof item === 'object' ? (item?.name || item?.id || '-') : String(item))).join(', ');
    }

    if (typeof value === 'object') {
      return value?.name || value?.id || '-';
    }

    return String(value);
  };

  const getFirstTabValue = () => {
    const firstSection = moduleData?.data
      ?.flatMap((module) => (Array.isArray(module?.form) ? module.form : []))
      ?.find((section) => section?.label);
    return firstSection?.label ? `${firstSection.label}-section` : '';
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleStatusMenuOpen = (event) => {
    setStatusMenuAnchorEl(event.currentTarget);
  };

  const handleStatusMenuClose = () => {
    setStatusMenuAnchorEl(null);
  };

  const handleInterviewStatusSelect = (status) => {
    handleInterviewStatusChange(status);
    handleStatusMenuClose();
  };

  const handleDeleteClickOpen = () => {
    setOpenDeleteModel(true);
  };

  const handleDeleteClose = () => {
    setOpenDeleteModel(false);
  };

  const handleDeleteInterview = async () => {
    try {
      await deleteInterview(id);
      showToast("success", "Interview deleted successfully!");
      navigate('/dashboard/interviews');
    } catch (error) {
      showToast("error", "Failed to delete Interview!");
    }
  };

  const handleScrollToSection = (sectionId) => {
    setActiveSection(sectionId);

    const section = document.getElementById(sectionId);
    if (section) {
      const headerHeight = 280; // Adjust this value based on your header height (AppBar + Tabs)
      const elementPosition = section.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };  
  const interviewers =
    interviewData?.interviewerStatus?.map((item) => {
      // const interviewerInfo = item.interviewer?.[0];
      // const emailMatch = interviewerInfo?.name?.match(/\(([^)]+)\)/);
      const rescheduleMatch = interviewData?.rescheduleRequest?.find(
        (req) => req?.interviewer_status === item.id
      );      
      return {
        id: item.id,
        name: item.interviewer?.name || "",
        email: item.interviewer?.email || "",
        phone: item.interviewer?.phone || "",
        statusvalue: item.status,
        status: (() => {
          switch (item.status) {
            case "scheduled":
              return "Pending Acceptance";
            case "accepted":
              return "Accepted";
            case "declined":
              return "Declined";
            case "reschedule_requested":
              return "Reschedule Requested";
            case "rescheduled":
              return "Rescheduled";
            case "cancelled":
              return "Cancelled";
            case "completed":
              return "Completed";
            default:
              return "Unknown";
          }
        })(),

        reschedule: rescheduleMatch ? "View Request" : "",
        rescheduleReason: interviewData?.rescheduleRequest?.find((req) => req?.interviewer_status === item.id) || "",
        decline: item.status === "declined" && (interviewData?.declineResponse || []).some((r) => r?.actor_type === "interviewer") ? "View Decline" : "",
        declineInfo: (interviewData?.declineResponse || []).filter((r) => r?.actor_type === "interviewer"),
      };
    }) || [];
  const candidates =
    interviewData?.candidateStatus?.map((item) => {
      // const candidateInfo = item.candidate?.[0];
      // const emailMatch = candidateInfo?.name?.match(/\(([^)]+)\)/);

      // Find matching reschedule request for this candidate/interview
      const rescheduleMatch = interviewData?.rescheduleRequest?.find(
        (req) => req?.candidate_status === item.id
      );
      return {
        id: item.id,
        candidateId: item.candidate?.id,
        name: `${item.candidate?.first_name} ${item.candidate?.last_name}` || "N/A",
        email: item.candidate?.email || "N/A",
        phone: item.candidate?.phone || "-",
        statusvalue: item.status,
        // ✅ Convert backend status → readable UI label
        status: (() => {
          switch (item.status) {
            case "scheduled":
              return "Pending Acceptance";
            case "accepted":
              return "Accepted";
            case "declined":
              return "Declined";
            case "reschedule_requested":
              return "Reschedule Requested";
            case "rescheduled":
              return "Rescheduled";
            case "cancelled":
              return "Cancelled";
            case "completed":
              return "Completed";
            default:
              return "Unknown";
          }
        })(),

        // ✅ Reschedule info
        reschedule: rescheduleMatch ? "View Request" : "",
        rescheduleReason: rescheduleMatch || "",
        // ✅ Decline info
        decline: item.status === "declined" && (interviewData?.declineResponse || []).some((r) => r?.actor_type === "candidate") ? "View Decline" : "",
        declineInfo: (interviewData?.declineResponse || []).filter((r) => r?.actor_type === "candidate"),
        // rescheduleMessage: rescheduleMatch?.message || "",
        // proposedDate: rescheduleMatch?.proposed_date || "",
        // proposedTime: rescheduleMatch?.proposed_time || "",
        // proposedTimezone: rescheduleMatch?.proposed_timezone || "",
        // rescheduleStatus: rescheduleMatch?.status || "",
      };
    }) || [];


  // Backend status choices
  const statusOptions = [
    { value: "scheduled", label: "Scheduled" },
    { value: "reschedule_requested", label: "Reschedule Requested" },
    { value: "rescheduled", label: "Rescheduled" },
    { value: "cancelled", label: "Cancelled" },
    { value: "completed", label: "Completed" },
    // { value: "accepted", label: "Accepted" },
    // { value: "declined", label: "Declined" },
  ];

  const [candidateStatusMap, setCandidateStatusMap] = useState({});
  const [interviewerStatusMap, setInterviewerStatusMap] = useState({});

  useEffect(() => {
    const initialMap = Object.fromEntries(
      (candidates || []).map((c) => [c.id, c.statusvalue])
    );
    setCandidateStatusMap(initialMap);
    const initialInterviewMap = Object.fromEntries(
      (interviewers || []).map((c) => [c.id, c.statusvalue])
    );
    setInterviewerStatusMap(initialInterviewMap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(candidates), JSON.stringify(interviewers)]);

  const handleCandidateStatusChange = async (id, value) => {
    try {
      await changeCandidateStatus({ pk: id, status: value });
      setCandidateStatusMap((prev) => ({ ...prev, [id]: value }));
      interviewDataRefetch()
      showToast("success", "Candidate status updated successfully");
    } catch (error) {
      showToast("error", "Failed to update candidate status");
    }
  };

  const handleInterviewerStatusChange = async (id, value) => {
    try {
      await changeInterviewerStatus({ pk: id, status: value });
      setInterviewerStatusMap((prev) => ({ ...prev, [id]: value }));
      interviewDataRefetch()
      showToast("success", "Interviewer status updated successfully");
    } catch (error) {
      showToast("error", "Failed to update interviewer status");
    }
  };

  const handleInterviewStatusCancelle = async () => {
    try {
      await changeInterviewStatus({ pk: id, status: "cancelled" });
      interviewDataRefetch()
      showToast("success", "Interview status updated successfully");
    } catch (error) {
      showToast("error", "Failed to update interview status");
    }
  };
  const handleInterviewStatusChange = async (value) => {
    try {
      await changeInterviewStatus({ pk: id, status: value });
      interviewDataRefetch()
      showToast("success", "Interview status updated successfully");
    } catch (error) {
      showToast("error", "Failed to update interview status");
    }
  };


  const getStatusChip = (status) => {
    switch (status) {
      case "Pending Acceptance":
        return <Chip label={status} color="warning"/>;
      case "Partially Accepted":
        return <Chip label={status} color="primary" />;
      case "Completed":
        return <Chip label={status} color="success" />;
      case "Rescheduled":
        return <Chip label={status} color="warning" />;
      default:
        return <Chip label={status} />;
    }
  };
  // Set initial active section on component mount
  useEffect(() => {
    if (moduleData?.data?.[0]?.form?.[0]?.label) {
      setActiveSection(`${moduleData.data[0].form[0].label}-section`);
    }
  }, [moduleData]);

  const handleClose = () => setRescheduleDialog({ open: false, candidate: null });

  const handleAccept = async () => {
    try {
      await updateRescheduleAction({
        pk: rescheduleDialog?.data?.rescheduleReason?.id,
        data: { action: "accept" },
      }).unwrap();
      interviewDataRefetch();
      showToast("success", "Interview has been Re-schedule, details has been sent to the interviewer.");
      handleClose();
    } catch (error) {
      console.error('Error accepting reschedule:', error);
      showToast("error", "Failed to accept reschedule request");
    }
  };

  const handleEmail = async () => {
    try {
      await updateRescheduleAction({
        pk: rescheduleDialog?.data?.rescheduleReason?.id,
        data: { action: "interviewer_email_send" },
      }).unwrap();
      interviewDataRefetch();
      showToast("success", "A confirmation email has been sent to the interviewer with the re-scheduled date and time.");
      handleClose();
    } catch (error) {
      console.error('Error accepting reschedule:', error);
      showToast("error", "Failed to send confirmation email");
    }
  };

  const handleReject = async () => {
    try {
      await updateRescheduleAction({
        pk: rescheduleDialog?.data?.rescheduleReason?.id,
        data: { action: "reject" },
      }).unwrap();
      interviewDataRefetch();
      showToast("error", "'Re-schedule' request has been rejected. Emails have been sent to the Interviewer and the Candidate.");
      handleClose();
    } catch (error) {
      console.error('Error rejecting reschedule:', error);
      showToast("error", "Failed to reject reschedule request");
    }
  };

  if (moduleLoading || interviewDataLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }
  return (
    <Box sx={{ minHeight: '90vh', bgcolor: 'grey.50' }}>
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
                <Typography variant="h5" fontWeight="bold">
                  {interviewData?.interview?.dynamic_interview_data?.basic_info?.candidate?.length > 0 ? (
                    <>
                      {interviewData?.interview?.dynamic_interview_data?.basic_info?.candidate[0].name}
                      {interviewData?.interview?.dynamic_interview_data?.basic_info?.candidate.length > 1 &&
                        ` +${interviewData?.interview?.dynamic_interview_data?.basic_info?.candidate.length - 1}`}
                      {interviewData?.interview?.dynamic_interview_data?.basic_info?.interview_title && ' - '}
                    </>
                  ) : null}
                  {interviewData?.interview?.dynamic_interview_data?.basic_info?.interview_title || 'Interview Details'}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  ID: Interview{interviewData?.interview?.id} &nbsp;
                  {interviewData?.interview?.status && (
                    <Chip
                      color="primary"
                      size="small"
                      label={formatFieldValue('status', interviewData?.interview?.status)}
                      sx={{ textTransform: 'capitalize' }}
                    />
                  )}
                </Typography>
              </Box>

              {/* Action Buttons */}
              <Box sx={{
                display: 'flex',
                gap: 2,
                flexWrap: 'wrap',
                justifyContent: isMobile ? 'center' : 'flex-end',
              }}>
                {/* <CustomTooltip text="View Applicatio">
                  <IconButton
                    color="secondary"
                    sx={{
                      bgcolor: '#3366ff',
                      color: 'white',
                      '&:hover': { bgcolor: '#2952cc' }
                    }}
                  >
                    <PersonSearch />
                  </IconButton>
                </CustomTooltip> */}
                {/* <CustomTooltip text="Interview Feedback">
                  <Button
                    color="info"
                    sx={{
                      bgcolor: '#3366ff',
                      color: 'white',
                      '&:hover': { bgcolor: '#2952cc' }
                    }}
                    onClick={() => {
                      setFeedbackForCandidateId(null);
                      setOpenFeedbackDialog(true);
                      feedbackDataRefetch();
                    }}
                  >
                    <ChatBubbleOutlineIcon /> Interview Feedback
                  </Button>
                </CustomTooltip> */}
                <Tooltip title={isCancelled ? "Status auto updated because the interview was cancelled." : ""} arrow>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Edit />}
                      sx={{
                        bgcolor: isCancelled ? '#9e9e9e' : '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: isCancelled ? '#757575' : '#2952cc' },
                        cursor: isCancelled ? 'not-allowed' : 'pointer'
                      }}
                      onClick={handleStatusMenuOpen}
                      disabled={isCancelled}
                    >
                      Update Status
                    </Button>
                </Tooltip>

                {/* Status Menu */}
                <Menu
                  anchorEl={statusMenuAnchorEl}
                  open={Boolean(statusMenuAnchorEl)}
                  onClose={handleStatusMenuClose}
                  PaperProps={{
                    elevation: 4,
                    sx: {
                      borderRadius: '8px',
                      minWidth: '200px',
                      boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.12)',
                    },
                  }}
                >
                  {statusOptions.map((option) => (
                    <MenuItem
                      key={option.value}
                      onClick={() => handleInterviewStatusSelect(option.value)}
                      disabled={["scheduled", "reschedule_requested", "rescheduled"].includes(option.value)}
                      sx={{
                        py: 1.5,
                        '&:hover': {
                          backgroundColor: 'rgba(25, 118, 210, 0.08)',
                        },
                      }}
                    >
                      <Typography variant="body2">{option.label}</Typography>
                    </MenuItem>
                  ))}
                </Menu>
                <IconButton
                  onClick={handleMenuOpen}
                  sx={{
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.04)',
                    },
                  }}
                >
                  <MoreVert />
                </IconButton>
              </Box>
            </Toolbar>
          </Paper>

          {/* Navigation Tabs */}
          {/* <Paper elevation={1} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button 
                variant="contained"
                color="primary" 
                size="small"
                sx={{
                  textTransform: 'none',
                  fontWeight: 300,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  minWidth: 60,
                  boxShadow: '0 8px 16px 0 rgba(32, 101, 209, 0.24)',
                }}
                Overview
              </Button>
            </Box>
          </Paper> */}

          <Paper elevation={1} sx={{ mt: 1 }}>
            <Tabs
              value={activeSection || getFirstTabValue()}
              variant={isMobile ? "scrollable" : "standard"}
              scrollButtons="auto"
              sx={{ borderBottom: 1, borderColor: 'divider' }}
              TabIndicatorProps={{
                style: {
                  backgroundColor: theme.palette.primary.main,
                },
              }}
            >
              {moduleData?.data?.flatMap((module, moduleIndex) => {
                // Create a safe copy of form data
                const sections = [...(module.form || [])];

                // Find the index of the interviewers section
                const interviewerIndex = sections.findIndex(s => s.name === 'interviewers');

                // Prepare a new "candidates" section
                const candidateSection = {
                  name: 'candidates',
                  label: 'Candidates',
                };

                // Insert the candidates section *before* interviewers (if found)
                if (interviewerIndex !== -1) {
                  sections.splice(interviewerIndex, 0, candidateSection);
                } else {
                  // If "interviewers" section doesn’t exist, append candidates at the end
                  sections.push(candidateSection);
                }

                // Render all sections (including the new one)
                return sections.map((section, sectionIndex) => (
                  <Tab
                    key={`${moduleIndex}-${sectionIndex}`}
                    value={`${section.name}-section`}
                    label={String(section.label)}
                    onClick={() => {
                      setActiveSection(`${section.name}-section`);
                      handleScrollToSection(`${section.name}-section`);
                    }}
                    sx={{
                      color: activeSection === `${section.name}-section` ? 'primary.main' : 'text.primary',
                      fontWeight: activeSection === `${section.name}-section` ? 'bold' : 'normal',
                      '&:hover': { color: 'primary.main' },
                    }}
                  />
                ));
              })}


              {/* <Tab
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
              /> */}
            </Tabs>
          </Paper>
        </Container>
      </AppBar>


      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Tab Panels */}
        <div id="overview-section">
          {/* <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent> */}
          {moduleData?.data?.map((module, moduleIndex) =>
            module.form?.map((section, sectionIndex) => (
              section.name === "interviewers" ? (
                <>
                  <div id={`candidates-section`} key={`${moduleIndex}-${sectionIndex}`}>
                    <Card elevation={2} sx={{ mb: 3 }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Person /> Candidates
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Grid item xs={12}>
                          <Box>
                            <TableContainer component={Paper} sx={{ borderRadius: 1, boxShadow: 2 }}>
                              <Table sx={{ tableLayout: 'fixed', width: '100%' }}>
                                <TableHead sx={{ backgroundColor: '#f4f4ff' }}>
                                  <TableRow>
                                    <TableCell sx={{ width: '40%' }}><b>Name</b></TableCell>
                                    <TableCell sx={{ width: '30%' }}><b>Interview Status</b></TableCell>
                                    <TableCell sx={{ width: '30%' }}><b>Reschedule or Decline</b></TableCell>
                                    <TableCell sx={{ width: '30%' }}><b>Feedback</b></TableCell>
                                    <TableCell sx={{ width: '30%' }}><b>Status Change</b></TableCell>
                                  </TableRow>
                                </TableHead>

                                <TableBody>
                                  {candidates.map((c, index) => (
                                    <TableRow key={index}>
                                      <TableCell sx={{ width: '40%' }}>
                                        <Box display="flex" alignItems="center" gap={1}>
                                          <Person fontSize="small" />
                                          <Typography fontWeight="medium">{c.name}</Typography>
                                        </Box>
                                      </TableCell>
                                      <TableCell sx={{ width: '30%' }}>{getStatusChip(c.status)}</TableCell>

                                      <TableCell sx={{ width: '30%' }}>
                                        {(c.reschedule || c.decline) ? (
                                          <Stack direction="row" spacing={1}>
                                            {c.reschedule && (
                                              <Button
                                                variant="outlined"
                                                color="error"
                                                size="small"
                                                startIcon={<ErrorOutline />}
                                                onClick={() => setRescheduleDialog({ open: true, data: c })}
                                              >
                                                {c.reschedule}
                                              </Button>
                                            )}
                                            {c.decline && (
                                              <Button
                                                variant="outlined"
                                                color="error"
                                                size="small"
                                                startIcon={<ErrorOutline />}
                                                onClick={() => setDeclineDialog({ open: true, data: c })}
                                              >
                                                {c.decline}
                                              </Button>
                                            )}
                                          </Stack>
                                        ) : (
                                          "-"
                                        )}
                                      </TableCell>
                                      <TableCell sx={{ width: '30%' }}>
                                        {(() => {
                                          const candidateFeedback = (feedbackData || []).filter(
                                            (fb) => Number(fb?.candidate) === Number(c.candidateId)
                                          );
                                          if (candidateFeedback.length === 0) return "-";
                                          const anyRecommend = candidateFeedback.some((fb) => Boolean(fb?.recommend));
                                          return (
                                            <Button
                                              variant="outlined"
                                              size="small"
                                              color={anyRecommend ? "success" : "error"}
                                              onClick={() => {
                                                setFeedbackForCandidateId(c.candidateId);
                                                setOpenFeedbackDialog(true);
                                              }}
                                            >
                                              {anyRecommend ? "Selected" : "Rejected"}
                                            </Button>
                                          );
                                        })()}
                                      </TableCell>
                                      <TableCell>
                                        <Button
                                          variant="contained"
                                          color="error"
                                          size="small"
                                          onClick={() => handleCandidateStatusChange(c.id, "cancelled")}
                                          disabled={isCancelled || (candidateStatusMap[c.id] || c.status) === "cancelled"}
                                        >
                                          Cancel
                                        </Button>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          </Box>
                        </Grid>
                      </CardContent>
                    </Card>
                  </div>
                  <div id={`${section.name}-section`} key={`${moduleIndex}-${sectionIndex}`}>
                    <Card elevation={2} sx={{ mb: 3 }}>
                      <CardContent>
                        <Typography variant="h6" gutterBottom color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Person /> {String(section.label)}
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Grid item xs={12}>
                          <Box>
                            <TableContainer component={Paper} sx={{ borderRadius: 1, boxShadow: 2 }}>
                              <Table sx={{ tableLayout: 'fixed', width: '100%' }}>
                                <TableHead sx={{ backgroundColor: '#f4f4ff' }}>
                                  <TableRow>
                                    <TableCell sx={{ width: '40%' }}><b>Name</b></TableCell>
                                    <TableCell sx={{ width: '30%' }}><b>Interview Status</b></TableCell>
                                    <TableCell sx={{ width: '30%' }}><b>Reschedule or Decline</b></TableCell>
                                    <TableCell sx={{ width: '30%' }}><b>Status Change</b></TableCell>
                                  </TableRow>
                                </TableHead>

                                <TableBody>
                                  {interviewers.map((c, index) => (
                                    <TableRow key={index}>
                                      <TableCell sx={{ width: '40%' }}>
                                        <Box display="flex" alignItems="center" gap={1}>
                                          <Person fontSize="small" />
                                          <Typography fontWeight="medium">{c.name}</Typography>
                                        </Box>
                                      </TableCell>

                                      {/* <TableCell>
                                        <Box display="flex" alignItems="center" gap={1}>
                                          <Email fontSize="small" />
                                          <Typography variant="body2">{c.email}</Typography>
                                        </Box>
                                      </TableCell> */}

                                      {/* <TableCell>
                                        <Box display="flex" alignItems="center" gap={1}>
                                          <Phone fontSize="small" />
                                          <Typography variant="body2">{c.phone}</Typography>
                                        </Box>
                                      </TableCell> */}

                                      <TableCell sx={{ width: '30%' }}>{getStatusChip(c.status)}</TableCell>

                                      <TableCell sx={{ width: '30%' }}>
                                        {(c.reschedule || c.decline) ? (
                                          <Stack direction="row" spacing={1}>
                                            {c.reschedule && (
                                              <Button
                                                variant="outlined"
                                                color="error"
                                                size="small"
                                                startIcon={<ErrorOutline />}
                                                onClick={() => setRescheduleDialog({ open: true, data: c })}
                                              >
                                                {c.reschedule}
                                              </Button>
                                            )}
                                            {c.decline && (
                                              <Button
                                                variant="outlined"
                                                color="error"
                                                size="small"
                                                startIcon={<ErrorOutline />}
                                                onClick={() => setDeclineDialog({ open: true, data: c })}
                                              >
                                                {c.decline}
                                              </Button>
                                            )}
                                          </Stack>
                                        ) : (
                                          "-"
                                        )}
                                      </TableCell>
                                      <TableCell>
                                        <Button
                                          variant="contained"
                                          color="error"
                                          size="small"
                                          onClick={() => handleInterviewerStatusChange(c.id, "cancelled")}
                                          disabled={isCancelled || (interviewerStatusMap[c.id] || c.status) === "cancelled"}
                                        >
                                          Cancel
                                        </Button>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          </Box>
                        </Grid>
                      </CardContent>
                    </Card>
                  </div>
                </>
              ) : (
                <div id={`${section.name}-section`} key={`${moduleIndex}-${sectionIndex}`}>
                  <Card elevation={2} sx={{ mb: 3 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Person /> {String(section.label)}
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      {/* <Grid container spacing={3}>
                      {section.fields?.map((field, fieldIndex) => (
                        <Grid
                          item
                          xs={12}
                          sm={field.name === "email_msg" ? 12 : 6}
                          md={field.name === "email_msg" ? 12 : 4}
                          key={`${moduleIndex}-${sectionIndex}-${fieldIndex}`}
                        >
                          <Box>
                            <Typography variant="body2" color="textSecondary">
                              {field.label}

                            </Typography>

                            <Typography variant="body1" fontWeight="medium">
                              {(() => {
                                const fieldValue = interviewData?.dynamic_interview_data?.[section.name]?.[field.name];

                                return formatFieldValue(field.name, fieldValue);
                              })()}
                            </Typography>
                          </Box>
                        </Grid>
                      ))}
                    </Grid> */}
                      <Grid container spacing={3}>
                        {section.fields?.map((field, fieldIndex) => (
                          <Grid item xs={12} sm={6} md={4} key={fieldIndex}>
                            <Box>
                              <Typography variant="body2" color="textSecondary">
                                {String(field.label)}
                              </Typography>
                              {(() => {
                                const fieldValue = interviewData?.interview?.dynamic_interview_data?.[section.name]?.[field.name];
                                if (field?.name === 'select_reminders') {
                                  let arr = [];
                                  if (Array.isArray(fieldValue)) {
                                    arr = fieldValue;
                                  } else if (fieldValue) {
                                    arr = [fieldValue];
                                  }
                                  return (
                                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 0.5 }}>
                                      {arr.length > 0 ? (
                                        arr.map((v, i) => (
                                          <Chip
                                            key={i}
                                            label={String(v)}
                                            variant="outlined"
                                            size="small"
                                            sx={{ borderRadius: '16px' }}
                                          />
                                        ))
                                      ) : (
                                        <Typography variant="body1" fontWeight="medium">-</Typography>
                                      )}
                                    </Stack>
                                  );
                                }
                                return (
                                  <Typography variant="body1" fontWeight="medium">
                                    {formatFieldValue(field.name, fieldValue)}
                                  </Typography>
                                );
                              })()}
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    </CardContent>
                  </Card>
                </div>
              ))))}
          {/* </CardContent>
          </Card > */}
        </div>
      </Container>



      {/* Menu */}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          elevation: 4,
          sx: {
            borderRadius: '8px',
            minWidth: '200px',
            boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.12)',
          },
        }}
      >
        {!isCancelled && (
          <MenuItem
            onClick={() => navigate(`/dashboard/interviews/edit-interview/${id}`)}
            sx={{
              py: 1.5,
              '&:hover': {
                backgroundColor: 'rgba(25, 118, 210, 0.08)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: '36px' }}>
              <Edit fontSize="small" sx={{ color: 'text.secondary' }} />
            </ListItemIcon>
            <Typography variant="body2">Edit Interview</Typography>
          </MenuItem>
        )}
        {!isCancelled && (
          <MenuItem
            onClick={() => {
              setOpenCancelDialog(true);
              handleMenuClose();
            }}
            sx={{
              py: 1.5,
            }}
          >
            <ListItemIcon sx={{ minWidth: '36px' }}>
              <Cancel fontSize="small" sx={{ color: 'inherit' }}/>
            </ListItemIcon>
            <Typography variant="body2">Cancel Interview</Typography>
          </MenuItem>
        )}
        <MenuItem
          onClick={handleDeleteClickOpen}
          sx={{
            py: 1.5,
            '&:hover': {
              backgroundColor: 'rgba(244, 67, 54, 0.08)',
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: '36px' }}>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          <Typography variant="body2" color="error">
            Delete Interview
          </Typography>
        </MenuItem>
        
      </Menu>

      {/* Delete Dialog */}

      <Dialog
        open={openDeleteModel}
        onClose={handleDeleteClose}
        aria-labelledby="responsive-dialog-title"
        sx={{ '& .MuiDialog-paper': { height: '200px' } }}
      >
        <DialogTitle>{'Delete'}</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to delete this Interview?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose}>Disagree</Button>
          <Button onClick={handleDeleteInterview} autoFocus>
            Agree
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Interview Dialog */}
      <Dialog
        open={openCancelDialog}
        onClose={() => setOpenCancelDialog(false)}
        aria-labelledby="cancel-dialog-title"
        sx={{ '& .MuiDialog-paper': { height: '200px' } }}
      >
        <DialogTitle id="cancel-dialog-title">Cancel Interview</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to cancel this interview?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCancelDialog(false)}>No</Button>
          <Button onClick={() => {
            handleInterviewStatusCancelle();
            setOpenCancelDialog(false);
          }} autoFocus>
            Yes, Cancel
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={declineDialog.open}
        onClose={() => setDeclineDialog({ open: false, data: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ position: 'relative', pr: 5 }}>
          Decline Response
          <IconButton
            aria-label="close"
            onClick={() => setDeclineDialog({ open: false, data: null })}
            sx={{ position: 'absolute', right: 8, top: 8 }}
            size="small"
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ maxHeight: 520, overflowY: 'auto' }}>
          {Array.isArray(declineDialog?.data?.declineInfo) && declineDialog.data.declineInfo.length > 0 ? (
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              {declineDialog.data.declineInfo.map((dr) => (
                <Paper key={dr.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Stack spacing={1}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="subtitle1" fontWeight={600} sx={{ textTransform: 'capitalize' }}>
                          {dr?.actor_type || '—'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {dr?.created_at ? new Date(dr.created_at).toLocaleString() : '—'}
                        </Typography>
                      </Box>
                    </Stack>

                    <Divider />

                    <Box>
                      <Typography variant="body2" color="text.secondary">Reason</Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {dr?.reason || '—'}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="body2" color="text.secondary">Details</Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {dr?.details || '—'}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          ) : (
            <DialogContentText>No decline information available.</DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeclineDialog({ open: false, data: null })}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openFeedbackDialog}
        onClose={() => {
          setOpenFeedbackDialog(false);
          setFeedbackForCandidateId(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Interview Feedback</DialogTitle>
        <DialogContent sx={{ maxHeight: 520, overflowY: 'auto' }}>
          {feedbackDataLoading && (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={24} />
            </Box>
          )}

          {!feedbackDataLoading && Array.isArray(feedbackData) && feedbackData.length > 0 && (
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              {feedbackData.filter((fb) => Number(fb?.candidate) === Number(feedbackForCandidateId)).map((fb) => (
                <Paper key={fb.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Stack spacing={1}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {fb?.interviewer_data?.name || '—'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {fb?.interviewer_data?.email || '—'}
                        </Typography>
                      </Box>
                      <Chip
                        label={fb?.recommend ? 'Selected' : 'Rejected'}
                        color={fb?.recommend ? 'success' : 'error'}
                        size="small"
                        variant="outlined"
                      />
                    </Stack>

                    <Divider />

                    <Stack direction="row" spacing={2} alignItems="center">
                      {fb.reason ? (
                        <Typography variant="body2" color="text.secondary" sx={{ minWidth: 60 }}>
                          {fb.reason}
                        </Typography>
                      ) : (
                        <>
                          <Typography variant="body2" color="text.secondary" sx={{ minWidth: 60 }}>
                            Rating
                          </Typography>
                          <Rating value={Number(fb?.rating) || 0} precision={0.5} readOnly />
                          <Typography variant="caption" color="text.secondary">
                            {Number(fb?.rating) || 0}/5
                          </Typography>
                        </>
                      )}
                    </Stack>

                    <Box>
                      <Typography variant="body2" color="text.secondary">Comments</Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {fb?.comments || '—'}
                      </Typography>
                    </Box>

                    <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'flex-end' }}>
                      Submitted: {fb?.submitted_at ? new Date(fb.submitted_at).toLocaleString() : '—'}
                    </Typography>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}

          {!feedbackDataLoading && (!Array.isArray(feedbackData) || feedbackData.length === 0) && (
            <DialogContentText>No feedback submitted yet.</DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenFeedbackDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
      {/* Reschedule Request Dialog */}
      <Dialog
        open={rescheduleDialog.open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3, p: 1.5 },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 1, position: 'relative', pr: 5 }}>
          📅 Reschedule Request
          <IconButton
            aria-label="close"
            onClick={handleClose}
            sx={{ position: 'absolute', right: 8, top: 8 }}
            size="small"
          >
            <Close fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Review and respond to the candidate's reschedule request.
          </Typography>

          <Divider sx={{ mb: 2 }} />

          <Stack spacing={2}>
            <Box>
              <Typography
                variant="subtitle2"
                color="text.secondary"
                sx={{ display: "flex", alignItems: "center", gap: 1 }}
              >
                {rescheduleDialog?.data?.rescheduleReason?.actor_type === "interviewer" ?
                <Person fontSize="small" />
                : <Person fontSize="small" sx={{ opacity: 0.5 }} />} {rescheduleDialog?.data?.rescheduleReason?.actor_type === "interviewer" ?
                  "Interviewer" : "Candidate"}
                
              </Typography>
              <Typography variant="body1" fontWeight={500}>
                {rescheduleDialog?.data?.name || "—"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {rescheduleDialog?.data?.email || "—"}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Reason
              </Typography>
              <Typography
                variant="body2"
                color="text.primary"
                sx={{
                  backgroundColor: "#f9f9f9",
                  borderRadius: 1,
                  p: 1.2,
                  mt: 0.5,
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
                  <Box component="span" sx={{ color: "text.secondary", mr: 1 }}>Type:</Box>
                  {rescheduleDialog?.data?.rescheduleReason?.reschedule_reason_type || "No reason type provided"}
                </Typography>
                <Typography variant="body2">
                  <Box component="span" sx={{ color: "text.secondary", mr: 1 }}>Message:</Box>
                  {rescheduleDialog?.data?.rescheduleReason?.message || "No reason message provided"}
                </Typography>

              </Typography>
            </Box>

            <Stack direction="row" spacing={4} sx={{ mt: 1 }}>
              <Box>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  <CalendarToday fontSize="small" /> Preferred Date
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {formatDdMmYyyy(rescheduleDialog?.data?.rescheduleReason?.proposed_date)}
                </Typography>
              </Box>

              <Box>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  <AccessTime fontSize="small" /> Preferred Time
                </Typography>
                <Typography variant="body1" fontWeight={500}>
                  {formatHhMmAmPm(rescheduleDialog?.data?.rescheduleReason?.proposed_time)}
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2.5 }}>
          {rescheduleDialog?.data?.status === "Reschedule Requested" && (
            <>
              <Button
                variant="outlined"
                color="error"
                onClick={handleReject}
                disabled={isCancelled}
                sx={{ textTransform: "none", borderRadius: 2 }}
              >
                ✕ Reject
              </Button>
              {rescheduleDialog?.data?.rescheduleReason?.actor_type === "candidate" && (
              <CustomTooltip text="Send an email to the Interviewer to get the re-schedule confirmation"  >
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={handleEmail}
                  disabled={isCancelled}
                  sx={{ textTransform: "none", borderRadius: 2 }}
                >
                  Get Interviewer Confirmation
                </Button>
              </CustomTooltip>
              )}
              <CustomTooltip text="Accept on Interviewer's behalf."  >
                <Button
                  variant="contained"
                  color="success"
                  onClick={handleAccept}
                  disabled={isCancelled}
                  sx={{ textTransform: "none", borderRadius: 2 }}
                >
                  ✓ Accept
                </Button>
              </CustomTooltip>
            </>
          )}
          {rescheduleDialog?.data?.status !== "Reschedule Requested" && (
            <Box
              sx={{
                p: 2,
                borderRadius: 1,
                border: '1px solid',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                width: '100%',
                bgcolor: (() => {
                  switch (rescheduleDialog?.data?.rescheduleReason?.status) {
                    case "approved":
                      return 'rgb(240 253 244)'; // light green
                    case "declined":
                      return 'rgb(254 242 242)'; // light red
                    case "interviewer_email_send":
                      return 'rgb(229 246 253)'; // light blue
                    default:
                      return 'rgb(240 253 244)'; // default light green
                  }
                })(),
                borderColor: (() => {
                  switch (rescheduleDialog?.data?.rescheduleReason?.status) {
                    case "approved":
                      return 'rgb(74 222 128)'; // green
                    case "declined":
                      return 'rgb(248 113 113)'; // red
                    case "interviewer_email_send":
                      return 'rgb(125 211 252)'; // blue
                    default:
                      return 'rgb(209 213 219)'; // default gray
                  }
                })(),
                mt: 2
              }}
            >
              {rescheduleDialog?.data?.rescheduleReason?.status === "approved" && <EventBusyOutlined sx={{ color: 'rgb(34 197 94)' }} /> }
              {rescheduleDialog?.data?.rescheduleReason?.status === "declined" && <EventBusyOutlined sx={{ color: 'rgb(239 68 68)' }} /> }
              {rescheduleDialog?.data?.rescheduleReason?.status === "interviewer_email_send" && <EventBusyOutlined sx={{ color: 'rgb(59 130 246)' }} /> }
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 600,
                    color: (() => {
                      switch (rescheduleDialog?.data?.rescheduleReason?.status) {
                        case "approved":
                          return 'rgb(21 128 61)'; // dark green
                        case "declined":
                          return 'rgb(185 28 28)'; // dark red
                        case "interviewer_email_send":
                          return 'rgb(29 78 216)'; // dark blue
                        default:
                          return 'text.primary';
                      }
                    })()
                  }}
                >
                  {(() => {
                    switch (rescheduleDialog?.data?.rescheduleReason?.status) {
                      case "approved":
                        return "Reschedule Accepted";
                      case "declined":
                        return "Reschedule Declined";
                      case "interviewer_email_send":
                        return "Confirmation Email Sent";
                      default:
                        return "Reschedule Requested";
                    }
                  })()}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.875rem'
                  }}
                >
                  {(() => {
                    switch (rescheduleDialog?.data?.rescheduleReason?.status) {
                      case "approved":
                        return "Interview has been Re-schedule, details has been sent to the interviewer.";
                      case "declined":
                        return "Re-schedule request has been rejected. Emails have been sent to the Interviewer and the Candidate.";
                      case "interviewer_email_send":
                        return "A confirmation email has been sent to the interviewer with the re-scheduled date and time.";
                      default:
                        return "Your reschedule request has been submitted. The interviewer will review your request.";
                    }
                  })()}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
export default PriviewInterview;
