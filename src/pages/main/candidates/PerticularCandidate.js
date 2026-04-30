/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable react-hooks/exhaustive-deps */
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
  TextField,
  FormControl,
  InputLabel,
  Select,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Container,
  Paper,
  Tabs,
  Tab,
  useTheme,
  useMediaQuery,
  AppBar,
  CircularProgress,
  Chip
} from '@mui/material';
import {
  ArrowBack,
  MoreVert,
  Email,
  WhatsApp,
  Edit,
  Delete,
  Assignment,
  VideoCall,
  Work,
  BarChart,
  ExpandMore,
  AttachFile,
  Description,
  TimelineSharp,
  NavigateBefore,
  NavigateNext,
  Analytics,
  Close
} from '@mui/icons-material';
import DoneIcon from '@mui/icons-material/Done';
import DOMPurify from 'dompurify';

import { useNavigate, useParams } from 'react-router-dom';
import { DataGrid } from '@mui/x-data-grid';
import { showToast } from '../../../utils/toast';
import { useAddCandidateDocumentMutation, useAddMultipleCandidateMutation, useDeleteCandidateDocumentMutation, useDeleteCandidateMutation, useGetCandidateDetailsQuery, useHiringStageQuery, useUpdateCandidateStatusMutation } from '../../../redux/services/candidate/CandidateServices';
import { useGetModulesTypesDetailsQuery } from '../../../redux/services/settings/ModuleService';
import AssesmentModal from './AssestmentModal';
import AssignJobModel from '../../../components/Mains/AssignJobModel';
import { useGetJobListQuery } from '../../../redux/services/jobs/JobListService';
import Iconify from '../../../components/Iconify';
import PdfDisplayBE from './pdfView/pdfDisplayBE';
import PDFViewer from './PDFViewer';
import { useGetAllEmailQuery } from '../../../redux/services/settings/EmailTamplateService';
import SendEmailModel from '../../../components/Mains/SendEmailModel';
import Modal from '../../../components/modal/Modal';
import { useGetInterviewListCandidateQuery } from '../../../redux/services/interview/InterviewServices';
import Notes from '../../../components/Notes/Notes';
import CandidateTimeline from './CandidateTimeline';
import HiringStatusCandidate from './HiringStatusCandidate';
import MatchScoreGauge from '../../../components/MatchScoreGauge';
import CustomTooltip from '../../../components/CustomTooltip';
import RJMSAnalysisDialog from '../../../components/RJMSAnalysisDialog';
import { useLazyCheckFeatureAvailabilityQuery } from '../../../redux/services/feature/FeatureService';
import ToDoApp from '../../../components/homePage/ToDoApp';

const PerticularCandidate = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const navigate = useNavigate()
  const { id: candidateId } = useParams();

  const { data: candidateData, refetch, isLoading: iscandidateDataLoading } = useGetCandidateDetailsQuery(+candidateId);
  const [rjmsDialogOpen, setRjmsDialogOpen] = useState(false);
  const pipelineId = candidateData?.data?.job?.[0]?.dynamic_job_data?.['Create Job']?.pipeline?.id;
  const { data: webformData, refetch: webformDataRefetch, isLoading: webformDataLoading } = useGetModulesTypesDetailsQuery("candidate");
  const [updateCandidateStatus, updateCandidateStatusInfo] = useUpdateCandidateStatusMutation()
  const [deleteCandidate, { isLoading, isSuccess }] = useDeleteCandidateMutation();
  const { data: settings, refetch: settingsRefresh } = useHiringStageQuery(pipelineId)
  const { data: jobListData } = useGetJobListQuery();
  const [addApplyCandidate, addApplyCandidateInfo] = useAddMultipleCandidateMutation()
  const [deleteCandidateDocument] = useDeleteCandidateDocumentMutation();
  const [addCandidateDocument] = useAddCandidateDocumentMutation();
  const { data: allEmailsData, refetch: refetchAllEmails } = useGetAllEmailQuery(candidateId, { skip: !candidateId, refetchOnMountOrArgChange: true, });
  const { data: interviewData, refetch: interviewRefetch } = useGetInterviewListCandidateQuery(candidateId)
  const [triggerFeatureCheck, { data: featureData }] = useLazyCheckFeatureAvailabilityQuery();

  // State managementg
  const fileInputRef = useRef(null);
  // console.log(candidateData);

  const [anchorEl, setAnchorEl] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');


  const [anchorElUser, setAnchorElUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [openAssesmentModal, setOpenAssestmentModal] = useState(false)
  const [AssestmentId, setAssestmentId] = useState(null);
  const [modelOpen, setModelOpen] = useState(false);
  const [emailModelOpen, setEmailModelOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(candidateData?.job?.id);
  const [documents, setDocuments] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [documentTypeToDelete, setDocumentTypeToDelete] = useState(null);
  const [pdfDisplayOpen, setPdfDisplayOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const [fileType, setFileType] = useState('');
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const [selectedDocumentType, setSelectedDocumentType] = useState('');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openDeleteModel, setOpenDeleteModel] = useState(false);
  const [timelineSection, setTimelineSection] = useState("none");
  const [hiringRefreshKey, setHiringRefreshKey] = useState(0);

  // Function to format date from '2026-01-07T18:30:00.000Z' to 'dd/mm/yyyy'
  const formatDate = (dateString) => {
    if (!dateString || dateString === '-') return '-';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString; // Return original if invalid date

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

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
      setActiveSection(sectionId); // Update active section when clicked
    }
  };

  useEffect(() => {
    // Set the first section as active when webformData is loaded
    if (webformData?.data?.length > 0) {
      const firstForm = webformData.data[0];
      if (firstForm?.form?.length > 0) {
        const firstSection = firstForm.form[0];
        setActiveSection(firstSection.name);
      }
    }
  }, [webformData]);

  const extractFileName = (url) => {
    if (url) {
      const parts = url?.split('/');
      return parts[parts?.length - 1];
    }
  };

  useEffect(() => {
    // applicantdataRefetch();
    triggerFeatureCheck("file_storage_per_organization");
    refetch();
    webformDataRefetch();
    interviewRefetch();
    settingsRefresh();
  }, []);
  useEffect(() => {
    if (updateCandidateStatusInfo.isError) {
      // console.error("Error updating candidate status:", updateCandidateStatusInfo.error);
      showToast("error", "Unable to update candidate status!")
    }
    if (updateCandidateStatusInfo.isSuccess) {
      showToast("success", "Successfully updated candidate status!")
      refetch()
      // cardRefetch()
      handleCloseUserMenu()
      // Trigger refresh of HiringStatusCandidate timeline
      setHiringRefreshKey((k) => k + 1);
    }
  }, [updateCandidateStatusInfo])

  useEffect(() => {
    if (candidateData?.data) {
      setDocuments([
        { id: 1, type: 'Certificate', url: candidateData.data.certificate, name: extractFileName(candidateData.data.certificate) },
        { id: 2, type: 'Resume', url: candidateData.data.resume, name: extractFileName(candidateData.data.resume) },
        { id: 3, type: 'Cover Letter', url: candidateData.data.cover_letter, name: extractFileName(candidateData.data.cover_letter) },
        ...(candidateData.data?.resume_user && candidateData.data.resume_user !== "null" ?
          [{ id: 4, type: 'View Resume', url: "hello", name: "View Resume" }] : [])
      ].filter(row => row.url));
    }
  }, [candidateData]);


  const handleDeleteConfirm = () => {
    if (documentTypeToDelete !== null) {
      deleteCandidateDocument({ candidate_id: candidateId, document_type: documentTypeToDelete })
        .then(() => {
          showToast("success", "Document deleted successfully!");
          setDocuments((prevDocuments) => prevDocuments.filter(doc => doc.type.toLowerCase().replace(' ', '_') !== documentTypeToDelete));
          refetch();
        })
        .catch(() => {
          showToast("error", "Failed to delete document.");
        });
      handleDeleteDialogClose();
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleCreateInterview = () => {
    navigate('/dashboard/NewInterview', { state: { job: candidateData?.data?.job, candidate: candidateData?.data } });
  };

  const goToCandidateId = (id) => {
    if (!id) return;
    const basePath = window.location.pathname.replace(/\/+\d+$/, '');
    navigate(`${basePath}/${id}`);
  };

  const handleGoToPrevious = () => goToCandidateId(candidateData?.previous_id);
  const handleGoToNext = () => goToCandidateId(candidateData?.next_id);

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleWhatsApp = (number) => {
    console.log("number", number, candidateData?.data?.webform_candidate_data?.['Personal Details']?.mobile);

    window.open(`https://api.whatsapp.com/send?phone=${number}`, '_blank');
    // https://api.whatsapp.com/send?phone=6355826374
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const filteredSettings = settings?.data?.filter(stage =>
    stage.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stage.status.some(status => status.toLowerCase().includes(searchTerm.toLowerCase()))
  );


  const handleChangeCandidateStatus = async (status, stageName) => {

    // hiringStageUpdate();
    await updateCandidateStatus({
      id: candidateId,
      pipeline_stage_status: status,
      pipeline_stage: stageName
    });
    // Optimistically trigger timeline refresh
    setHiringRefreshKey((k) => k + 1);
    handleCloseUserMenu();
  };

  const assignJobModel = () => {
    setModelOpen(true);
  }

  const assignJobModelClosed = () => {
    setModelOpen(false);
    setEmailModelOpen(false);
  };

  const handleDeleteDialogClose = () => {
    setDeleteDialogOpen(false);
    setDocumentTypeToDelete(null);
  };

  const handleOpenPdfDisplay = () => {
    setPdfDisplayOpen(true);
  };

  const handleOpenPdfViewer = (url, fileName) => {
    const fileExtension = fileName.split('.').pop().toLowerCase();
    setPdfUrl(url);
    setFileType(fileExtension);
    setPdfViewerOpen(true);
  };

  const handleDeleteDialogOpen = (documentType) => {
    setDocumentTypeToDelete(documentType);
    setDeleteDialogOpen(true);
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };


  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmail(null);
  };

  const handleMobileCandidateStatusClick = () => {
    // On mobile, anchor the Hiring Status menu to the More (three-dots) button
    // so the anchor element remains mounted after closing the mobile menu.
    setAnchorElUser(anchorEl);
    handleMenuClose(); // Close the main menu after setting the anchor
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];

    if (!selectedDocumentType) {
      showToast("error", "Please select a document type before uploading.");
      return;
    }

    if (file) {

      const formData = new FormData();
      formData.append('candidate_id', candidateId);
      formData.append('document_type', selectedDocumentType);
      formData.append('file', file);

      try {
        await addCandidateDocument(formData);
        showToast("success", "Document uploaded successfully!");
        setSelectedDocumentType('');
        fileInputRef.current.value = '';
        refetch();
      } catch (error) {
        showToast("error", "Failed to upload document.");
      }
    }
  };

  const handleChangeSelectedJob = (e) => setSelectedJob(+e.target.value)

  const handleUpdateSelectedJob = async () => {
    await addApplyCandidate({
      data: [selectedJob],
      id: +candidateId,
    })
    // refetch()
  }

  const handleClosePdfViewer = () => {
    setPdfViewerOpen(false);
  };

  const handleClosePdfDisplay = () => {
    setPdfDisplayOpen(false);
  };

  const handleSubjectClick = (params) => {
    setSelectedEmail(params);
    setIsModalOpen(true);
  };

  const sendEmailhandler = () => {
    setEmailModelOpen(true);
  }

  const handleDelete = async () => {
    await deleteCandidate(candidateId);
    if (isSuccess) {
      showToast("success", "Candidate Deleted Successfully!");
      navigate('/dashboard/candidates');
    }
  };

  const handleDeleteClickOpen = () => {
    setOpenDeleteModel(true);
  };

  const handleDeleteClose = () => {
    setOpenDeleteModel(false);
  };

  const emailColumns = [
    { field: 'date', headerName: 'Date', width: 150 },
    { field: 'from', headerName: 'From', width: 300 },
    { field: 'to', headerName: 'To', width: 300 },
    {
      field: 'subject',
      headerName: 'Subject',
      width: 200,
      renderCell: (params) => (
        <Button
          onClick={() => handleSubjectClick(params.row)}
        >
          {params.value}
        </Button>
      ),
    },
    { field: 'type', headerName: 'Type', width: 100 },
  ];

  const assessmentColumns = [
    {
      field: 'actions', headerName: 'Actions', width: 100, renderCell: (params) => (
        <IconButton onClick={() => {
          setOpenAssestmentModal(true);
          setAssestmentId(params.id);
        }}>
          <Iconify icon="mdi:eye" width={24} height={24} />
        </IconButton>
      )
    },
    { field: 'name', headerName: 'Name', width: 500 },
    {
      field: 'match',
      headerName: 'Match',
      width: 300,
      renderCell: (params) => {
        const value = typeof params.value === 'number' ? params.value : parseFloat(params.value || 0);
        if (Number.isNaN(value)) return 'N/A';
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <MatchScoreGauge value={value} size={40} strokeWidth={6} />
          </Box>
        );
      }
    },
  ];
  const assesmentRows = candidateData?.data?.assessment_data?.map((item, i) => {
    const name = item?.assessment_name || item?.name || 'N/A';
    let percentageValue = null;
    if (Array.isArray(item?.questions)) {
      const summary = item.questions.find((q) => q?.status === 'SUMMARY');
      percentageValue = summary?.weighted_percentage ?? null;
    } else if (Array.isArray(item)) {
      // Fallback shape: item itself is an array containing a SUMMARY entry
      const summary = item.find((q) => q?.status === 'SUMMARY');
      percentageValue = summary?.weighted_percentage ?? null;
    }
    let match = null;
    if (percentageValue != null) {
      match = typeof percentageValue === 'number'
        ? percentageValue
        : parseFloat(percentageValue);
    }
    return {
      id: i,
      name,
      match,
    };
  }) || [];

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
      field: 'job', headerName: 'Job Name', width: 400, renderCell: (params) => (
        <Button onClick={() => navigate(`/dashboard/candidate/jobDetails/${interviewData.list[params.id].dynamic_interview_data?.['Interview Information']?.job?.id}`)}>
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
      job: interviewBasicInfo.job?.name,
      time: interviewSchedule.time,
      duration: interviewSchedule.duration,
      type: interviewBasicInfo.interview_type,
      date: formatDdMmYyyy(interviewSchedule.date),
    }
  }) || [];

  function formatDateRange(startDate, endDate) {
    const startDateFormat = new Date(startDate);
    const endDateFormat = new Date(endDate);
    const startMonthYear = startDateFormat.toLocaleString('default', { month: 'long', year: 'numeric' });
    const endMonthYear = endDateFormat.toLocaleString('default', { month: 'long', year: 'numeric' });
    return `${startMonthYear} - ${endMonthYear}`;
  }
  const getFieldValue = (field, sectionData) => {
    const value = sectionData?.[field.name];

    // If empty/missing
    if (value === undefined || value === null || value === "") return "-";

    // 1. job → show job titles
    if (field.name === "job") {
      const jobs = candidateData?.data?.job ?? [];
      if (!jobs?.length) return "-";

      return jobs
        .map(j => j.dynamic_job_data?.["Create Job"]?.title || "-")
        .join(", ");
    }

    // 2. If value is a single object (new format → {id, name})
    if (typeof value === "object" && !Array.isArray(value)) {
      // picklist object → return name OR "-"
      if ("name" in value) {
        return value.name || "-";
      }
    }

    // 3. If array of objects (subjects, job members, picklists etc.)
    if (Array.isArray(value) && value?.length > 0 && typeof value[0] === "object") {
      return value
        .map(v => v?.name || v?.title || "")
        .filter(Boolean)
        .join(", ") || "-";
    }

    // 4. Skills → array of strings
    if (field.name.includes("skill") && Array.isArray(value)) {
      return [...new Set(value)]
        .map(
          (str) =>
            str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
        )
        .join(", ");
    }

    // 5. Subject → array of strings or objects
    if (field.name.includes("subject") && Array.isArray(value)) {
      return value
        .map(v => (typeof v === "string" ? v : v?.name))
        .filter(Boolean)
        .join(", ");
    }

    // 6. Boolean
    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }

    // 7. Array of strings (old format)
    if (Array.isArray(value)) {
      return value.join(", ");
    }

    // 8. Default return value
    return value || "-";
  };

  const formatEmailBody = (body) => body ? String(body).replace(/\n/g, '<br>') : '';

  const TimelineSection = () => {
    if (timelineSection === "none") return null;

    return (
      <Container maxWidth={false} sx={{ width: '100%' }}>
        <div id="timeline-section">
          <Card elevation={2} sx={{ mb: 3, mt: 1 }}>
            <CardContent>
              <CandidateTimeline candidateId={candidateId} />
            </CardContent>
          </Card>
        </div>
      </Container>
    );
  };

  if (iscandidateDataLoading || webformDataLoading || isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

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
            {/* <Paper elevation={1} sx={{ position: 'sticky', top: 0, zIndex: 10 }}> */}
            <Toolbar>
              <IconButton edge="start" onClick={() => window.history.back()}>
                <ArrowBack />
              </IconButton>
              {/* <IconButton onClick={handleGoToPrevious} disabled={!candidateData?.previous_id}>
                <NavigateBefore />
              </IconButton> */}
              <Box sx={{ flex: 1, ml: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="h5" fontWeight="bold">
                    {candidateData?.data?.webform_candidate_data?.['Personal Details']?.first_name} {candidateData?.data?.webform_candidate_data?.['Personal Details']?.last_name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 'normal' }}>
                    ID: CAN{candidateData?.data?.id}
                  </Typography>
                </Box>
                <Typography variant="body2" color="textSecondary">
                  <Chip color="primary" size="small" label={candidateData?.data?.pipeline_stage_status && `${candidateData?.data?.pipeline_stage_status}`} /> for {candidateData?.data?.job[0]?.dynamic_job_data?.['Create Job']?.title}
                </Typography>
              </Box>

              {(() => {
                // const assessmentArray = Array.isArray(candidateData?.data?.assessment_data)
                //   && Array.isArray(candidateData.data.assessment_data?.[0]?.questions)
                //   ? candidateData.data.assessment_data[0].questions
                //   : null;
                // const summary = assessmentArray
                //   ? assessmentArray.find((e) => e?.status === 'SUMMARY')
                //   : null;
                const rjmsAnalysis = candidateData?.data?.RJMSAnalysis;
                const percentage = rjmsAnalysis && rjmsAnalysis.length > 0 ? rjmsAnalysis[rjmsAnalysis.length - 1]?.result?.rjms : null;
                return (
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    px: 0.5,
                    py: 0.5,
                    bgcolor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: 3,
                    minWidth: 60,
                    mr: 1,
                    cursor: "pointer"
                  }}
                    onClick={() => setRjmsDialogOpen(true)}
                  >
                    <MatchScoreGauge
                      value={typeof percentage === 'number' ? percentage : parseFloat(percentage || 0)}
                      size={isMobile ? 50 : 50}
                      strokeWidth={isMobile ? 6 : 6}
                    />
                  </Box>
                )
              })}


              {/* Action Buttons added here */}
              {!isMobile && (
                <Box sx={{
                  display: 'flex',
                  gap: 2,
                  flexWrap: 'wrap',
                  justifyContent: isMobile ? 'center' : 'flex-end',
                  // mb: 3
                }}>

                  <CustomTooltip text="Resume"  >
                    <span>
                      <IconButton
                        color="info"
                        sx={{
                          bgcolor: '#3366ff',
                          color: 'white',
                          '&:hover': { bgcolor: '#2952cc' }
                        }}
                        onClick={() => {
                          const viewResumeDoc = documents.find(doc => doc.type === 'View Resume');
                          const regularResumeDoc = documents.find(doc => doc.type === 'Resume');

                          if (viewResumeDoc) {
                            handleOpenPdfDisplay(); // Open the PDF display for "View Resume"
                          } else if (regularResumeDoc) {
                            handleOpenPdfViewer(regularResumeDoc.url, regularResumeDoc.name); // Handle regular resume
                          } else {
                            showToast("error", "No resume available for this candidate");
                          }
                        }}
                      // disabled={!documents.some(doc => doc.type === 'Resume')}
                      >
                        {/* <BarChart /> */}
                        <Description />
                      </IconButton>
                    </span>
                  </CustomTooltip>
                  <CustomTooltip text="Send Email"  >
                    <IconButton
                      color="primary"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={sendEmailhandler}
                    >
                      <Email />
                    </IconButton>
                  </CustomTooltip>
                  <CustomTooltip text="Assessment"  >
                    <IconButton
                      color="primary"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={() => setOpenAssestmentModal(true)}
                    >
                      <Assignment />
                    </IconButton>
                  </CustomTooltip>
                  <CustomTooltip text="Schedule Interview"  >
                    <IconButton
                      color="secondary"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={handleCreateInterview}
                    >
                      <VideoCall />
                    </IconButton>
                  </CustomTooltip>
                  <CustomTooltip text="Assign Job"  >
                    <IconButton
                      color="success"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={assignJobModel}
                    >
                      <Work />
                    </IconButton>
                  </CustomTooltip>
                  <CustomTooltip text="WhatsApp"  >
                    <IconButton
                      color="info"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={() => {
                        // const mobile = candidateData?.webform_candidate_data?.['Personal Details']?.mobile;
                        // if (mobile) {
                        handleWhatsApp(candidateData?.data?.webform_candidate_data?.['Personal Details']?.mobile);
                        // }
                      }}
                    // href={`https://wa.me/${candidateData?.mobile}`}
                    >
                      <WhatsApp />
                    </IconButton>
                  </CustomTooltip>
                  <CustomTooltip text="View RJMS Analysis">
                    <IconButton
                      color="primary"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={() => setRjmsDialogOpen(true)}
                    >
                      <Analytics />
                    </IconButton>
                  </CustomTooltip>
                  <RJMSAnalysisDialog
                    open={rjmsDialogOpen}
                    onClose={() => setRjmsDialogOpen(false)}
                    rjmsData={candidateData?.data?.RJMSAnalysis || []}
                  />
                  <CustomTooltip text="Hiring Status">
                    <Button
                      color="info"
                      sx={{
                        bgcolor: '#3366ff',
                        color: 'white',
                        '&:hover': { bgcolor: '#2952cc' }
                      }}
                      onClick={handleOpenUserMenu}
                    >
                      <TimelineSharp /> Hiring Status
                    </Button>
                  </CustomTooltip>

                  {/* <Button
                    variant="contained"
                    startIcon={<WhatsApp />}
                    color="success"
                    href={`https://wa.me/${candidateData?.mobile}`}
                    target="_blank"
                    sx={{
                      textTransform: 'none',
                      display: isMobile ? 'none' : 'flex'
                    }}
                  >
                    Chat on WhatsApp
                  </Button> */}
                </Box>
              )}

              <IconButton onClick={handleMenuOpen}>
                <MoreVert />
              </IconButton>
              {/* <IconButton onClick={handleGoToNext} disabled={!candidateData?.next_id}>
                <NavigateNext />
              </IconButton> */}
            </Toolbar>
          </Paper>
          {/* Navigation Tabs */}
          <Paper elevation={1} sx={{
            p: 2,
            display: "flex",
            flexWrap: {
              xs: 'wrap',   // Mobile (xs, sm)
              md: 'nowrap', // Desktop (md, lg, xl)
            },
            gap: "8px",
            alignItems: "center"
          }}>
            <Box sx={{ display: 'flex', gap: 1, height: "40px" }}>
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
            <HiringStatusCandidate candidateId={candidateId} refreshKey={hiringRefreshKey} />
          </Paper>
          <Paper elevation={1} sx={{ display: timelineSection === "none" ? "block" : "none", mt: 1 }} >
            <Tabs
              value={false} // disable active tab logic
              variant={isMobile ? "scrollable" : "standard"}
              scrollButtons="auto"
              sx={{ borderBottom: 1, borderColor: 'divider' }}
            >
              {webformData?.data?.flatMap((form, formIndex) =>
                form?.form?.map((section, sectionIndex) => (
                  <Tab
                    key={`${formIndex}-${sectionIndex}`}
                    label={section.label}
                    onClick={() => handleScrollToSection(section.label)}
                    sx={{
                      color: activeSection === section.label ? 'primary.main' : 'text.primary',
                      fontWeight: activeSection === section.label ? 'bold' : 'normal',
                      '&:hover': {
                        color: 'primary.main',
                      }
                    }}
                  />
                ))
              )}
              <Tab
                label="Documents"
                onClick={() => handleScrollToSection('documents-section')}
                sx={{
                  color: activeSection === 'documents-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'documents-section' ? 'bold' : 'normal',
                  '&:hover': {
                    color: 'primary.main',
                  }
                }}
              />
              <Tab
                label="Assessments"
                onClick={() => handleScrollToSection('assessment-section')}
                sx={{
                  color: activeSection === 'assessment-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'assessment-section' ? 'bold' : 'normal',
                  '&:hover': {
                    color: 'primary.main',
                  }
                }}
              />
              <Tab
                label="Emails"
                onClick={() => handleScrollToSection('communication-section')}
                sx={{
                  color: activeSection === 'communication-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'communication-section' ? 'bold' : 'normal',
                  '&:hover': {
                    color: 'primary.main',
                  }
                }}
              />
              <Tab
                label="Interviews"
                onClick={() => handleScrollToSection('interviews-section')}
                sx={{
                  color: activeSection === 'interviews-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'interviews-section' ? 'bold' : 'normal',
                  '&:hover': {
                    color: 'primary.main',
                  }
                }}
              />
              <Tab
                label="Notes"
                onClick={() => handleScrollToSection('notes-section')}
                sx={{
                  color: activeSection === 'notes-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'notes-section' ? 'bold' : 'normal',
                  '&:hover': {
                    color: 'primary.main',
                  }
                }}
              />
              <Tab
                label="Todos"
                onClick={() => handleScrollToSection('todos-section')}
                sx={{
                  color: activeSection === 'todos-section' ? 'primary.main' : 'text.primary',
                  fontWeight: activeSection === 'todos-section' ? 'bold' : 'normal',
                  '&:hover': {
                    color: 'primary.main',
                  }
                }}
              />
              <Tab
                label="Associated Jobs"
                onClick={() => {
                  const firstName = candidateData?.data?.webform_candidate_data?.['Personal Details']?.first_name || '';
                  const lastName = candidateData?.data?.webform_candidate_data?.['Personal Details']?.last_name || '';
                  const recordName = encodeURIComponent(`${firstName} ${lastName}`.trim());
                  navigate(`/dashboard/jobs/?module=JobOpenings&candId=${candidateId}&recordName=${recordName}`);
                }}
              />
            </Tabs>
          </Paper>
        </Container>
      </AppBar>

      <Container maxWidth={false} sx={{ px: 2, py: 3, mt: 3, display: timelineSection === "none" ? "block" : "none" }}>

        {webformData?.data?.map((form) =>
          form?.form?.map((section, sectionIndex) => {
            const sectionData = candidateData?.data?.webform_candidate_data?.[section.name];
            if (section.name.includes("Education") || section.name.includes("Experience")) {
              return (
                <div id={section.name} >
                  <Card elevation={2} sx={{ mb: 3 }}>
                    <CardContent>
                      <Typography
                        variant="h6"
                        gutterBottom
                        color="primary"
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        {/* <Work /> {section.name} */}
                        {section.label}
                      </Typography>
                      <Divider sx={{ mb: 2 }} />
                      {Array.isArray(sectionData) && sectionData.map((data, dataIndex) => (
                        // const start_date = data?.start_date || data?.from_date;
                        // const end_date = data?.end_date || data?.to_date;

                        <Accordion key={data.id || dataIndex}>
                          <AccordionSummary expandIcon={<ExpandMore />}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                              <Typography variant="body2" color="textSecondary" sx={{ minWidth: 120 }}>
                                {formatDateRange(data?.start_date || data?.from_date, data?.end_date || data?.to_date)}
                              </Typography>
                              <Typography variant="body1" fontWeight="medium">
                                {data.designation || data.education_degree || '-'} at {
                                  typeof data?.name_of_company === "object" && data?.name_of_company !== null
                                    ? data?.name_of_company?.EmployerName
                                    : data?.name_of_company || data?.school_name
                                }

                              </Typography>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails>
                            <Typography variant="body2" color="textSecondary">
                              {data.job_responsibilities || data.education_specialization || '-'}
                            </Typography>
                          </AccordionDetails>
                        </Accordion>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              );
            }

            // For sections other than Education/Experience
            return (
              <div id={section.name} key={section.id || sectionIndex} >
                <Card elevation={2} sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography
                      variant="h6"
                      gutterBottom
                      color="primary"
                      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                    >
                      {section.label}
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Grid container spacing={3}>
                      {section.fields.map((field, fieldIndex) => {
                        let value = "";
                        if (field.type === "Date") {
                          value = formatDate(getFieldValue(field, sectionData));
                        } else {
                          value = getFieldValue(field, sectionData);
                        }

                        return (
                          <Grid item xs={12} sm={6} md={4} key={fieldIndex}>
                            <Box>
                              <Typography variant="body2" color="textSecondary">
                                {field.label}
                              </Typography>
                              {(() => {
                                if (field.name === 'email' && value !== '-') {
                                  return (
                                    <Typography
                                      variant="body1"
                                      fontWeight="medium"
                                      component="a"
                                      href={`mailto:${value}`}
                                      sx={{
                                        color: 'primary.main',
                                        textDecoration: 'none',
                                        '&:hover': { textDecoration: 'underline' }
                                      }}
                                    >
                                      {value || '-'}
                                    </Typography>
                                  );
                                }

                                if (field.name === 'mobile' && value !== '-') {
                                  return (
                                    <Typography
                                      variant="body1"
                                      fontWeight="medium"
                                      component="a"
                                      href={`tel:${value}`}
                                      sx={{
                                        color: 'primary.main',
                                        textDecoration: 'none',
                                        '&:hover': { textDecoration: 'underline' }
                                      }}
                                    >
                                      {value || '-'}
                                    </Typography>
                                  );
                                }

                                return (
                                  <Typography variant="body1" fontWeight="medium">
                                    {field.type === 'Date' ? formatDate(value) : (value || '-')}
                                  </Typography>
                                );
                              })()}
                            </Box>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </CardContent>
                </Card>
              </div>
            );
          })
        )}

        {/* <div id="overview-section">
          <PersonalDetailsCard />
          <ProfessionalDetailsCard />
          <AddressCard />
        </div> */}

        {/* <div id="experience-section">
          <ExperienceCard />
        </div>

        <div id="education-section">
          <Card>  Education Card  </Card>
        </div> */}

        <div id="documents-section">
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AttachFile /> Attachments
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <FormControl size="small" sx={{ minWidth: 200 }}>
                    <InputLabel>Select Document Type</InputLabel>
                    <Select
                      value={selectedDocumentType}
                      label="Select Document Type"
                      disabled={!featureData?.isAvailable}
                      onChange={(e) => setSelectedDocumentType(e.target.value)}
                    >
                      <MenuItem value="resume">Resume</MenuItem>
                      <MenuItem value="cover_letter">Cover Letter</MenuItem>
                      <MenuItem value="certificate">Certificate</MenuItem>
                    </Select>
                  </FormControl>
                  <Button variant="contained" size="small" onClick={handleButtonClick} disabled={!featureData?.isAvailable}>Choose File</Button>
                  <input
                    type="file"
                    disabled={!featureData?.isAvailable}
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    style={{ display: 'none' }} // Hide the input
                  />
                </Box>
              </Box>

              <Divider sx={{ mb: 2 }} />

              <Box sx={{ height: 200, width: '100%' }}>
                <DataGrid
                  rows={documents}
                  columns={[
                    { field: 'type', headerName: 'Attachment Type', width: 200 },
                    {
                      field: 'view',
                      headerName: 'View',
                      width: 150,
                      renderCell: (params) => (
                        <IconButton
                          onClick={() => {
                            if (params.row.type === 'View Resume') {
                              handleOpenPdfDisplay(); // Open the PDF display for "View Resume"
                            } else {
                              handleOpenPdfViewer(params.row.url, params.row.name); // Handle other document types
                            }
                          }}
                          disabled={params.row.type === 'View Resume' && !candidateData?.data?.resume_data}
                        >
                          <Iconify icon="mdi:eye" width={24} height={24} />
                        </IconButton>
                      ),
                    },
                    { field: 'name', headerName: 'File Name', width: 800 },
                    {
                      field: 'url',
                      headerName: 'Action',
                      width: 200,
                      renderCell: (params) => (
                        <Box sx={{ display: 'flex', gap: '10px' }}>
                          {/* <Button
                            variant="contained"
                            onClick={() => handleDeleteDialogOpen(params.row.type.toLowerCase().replace(' ', '_'))}
                          >
                            Delete
                          </Button> */}
                          {params.row.type !== 'View Resume' && ( // Only render the button if the type is not 'View Resume'
                            <Button
                              variant="contained"
                              onClick={() => handleDeleteDialogOpen(params.row.type.toLowerCase().replace(' ', '_'))}
                            >
                              Delete
                            </Button>
                          )}
                        </Box>
                      ),
                    },
                  ]}
                  pageSize={5}
                  rowsPerPageOptions={[5, 10]}
                  disableSelectionOnClick
                  autoHeight
                  sx={{ border: 'none' }}
                />
              </Box>
            </CardContent>
          </Card>
        </div>
        <div id="assessment-section">
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Assignment /> Assessments
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Box sx={{ height: 300, width: '100%' }}>
                <DataGrid
                  rows={assesmentRows}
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
        {(['pdf', 'docx', 'doc', 'jpg', 'jpeg', 'png', 'gif', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv'].includes(fileType)) ? (
          <PDFViewer open={pdfViewerOpen} onClose={handleClosePdfViewer} fileUrl={pdfUrl} fileType={fileType} />
        ) : (
          <PdfDisplayBE
            pdfDisplayOpen={pdfDisplayOpen}
            resumeData={candidateData?.data?.resume_data}
            resumeUser={candidateData?.data?.resume_user}
            onClose={handleClosePdfDisplay}
          />
        )}

        <div id="communication-section">
          <Card elevation={2} sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Email /> Emails
                </Typography>
                <Button variant="contained" size="small" onClick={sendEmailhandler}>
                  Send Email
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              <Box sx={{ height: 300, width: '100%' }}>
                <DataGrid
                  rows={
                    allEmailsData
                      ? [
                        ...(Array.isArray(allEmailsData.received_emails) ? allEmailsData.received_emails : []),
                        ...(Array.isArray(allEmailsData.sent_emails) ? allEmailsData.sent_emails : [])
                      ].map((email, index) => {
                        const isReceived = Array.isArray(allEmailsData.received_emails) && allEmailsData.received_emails.includes(email);
                        return {
                          id: index,
                          date: email.date,
                          from: email.from,
                          to: email.to,
                          subject: email.subject,
                          type: isReceived ? 'Received' : 'Sent',
                          body: email.body,
                        };
                      })
                      : []
                  }
                  columns={emailColumns}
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

        <div id="interviews-section">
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

        <div id="notes-section">
          <Notes candidateId={candidateId} />
        </div>

        <div id="todos-section">
          <ToDoApp candidateId={candidateId} />
        </div>

      </Container>

      <TimelineSection />

      {/* Floating WhatsApp Button for Mobile */}
      {/* {isMobile && (
        <Fab
          color="success"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          href={`https://wa.me/${candidateData?.mobile}`}
          target="_blank"
        >
          <WhatsApp />
        </Fab>
      )} */}

      {/* Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {isMobile && (
          <>
            <MenuItem onClick={() => {
              const viewResumeDoc = documents.find(doc => doc.type === 'View Resume');
              const regularResumeDoc = documents.find(doc => doc.type === 'Resume');

              if (viewResumeDoc) {
                handleOpenPdfDisplay(); // Open the PDF display for "View Resume"
              } else if (regularResumeDoc) {
                handleOpenPdfViewer(regularResumeDoc.url, regularResumeDoc.name); // Handle regular resume
              } else {
                showToast("error", "No resume available for this candidate");
              }
            }}>
              <ListItemIcon>
                <Description fontSize="small" />
              </ListItemIcon>
              View Resume
            </MenuItem>
            <MenuItem onClick={() => { setOpenAssestmentModal(true) }}>
              <ListItemIcon>
                <Assignment fontSize="small" />
              </ListItemIcon>
              View Assessment
            </MenuItem>
            <MenuItem onClick={() => { handleCreateInterview() }}>
              <ListItemIcon>
                <VideoCall fontSize="small" />
              </ListItemIcon>
              Schedule Interview
            </MenuItem>
            <MenuItem onClick={() => { assignJobModel() }}>
              <ListItemIcon>
                <Work fontSize="small" />
              </ListItemIcon>
              Assign Job
            </MenuItem>
            <MenuItem onClick={(event) => { handleMobileCandidateStatusClick(event) }}>
              <ListItemIcon>
                <BarChart fontSize="small" />
              </ListItemIcon>
              Hiring Status
            </MenuItem>
            <MenuItem onClick={() => { handleWhatsApp(candidateData?.data?.webform_candidate_data?.['Personal Details']?.mobile) }}>
              <ListItemIcon>
                <WhatsApp fontSize="small" />
              </ListItemIcon>
              Chat on WhatsApp
            </MenuItem>
          </>
        )}
        <MenuItem onClick={sendEmailhandler}>
          <ListItemIcon>
            <Email fontSize="small" />
          </ListItemIcon>
          Send Email
        </MenuItem>
        <MenuItem onClick={() => navigate(`/dashboard/candidates/edit-candidate/${candidateData?.data.id}`)}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          Edit Candidate
        </MenuItem>
        <MenuItem onClick={handleDeleteClickOpen}>
          <ListItemIcon>
            <Delete fontSize="small" />
          </ListItemIcon>
          Delete Candidate
        </MenuItem>
      </Menu>

      {/* Hiring Status Menu (shared for desktop and mobile) */}
      <Menu
        id="menu-appbar"
        anchorEl={anchorElUser}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={Boolean(anchorElUser)}
        onClose={handleCloseUserMenu}
        PaperProps={{
          style: {
            maxHeight: '310px',
            overflowY: 'auto',
            minWidth: '300px',
          },
        }}
        sx={{
          '& .MuiPaper-root': {
            marginTop: '8px',
          }
        }}
      >
        <Box sx={{
          position: 'sticky',
          top: 0,
          backgroundColor: 'white',
          zIndex: 1,
          padding: '0px 8px 8px 8px',
          borderBottom: '1px solid #e0e0e0'
        }}>
          <TextField
            placeholder="Search"
            value={searchTerm}
            onChange={handleSearchChange}
            fullWidth
            variant="outlined"
            size="small"
            sx={{
              backgroundColor: 'white',
            }}
          />
        </Box>
        <Box sx={{ maxHeight: '244px', overflowY: 'auto' }}>
          {filteredSettings?.length > 0 ? (
            filteredSettings.map((stage) => (
              <div key={stage?.id}>
                <MenuItem disabled>
                  <h4>{stage?.name}</h4>
                </MenuItem>
                {stage?.status?.map((status) => (
                  <MenuItem key={status} onClick={() => handleChangeCandidateStatus(status, stage.name)}>
                    <Typography textAlign="center">{status}</Typography>
                    <Typography sx={{ paddingLeft: '10px' }}>
                      {candidateData?.data.pipeline_stage_status === status && (
                        <span style={{ color: 'green', marginLeft: '5px' }}><DoneIcon /></span>
                      )}
                    </Typography>
                  </MenuItem>
                ))}
              </div>
            ))
          ) : (
            <MenuItem disabled>
              <Typography textAlign="center" color="textSecondary">
                No records available
              </Typography>
            </MenuItem>
          )}
        </Box>
      </Menu>

      {/* Delete Dialog */}
      {/* <Dialog open={deleteDialogOpen} onClose={() => setOpenDeleteDialog(false)}>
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
      </Dialog> */}


      <Dialog
        open={openDeleteModel}
        onClose={handleDeleteClose}
        aria-labelledby="responsive-dialog-title"
        sx={{ '& .MuiDialog-paper': { height: '200px' } }}
      >
        <DialogTitle>{'Delete'}</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to delete this candidate?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose}>Disagree</Button>
          <Button onClick={handleDelete} autoFocus>
            Agree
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

      <AssesmentModal
        open={openAssesmentModal}
        data={candidateData?.data?.assessment_data}
        id={AssestmentId}
        handleClose={() => {
          setOpenAssestmentModal(false);
        }}
      />


      <AssignJobModel
        open={modelOpen}
        handleClose={assignJobModelClosed}
        jobs={jobListData}
        value={selectedJob}
        handleChange={handleChangeSelectedJob}
        handleSubmit={handleUpdateSelectedJob}
        name="Job"
      />
      <SendEmailModel open={emailModelOpen} handleClose={() => assignJobModelClosed()} candidateData={candidateData} interviewId={interviewData?.list?.[0]?.id} />
      <Dialog
        open={isModalOpen}
        onClose={handleCloseModal}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            p: 4,
            bgcolor: 'background.paper',
            width: { xs: '90%', sm: '80%', md: 600 },
            minWidth: { xs: '90%', sm: 400 },
            maxHeight: '80vh', // Limit height for scrolling
            overflowY: 'auto', // Enable vertical scrolling
            boxShadow: 24,
            borderRadius: 2,
            outline: 'none',
          }}
        >
          <IconButton
            onClick={handleCloseModal}
            sx={{ position: 'absolute', top: -8, right: -8, color: 'text.secondary' }}
          >
            <Close />
          </IconButton>

          {selectedEmail && (
            <Box sx={{ position: 'relative' }}>
              <Typography variant="h6" gutterBottom sx={{ borderBottom: '1px solid #eee', pb: 1, mb: 2, pr: 4 }}>
                {selectedEmail.subject}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>
                <strong>From:</strong> {selectedEmail.from}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>
                <strong>To:</strong> {selectedEmail.to}
              </Typography>
              {selectedEmail.date && (
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                  <strong>Date:</strong> {new Date(selectedEmail.date).toLocaleString()}
                </Typography>
              )}
              <Box
                sx={{ marginTop: 2, p: 2, bgcolor: '#f9f9f9', borderRadius: 1, border: '1px solid #eee' }}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(formatEmailBody(selectedEmail.subject)) }}
              />
              <Box
                sx={{ marginTop: 2, p: 2, bgcolor: '#f9f9f9', borderRadius: 1, border: '1px solid #eee' }}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(formatEmailBody(selectedEmail.body)) }}
              />
            </Box>
          )}
        </Box>
      </Dialog>
    </Box >
  );
};

export default PerticularCandidate;