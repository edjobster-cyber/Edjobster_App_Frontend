import React, { useState, useEffect, useMemo } from 'react';
import MUIDataTable from 'mui-datatables';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
// material
import { Card, Stack, Button, Container, Typography, ListItemIcon, Grid, DialogContent, TableContainer, TextField, Autocomplete, Box, ToggleButtonGroup, ToggleButton, Chip, CircularProgress, Dialog, IconButton } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import DialogActions from '@mui/material/DialogActions';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import useMediaQuery from '@mui/material/useMediaQuery';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { Info } from '@mui/icons-material';
// components
import Page from '../../../components/Page';
import Iconify from '../../../components/Iconify';
import { showToast } from '../../../utils/toast';
import {
  useGetCandidateListQuery,
  useDeleteCandidateMutation,
  useAddAssignJobToCandidatesMutation
} from '../../../redux/services/candidate/CandidateServices';
import { useGetJobCandidatesQuery, useGetJobListQuery } from '../../../redux/services/jobs/JobListService';
import ConfirmationDialog from '../ConfirmationDialog';
import { useGetJobAssociatePipelineStageQuery } from '../../../redux/services/settings/StageService';
import SendEmailModelBulk from '../../../components/Mains/SendEmailModelBulk';
import SubHeader from '../../../components/header/SubHeader';
import DataTableOptions from '../../../components/DataTableOptions/DataTableOptions';
import edjobster09 from "../../../assets/images/edjobster09.png"
import MatchScoreGauge from '../../../components/MatchScoreGauge';
import CustomTooltip from '../../../components/CustomTooltip';
import AssesmentModal from './AssestmentModal';
// import Tooltip from '@mui/material/Tooltip';

const Candidates = () => {
  const [openAssessment, setOpenAssessment] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const handleOpenAssessment = (candidate) => {    
    setSelectedCandidate(candidate);
    setOpenAssessment(true);
  };

  const handleCloseAssessment = () => {
    setOpenAssessment(false);
    setSelectedCandidate(null);
  };
  const navigate = useNavigate();
  const location = useLocation();
  const [id, setId] = useState(location.state?.ids || null);
  const [status, setStatus] = useState(location.state?.status || null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [deleteJobId] = useState()
  const { data = [], refetch, isFetching } = useGetCandidateListQuery(undefined, {
    skip: !!id,   // ⬅️ Skip global list when job id exists
  });

  // console.log('Raw API Data:', data);  // Log raw API data
  const [currentIndex, setCurrentIndex] = useState(null);
  const [deleteJob, deleteJobInfo] = useDeleteCandidateMutation();
  const [dataList, setDataList] = useState(data?.list || data)


  const safeRefetch = () => {
    if (id && refetchCandidates) {
      return refetchCandidates();
    }

    if (!id && refetch) {
      return refetch();
    }
  };


  // Transform candidate data for table display
  const transformCandidateData = (data) => {
    if (!data || !Array.isArray(data)) return [];

    return data.map(candidate => {
      const webformData = candidate?.webform_candidate_data || {};
      const personalDetails = webformData['Personal Details'] || {};
      const professionalDetails = webformData['Professional Details'] || {};
      const addressData = webformData.Address || {};

      // Calculate assessment summary percentage if available
      let matchScorePercentage = null;
      const assessmentArray = candidate?.assessment_data[0]?.questions;
      if (Array.isArray(assessmentArray)) {
        const summaryEntry = assessmentArray.find((e) => e?.status === 'SUMMARY');
        if (summaryEntry?.weighted_percentage !== undefined && summaryEntry?.weighted_percentage !== null) {
          matchScorePercentage = typeof summaryEntry.weighted_percentage === 'number'
            ? summaryEntry.weighted_percentage
            : parseFloat(summaryEntry.weighted_percentage);
        }
      }

      return {
        id: candidate.id,
        first_name: personalDetails?.first_name || candidate?.first_name,
        last_name: personalDetails?.last_name || candidate?.last_name,
        middle_name: personalDetails?.middle_name || candidate?.middle_name,
        email: personalDetails?.email || candidate?.email,
        mobile: personalDetails?.mobile || candidate?.mobile,
        gender: personalDetails?.gender || candidate?.gender,
        marital_status: personalDetails?.marital_status || candidate?.marital_status,
        date_of_birth: personalDetails?.date_of_birth || candidate?.date_of_birth,
        age: personalDetails?.age || candidate?.age,
        alternate_email: personalDetails?.alternate_email || candidate?.alternate_email,
        alternate_mobile: personalDetails?.alternate_mobile || candidate?.alternate_mobile,

        // Professional Details
        current_job_title: professionalDetails?.current_job_title || candidate?.current_job_title,
        current_employer: professionalDetails?.current_employer || candidate?.current_employer,
        exp_years: professionalDetails?.exp_years || candidate?.exp_years,
        highest_qualification: professionalDetails?.highest_qualification || candidate?.highest_qualification,
        curriculum_board: professionalDetails?.curriculum_board || candidate?.curriculum_board,
        fun_area: professionalDetails?.functional_area || candidate?.fun_area,
        professional_degree: professionalDetails?.degrees || candidate?.professional_degree,
        professional_start_date: professionalDetails?.professional_start_date || candidate?.professional_start_date,
        professional_end_date: professionalDetails?.professional_end_date || candidate?.professional_end_date,
        notice_period: professionalDetails?.notice_period || candidate?.notice_period,
        current_salary: professionalDetails?.current_salary || candidate?.current_salary,
        expected_salary: professionalDetails?.expected_salary || candidate?.expected_salary,
        salary_currency: professionalDetails?.salary_currency || candidate?.salary_currency,
        currently_working: professionalDetails?.currently_working || candidate?.currently_working,
        professional_certificate: professionalDetails?.professional_certificate || candidate?.professional_certificate,
        subject: professionalDetails?.subject || candidate?.subjects,

        // Address Details
        country: addressData?.country?.name || candidate?.country?.name || candidate?.country__name,
        state: addressData?.state?.name || candidate?.state?.name || candidate?.state__name,
        city: addressData?.city?.name || candidate?.city?.name || candidate?.city__name,
        pincode: addressData?.pincode || candidate?.pincode,
        street: addressData?.street || candidate?.street,

        // Job and Pipeline
        job: candidate.job || [],
        job_titles: candidate.job && Array.isArray(candidate.job)
          ? candidate.job
            .map(job => job?.dynamic_job_data?.['Create Job']?.title)
            .filter(title => title && title.trim() !== '')
            .join(', ')
          : '',
        pipeline_stage: candidate.pipeline_stage || candidate.pipeline_stage__name,
        pipeline_stage_status: candidate.pipeline_stage_status || candidate.pipeline_stage_status,
        source: candidate.source || 'Add By User',

        // Other fields
        created: candidate.created,
        updated: candidate.updated,
        resume: candidate.resume,
        webform_id: candidate.webform_id,
        match_score_percentage: matchScorePercentage,

        RJMS: candidate?.RJMSAnalysis,

        // Keep the original candidate object for reference
        originalCandidate: candidate
      };
    });
  };

  // Transform the data for the table
  const transformedData = useMemo(() => {
    const result = transformCandidateData(dataList);
    // console.log('Transformed Data:', result);  // Log transformed data
    return result;
  }, [dataList]);

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [openJobAssignDialog, setOpenJobAssignDialog] = useState(false);
  const [selectedJobForAssign, setSelectedJobForAssign] = useState('');
  const [selectedCandidateStatus, setSelectedCandidateStatus] = useState('');
  const [candidateComment, setCandidateComment] = useState('');
  const [emailModelOpen, setemailModelOpen] = useState(false)
  const [selectedCandidateIds, setSelectedCandidateIds] = useState([])
  const [activeTab, setActiveTab] = useState(status || 'All');

  const { data: jobListData, refetch: jobListDataRefetch } = useGetJobListQuery();
  const { data: pipelineStageData, refetch: pipelineStageDataRefresh } = useGetJobAssociatePipelineStageQuery();
  const [addAssignJobToCandidates] = useAddAssignJobToCandidatesMutation();
  const [columnVisibility] = useState(() => {
    const savedVisibility = localStorage.getItem('columnVisibilityCandidate');
    return savedVisibility ? JSON.parse(savedVisibility) : {
      view: true,
      id: false,
      first_name: true,
      job: true,
      updated: true,
      pipeline_stage_status: true,
      source: true,
      mobile: true,
      country: true,
      gender: true,
      email: true,
      marital_status: true,
      current_job_title: true,
      exp_years: true,
      highest_qualification: true,
      curriculum_board: true,
      fun_area: true,
      professional_degree: true,
      professional_start_date: true,
      professional_end_date: true,
      notice_period: true,
      state: true,
      city: true,
      subjects: true,
      action: true,
    };
  });
  const { data: candidateData, refetch: refetchCandidates, isFetching: isCandidatesLoading } = useGetJobCandidatesQuery(
    id ? +id : null,
    {
      skip: !id,
      // Don't show loading state on initial load if we have cached data
      refetchOnMountOrArgChange: true
    }
  );

  // Add a new state for the minimum loading time
  const [minLoadingTimePassed, setMinLoadingTimePassed] = useState(false);

  // Add this useEffect to handle the 10-second timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinLoadingTimePassed(true);
    }, 10000); // 10 seconds

    return () => clearTimeout(timer);
  }, []);

  // Update the showLoading condition to check both the minimum time and loading states
  const showLoading = (isCandidatesLoading || !minLoadingTimePassed) && isFetching;
  // Show loading state only when there's no cached data and we're fetching
  // const showLoading = isCandidatesLoading && isFetching;

  useEffect(() => {
    if (id && candidateData) {
      // If job filter is active → show only filtered candidates
      setDataList(candidateData?.list || candidateData);
    } else if (data) {
      // Otherwise show all candidates
      setDataList(data?.list || data);
    }
  }, [id, data, candidateData]);


  useEffect(() => {
    if (status && id) {
      setActiveTab(status);
    }
    else {
      setActiveTab("All")
    }
  }, [status, id]);
  const pipelineTabCounts = useMemo(() => {
    const counts = {
      All: Array.isArray(transformedData) ? transformedData.length : 0,
      Screening: 0,
      Shortlisted: 0,
      Interviews: 0,
      Offered: 0,
      Hired: 0,
      Onboarded: 0,
    };
    if (Array.isArray(transformedData)) {
      transformedData.forEach((c) => {
        const stage = String(c.pipeline_stage || '').trim();
        const norm = stage === 'Interview' ? 'Interviews' : stage;
        if (norm in counts) counts[norm] += 1;
      });
    }
    return counts;
  }, [transformedData]);

  const filteredTransformedData = useMemo(() => {
    if (activeTab === 'All') return transformedData;
    const tabKey = activeTab === 'Interviews' ? 'Interview' : activeTab;
    return (transformedData || []).filter((c) => String(c.pipeline_stage || '').replace(/ /g, '') === String(tabKey).replace(/ /g, ''));
  }, [transformedData, activeTab]);

  const onDeleteHandler = async (deleteId) => {
    setOpen(false);
    setCurrentIndex(deleteId);
    await deleteJob(deleteId);
    await safeRefetch();
  };

  const [open, setOpen] = React.useState(false);

  const handleClosee = () => {
    setOpen(false);
  };

  useEffect(() => {
    const fetchData = async () => {
      await safeRefetch();
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (deleteJobInfo.isSuccess) {
      showToast('success', deleteJobInfo.data.msg);
      deleteJobInfo.reset();
      safeRefetch();
    }
    if (deleteJobInfo.isError) {
      showToast('error', deleteJobInfo.error.data.msg);
      deleteJobInfo.reset();
      safeRefetch();
    }
  }, [deleteJobInfo, id]);

  useEffect(() => {
    if (id && status) {
      refetchCandidates();
    }
  }, [refetchCandidates, id, status]);

  useEffect(() => {
    // Save column visibility to local storage whenever it changes
    localStorage.setItem('columnVisibilityCandidate', JSON.stringify(columnVisibility));
  }, [columnVisibility]);

  const hasData = Array.isArray(dataList) && dataList.length > 0;

  const columns = !hasData ? [] : [

    {
      name: 'id',
      label: 'ID',
      options: {
        filter: true,
        sort: false,
        display: columnVisibility.id,
        setCellProps: () => ({ 'data-label': 'ID' }),
      },
    },
    {
      name: 'first_name',
      label: 'Candidate Name',
      options: {
        display: columnVisibility.first_name,
        filter: true,
        sort: false,
        sticky: 'left',
        viewColumns: false,
        setCellProps: () => {
          if (!isMobile) {
            return {
              'data-label': 'Candidate Name',
              style: {
                position: 'sticky',
                left: '48px',
                zIndex: 101,
                backgroundColor: '#fff',
                minWidth: '150px',
                boxShadow: 'inset -1px 0 0 rgba(0,0,0,0.14), 2px 0 4px rgba(0,0,0,0.08)'
              }
            }
          }
          return {
            'data-label': 'Candidate Name'
          }
        },
        setCellHeaderProps: () => {
          if (!isMobile) {
            return {
              style: {
                position: 'sticky',
                left: '48px',
                zIndex: 102,
                backgroundColor: '#fff',
                minWidth: '150px',
                boxShadow: 'inset -1px 0 0 rgba(0,0,0,0.14), 2px 0 4px rgba(0,0,0,0.08)'
              }
            }
          }
        },
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return (
            <Button
              sx={{
                color: 'primary',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: 'transparent',
                },
              }}
              onClick={() => {
                if (candidate?.id) {
                  navigate(`/dashboard/candidate/perticularCandidate/${candidate.id}`);
                }
              }}
              color="primary"
            >
              {candidate.first_name} {candidate.middle_name} {candidate.last_name}
            </Button>
          );
        },
      },
    },
    {
      name: 'job_titles',
      label: 'Associated Job',
      options: {
        display: columnVisibility.job,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Associated Job' }),
        customBodyRender: (value) => value || '',
        customBodyRenderLite: (dataIndex) => {
          if (id) {
            const candidate = transformedData[0]?.job?.find(job => job.id === id)?.dynamic_job_data?.["Create Job"]?.title
            return candidate || '';
          }
          const candidate = transformedData[dataIndex];
          return candidate.job_titles || '';
        },
      },
    },
    {
      name: 'updated',
      label: 'Modified date and time',
      options: {
        display: columnVisibility.updated,
        filter: true,
        sort: true,
        // sortDirection: 'desc',
        setCellProps: () => ({ 'data-label': 'Modified date and time' }),
        customBodyRender: (value) => {
          if (value) {
            const date = new Date(value);
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            const formattedDate = `${day}/${month}/${year} ${date.toLocaleTimeString()}`;
            return <div>{formattedDate}</div>;
          }
          return <div>N/A</div>;
        },
      },
    },
    {
      name: 'pipeline_stage_status',
      label: 'Status',
      options: {
        display: columnVisibility.pipeline_stage_status,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Status' }),

      },
    },
    {
      name: 'source',
      label: 'Sourced from',
      options: {
        display: columnVisibility.source,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Sourced from' }),

        customBodyRender: (value) => (
          <span>{value || 'Add By User'}</span>
        ),
      },
    },
    {
      name: 'RJMS',
      label: (
        <span>
          Match Score
          <CustomTooltip text="This score represents the match percentage between the candidate's profile and the job requirements." arrow>
            <IconButton size="small" sx={{ p: 0, ml: 0.5, verticalAlign: 'middle' }}>
              <Info fontSize="small" color="action" />
            </IconButton>
          </CustomTooltip>
        </span>
      ),
      options: {
        display: true,
        filter: false,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Match Score' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          const rjmsData = candidate?.RJMS;
          const value = rjmsData?.length > 0 ? rjmsData[rjmsData.length - 1]?.result?.rjms : null;
          const JobTitle = rjmsData?.length > 0 ? rjmsData[rjmsData.length - 1]?.job_title : null;

          if (value === null || value === undefined || Number.isNaN(value)) return '';
          
          let statusIcon = '';
          if (value <= 10) {
            statusIcon = '✅';
          } else if (value <= 20) {
            statusIcon = '⚠️';
          } else {
            statusIcon = '🚩';
          }
          
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', px: 0.5, py: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, px: 0.5, py: 0.5 }}>
              <CustomTooltip text={JobTitle}>
              {/* <span style={{ fontSize: '1.2rem' }}>{statusIcon}</span> */}
                {/* <MatchScoreGauge value={value} size={50} strokeWidth={6} label={''} /> */}
              </CustomTooltip>
            </Box>
              <CustomTooltip text={candidate.job_titles || 'No job title'}  >
                <Button
                  onClick={() => handleOpenAssessment(candidate)}
                  sx={{backgroundColor:"transparent",border:"None"}}
                >
                  <MatchScoreGauge value={value} size={50} strokeWidth={6} label={''} />
                </Button>
              </CustomTooltip>
            </Box>
          );
        },
      },
    },
    // {
    //   name: 'match_score_percentage',
    //   label: 'Match Score',
    //   options: {
    //     display: true,
    //     filter: false,
    //     sort: true,
    //     setCellProps: () => ({ 'data-label': 'Match Score' }),
    //     customBodyRenderLite: (dataIndex) => {
    //       const candidate = transformedData[dataIndex];
    //       const value = candidate?.match_score_percentage;
    //       if (value === null || value === undefined || Number.isNaN(value)) return '';
    //       return (
    //         <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', px: 0.5, py: 0.5 }}>
    //           <CustomTooltip text={candidate.job_titles || 'No job title'}  >
    //             <Button
    //               onClick={() => handleOpenAssessment(candidate)}
    //               sx={{backgroundColor:"transparent",border:"None"}}
    //             >
    //               <MatchScoreGauge value={value} size={50} strokeWidth={6} label={''} />
    //             </Button>
    //           </CustomTooltip>
    //         </Box>
    //       );
    //     },
    //   },
    // },
    {
      name: 'mobile',
      label: 'Phone',
      options: {
        display: columnVisibility.mobile,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Phone' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return candidate.mobile;
        },
      },
    },
    {
      name: 'country',
      label: 'Country',
      options: {
        display: columnVisibility.country,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Country' }),
        customBodyRender: (value, metaData) => {
          const candidate = transformedData[metaData.rowIndex];
          return candidate.country || '';
        },
      },
    },
    {
      name: 'gender',
      label: 'Gender',
      options: {
        display: columnVisibility.gender,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Gender' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return candidate.gender;
        },
      },
    },
    {
      name: 'email',
      label: 'Email',
      options: {
        display: columnVisibility.email,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Email' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return candidate.email;
        },
      },
    },
    {
      name: 'marital_status',
      label: 'Marital Status',
      options: {
        display: columnVisibility.marital_status,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Marital Status' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return candidate.marital_status;
        },
      },
    },
    {
      name: 'current_job_title',
      label: 'Current Job title',
      options: {
        display: columnVisibility.current_job_title,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Current Job title' }),
        customBodyRender: (value, metaData) => {
          const candidate = transformedData[metaData.rowIndex];
          return candidate.current_job_title || '';
        },
      },
    },
    {
      name: 'exp_years',
      label: 'Years of Experience',
      options: {
        display: columnVisibility.exp_years,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Years of Experience' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return candidate.exp_years;
        },
      },
    },
    {
      name: 'highest_qualification',
      label: 'Highest Qualification',
      options: {
        display: columnVisibility.highest_qualification,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Highest Qualification' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return candidate.highest_qualification;
        },
      },
    },
    {
      name: 'curriculum_board',
      label: 'Curriculum Board',
      options: {
        display: columnVisibility.curriculum_board,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Curriculum Board' }),
        customBodyRender: (value, metaData) => {
          const candidate = transformedData[metaData.rowIndex];
          return candidate.curriculum_board || '';
        },
      },
    },
    {
      name: 'fun_area',
      label: 'Functional area',
      options: {
        display: columnVisibility.fun_area,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Functional area' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return candidate.functional_area;
        },
      },
    },
    {
      name: 'professional_degree',
      label: 'Professional Degree',
      options: {
        display: columnVisibility.professional_degree,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Professional Degree' }),
        customBodyRender: (value, metaData) => {
          const candidate = transformedData[metaData.rowIndex];
          return candidate.professional_degree || '';
        },
      },
    },
    {
      name: 'professional_start_date',
      label: 'Professional Start_date',
      options: {
        display: columnVisibility.professional_start_date,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Professional Start_date' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return candidate.professional_start_date;
        },
      },
    },
    {
      name: 'professional_end_date',
      label: 'Professional End_date',
      options: {
        display: columnVisibility.professional_end_date,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Professional End_date' }),
        customBodyRenderLite: (dataIndex) => {
          const candidate = transformedData[dataIndex];
          return candidate.professional_end_date;
        },
      },
    },
    {
      name: 'notice_period',
      label: 'Notice Period',
      options: {
        display: columnVisibility.notice_period,
        filter: true,
        setCellProps: () => ({ 'data-label': 'Notice Period' }),
        customBodyRender: (value, metaData) => {
          const candidate = transformedData[metaData.rowIndex];
          return candidate.notice_period || '';
        },
      },
    },
    {
      name: 'state',
      label: 'State',
      options: {
        filter: true,
        display: columnVisibility.state,
        setCellProps: () => ({ 'data-label': 'State' }),
        customBodyRender: (value, metaData) => {
          const candidate = transformedData[metaData.rowIndex];
          return candidate.state || '';
        },
      },
    },
    {
      name: 'city',
      label: 'City',
      options: {
        filter: true,
        display: columnVisibility.city,
        setCellProps: () => ({ 'data-label': 'City' }),
        customBodyRender: (value, metaData) => {
          const candidate = transformedData[metaData.rowIndex];
          return candidate.city || '';
        },
      },
    },
    {
      name: 'subjects',
      label: 'Subjects',
      options: {
        filter: true,
        display: columnVisibility.subjects,
        setCellProps: () => ({ 'data-label': 'Subjects' }),
        customBodyRender: (value, metaData) => {
          const candidate = transformedData[metaData.rowIndex];
          const subjects = candidate.subject;

          if (Array.isArray(subjects)) {
            if (typeof subjects[0] === 'object' && subjects[0] !== null && 'name' in subjects[0]) {
              return subjects.map(subject => subject?.name).join(', ');
            }
            return subjects.join(', ');
          }
          return '';
        },
      },
    },
    {
      name: 'action',
      label: 'Action',
      options: {
        display: columnVisibility.action,
        filter: false,
        sort: false,
        // setCellProps: () => ({ 'data-label': 'Action' }),
        setCellProps: () => {
          if (!isMobile) {
            return {
              'data-label': 'Action',
              style: {
                position: 'sticky',
                right: '0px',
                zIndex: 101,
                backgroundColor: '#fff',
                width: '60px',
                minWidth: '60px',
                maxWidth: '60px',
                boxShadow: 'inset 1px 0 0 rgba(0,0,0,0.14)'
              }
            };
          }
          return { 'data-label': 'Action' };
        },

        setCellHeaderProps: () => {
          if (!isMobile) {
            return {
              style: {
                position: 'sticky',
                right: '0px',
                zIndex: 102,
                backgroundColor: '#fff',
                width: '60px',
                minWidth: '80px',
                maxWidth: '60px',
                boxShadow: 'inset 1px 0 0 rgba(0,0,0,0.14)'
              }
            };
          }
          // return {};
        },
        customBodyRenderLite: (dataIndex) => (
          <>
            <Snackbar
              open={open}
              autoHideDuration={3000}
              onClose={handleClosee}
              sx={{ height: '10vh' }}
              anchorOrigin={{
                vertical: 'top',
                horizontal: 'right',
                position: 'absolute',
              }}
            >
              <Alert onClose={handleClosee} severity="success" sx={{ width: '100%' }}>
                Candidate Deleted!
              </Alert>
            </Snackbar>
            <div>
              <Dialog
                open={open}
                onClose={handleClosee}
                aria-labelledby="responsive-dialog-title"
                sx={{ '& .MuiDialog-paper': { height: '200px' } }}
              >
                <DialogTitle variant="h4">{'Delete'}</DialogTitle>
                <DialogContent>
                  <DialogContentText>Are you sure you wan&#39;t to delete this candidate?</DialogContentText>
                  {/* <Button autoFocus onClick={handleClosee}>
                    Disagree
                  </Button>
                  <Button
                    onClick={() => onDeleteHandler(deleteJobId)}
                    loading={dataIndex === currentIndex ? useDeleteCandidateMutation.isLoading : false}
                    autoFocus
                  >
                    Agree
                  </Button> */}
                </DialogContent>
                <DialogActions>
                  <Button autoFocus onClick={handleClosee}>
                    Disagree
                  </Button>
                  <Button
                    onClick={() => onDeleteHandler(deleteJobId)}
                    loading={dataIndex === currentIndex ? useDeleteCandidateMutation.isLoading : false}
                    autoFocus
                  >
                    Agree
                  </Button>
                </DialogActions>
              </Dialog>
            </div>
            <CustomTooltip text="View Candidate" >
              <Button
                style={{ minWidth: 0, marginRight: '5px' }}
                // variant="contained"
                // onClick={() => onCandidateModelView(data.list[dataIndex].id)}
                onClick={() => {
                  navigate(`/dashboard/candidate/perticularCandidate/${transformedData[dataIndex]?.id}`);
                }}
                color="info"
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="carbon:view-filled" width={24} height={24} sx={{ color: 'blue' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip>
            <CustomTooltip text="Edit Candidate" >
              <Button
                style={{ minWidth: 0 }}
                component={RouterLink}
                to={`/dashboard/candidates/edit-candidate/${transformedData[dataIndex]?.id}`}
              // variant="contained"
              // onClick={() => onEditModalHandler(dataIndex)}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="ep:edit" width={24} height={24} sx={{ color: 'blue' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip>

            {/* <Button
              style={{ minWidth: 0, margin: '0px 5px' }}
              // variant="contained"
              color="error"
              onClick={() => handleClickOpen(transformedData[dataIndex]?.id)}
              loading={dataIndex === currentIndex ? useDeleteCandidateMutation.isLoading : false}
            >
              <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                <Iconify icon="eva:trash-2-outline" width={24} height={24} sx={{ color: 'red' }} />
                </ListItemIcon>
            </Button> */}
          </>
        ),
      },
    },
  ];

  const handleDeleteSelected = async () => {
    try {
      await Promise.all(idsToDelete.map(id => deleteJob(id)));
      showToast('success', 'Selected candidates deleted successfully');
      safeRefetch();
    } catch (error) {
      showToast('error', 'Failed to delete selected candidates');
    } finally {
      setOpenDeleteDialog(false);
      setIdsToDelete([]);
    }
  };

  const emailModelClosed = () => {
    setemailModelOpen(false);
  };

  // Custom toolbar component for bulk operations
  const CustomToolbarSelect = (selectedRows) => {
    const handleBulkJobAssign = () => {
      const selectedIds = selectedRows.data.map(row => dataList[row.dataIndex].id);
      setSelectedCandidates(selectedIds);
      jobListDataRefetch();
      pipelineStageDataRefresh();
      setOpenJobAssignDialog(true);
    };

    const handleBulkDelete = () => {
      const ids = selectedRows.data.map(row => dataList[row.dataIndex].id);
      setIdsToDelete(ids);
      setOpenDeleteDialog(true);
    };

    const handleBulkSendEmail = () => {
      const ids = selectedRows.data.map(row => dataList[row.dataIndex]);
      setSelectedCandidateIds(ids)
      setemailModelOpen(true)
    };

    return (
      <div style={{ marginRight: '24px' }}>
        <Button
          onClick={handleBulkSendEmail}
          variant="contained"
          size="small"
          color="primary"
          style={{ marginRight: '8px' }}
          startIcon={<Iconify icon="mdi:email-send" />}
        >
          Send Email
        </Button>
        <Button
          onClick={handleBulkJobAssign}
          variant="outlined"
          size="small"
          startIcon={<Iconify icon="mdi:briefcase-plus" />}
          style={{ marginRight: '8px' }}
        >
          Associate Job Openings
        </Button>
        <Button
          onClick={handleBulkDelete}
          variant="outlined"
          size="small"
          color="error"
          startIcon={<Iconify icon="eva:trash-2-outline" />}
        >
          Delete Selected
        </Button>
      </div>
    );
  };

  // Handler for bulk job assignment
  const handleJobAssignment = async () => {
    if (!selectedJobForAssign || selectedCandidates.length === 0) {
      showToast('error', 'Please select a job and candidates');
      return;
    }

    // Find the pipeline stage from the selected status
    const selectedStatusData = (() => {
      const allStatuses = [];
      pipelineStageData?.data?.forEach(stage => {
        stage?.status?.forEach(status => {
          allStatuses.push({
            label: status,
            value: status,
            stage: stage?.name
          });
        });
      });
      return allStatuses.find(status => status.value === selectedCandidateStatus);
    })();

    try {
      const response = await addAssignJobToCandidates({
        candidate_ids: selectedCandidates,
        job_id: selectedJobForAssign,
        pipeline_stage_status: selectedCandidateStatus,
        pipeline_stage: selectedStatusData?.stage || '',
        comments: candidateComment
      });

      if (response.data) {
        showToast('success', `Successfully assigned job to ${selectedCandidates.length} candidates`);

        // Reset and close
        setSelectedCandidates([]);
        setSelectedJobForAssign('');
        setSelectedCandidateStatus('');
        setCandidateComment('');
        setOpenJobAssignDialog(false);
        safeRefetch();
      } else {
        showToast('error', 'Failed to assign job to candidates');
      }
    } catch (error) {
      showToast('error', 'Failed to assign job to candidates');
      console.error('Job assignment error:', error);
    }
  };

  const tableConfig = DataTableOptions();

  const options = {
    filterType: tableConfig.filterType,
    responsive: tableConfig.responsive,
    filter: hasData,
    download: hasData && tableConfig.download,
    print: hasData && tableConfig.print,
    viewColumns: hasData && tableConfig.viewColumns,
    tableBodyHeight: tableConfig.tableBodyHeight,
    rowsPerPage: tableConfig.rowsPerPage,
    rowsPerPageOptions: tableConfig.rowsPerPageOptions,
    selectableRows: hasData ? "multiple" : "none",
    search: hasData,
    customToolbarSelect: CustomToolbarSelect,
    // viewColumns: true,
    fixedHeader: true,
    fixedSelectColumn: true,
    selectableRowsHeader: true,
    selectableRowsOnClick: false,
    // onColumnViewChange: (changedColumn, action) => {
    //   setColumnVisibility((prevVisibility) => ({
    //     ...prevVisibility,
    //     [changedColumn]: action === 'add',
    //   }));
    // },
    onRowsDelete: (rowsDeleted) => {
      const ids = rowsDeleted.data.map(row => dataList[row.dataIndex].id);
      setIdsToDelete(ids);
      setOpenDeleteDialog(true);
    },
    textLabels: {
      body: {
        noMatch: showLoading ? (
          <div style={{ textAlign: "center", padding: "20px" }}>
            Loading...
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "20px", justifyContent: "center", display: 'flex' }}>
            <img
              src={edjobster09}
              alt="No Data"
              style={{ maxWidth: "200px", opacity: 0.7 }}
            />
          </div>
        ),
      },
    },
    serverSide: false,
  };

  useEffect(() => {
    if (candidateData) {
      setDataList(candidateData?.list || candidateData);
    }
  }, [candidateData]);

  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    // parentElement.style.paddingTop = "90px"
    if (parentElement) {
      parentElement.style.maxWidth = "100%";
    }
  }, [])

  useEffect(() => {
    // Set default candidate status from API data
    if (pipelineStageData?.data?.length > 0 && !selectedCandidateStatus) {
      const firstStage = pipelineStageData.data[0];
      if (firstStage?.status?.length > 0) {
        setSelectedCandidateStatus(firstStage.status[0]);
      }
    }
  }, [pipelineStageData, selectedCandidateStatus]);
  // console.log('Job IDs:', transformedData[0]?.job?.map(job => job.id === id && job.dynamic_job_data["Create Job"].title) || []);

  if ((id && !candidateData) || showLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }


  return (
    <Page id="changer" title="User">
      {!isMobile ?
        <style>
          {`
          /* Sticky columns styles */
          .MuiTableCell-root[data-label="View"] {
            position: sticky !important;
            left: 48px !important;
            z-index: 101 !important;
            background-color: #fff !important;
            width: 60px !important;
            min-width: 60px !important;
            max-width: 60px !important;
          }
          
          .MuiTableCell-root[data-label="Candidate Name"] {
            position: sticky !important;
            left: 48px !important;
            z-index: 101 !important;
            background-color: #fff !important;
            min-width: 150px !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root[data-label="View"] {
            z-index: 102 !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root[data-label="Candidate Name"] {
            z-index: 102 !important;
          }
          
          /* Sticky checkbox column */
          .MuiTableCell-root:first-child {
            position: sticky !important;
            left: 0px !important;
            z-index: 100 !important;
            background-color: #fff !important;
            width: 48px !important;
            min-width: 48px !important;
            max-width: 48px !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root:first-child {
            z-index: 103 !important;
          }

          /* Add shadow to sticky columns for better visual separation */
          .MuiTableCell-root[data-label="View"]::after {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            bottom: 0;
            width: 1px;
            box-shadow: 2px 0 4px rgba(0,0,0,0.1);
            pointer-events: none;
          }
          
          .MuiTableCell-root[data-label="Candidate Name"]::after {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            bottom: 0;
            width: 1px;
            box-shadow: 2px 0 4px rgba(0,0,0,0.1);
            pointer-events: none;
            z-index: 2; /* add */
          }
          
          /* Sticky Action column to the right */
          .MuiTableCell-root[data-label="Action"] {
            position: sticky !important;
            right: 0px !important;
            z-index: 101 !important;
            background-color: #fff !important;
            width: 120px !important;
            min-width: 120px !important;
            max-width: 160px !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root[data-label="Action"] {
            z-index: 102 !important;
          }

          /* Add shadow to Action column for better visual separation */
          .MuiTableCell-root[data-label="Action"]::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            bottom: 0;
            width: 1px;
            box-shadow: -2px 0 4px rgba(0,0,0,0.1);
            pointer-events: none;
          }

          /* Enable horizontal scrolling for the table */
          .MuiTable-root {
            table-layout: auto !important;
            width: auto !important;
            min-width: 100% !important;
          }
          
          .MuiTableContainer-root {
            overflow-x: auto !important;
          }
        `}
        </style>
        : ""}
      <Container maxWidth="100%">
        <SubHeader Title={"Candidate"} Url={"/dashboard/candidates/newcreate"} />
        <Box mt={2} mb={1} display="flex" justifyContent="space-between">
          <Typography
            variant="h5"
            color="textPrimary"
            sx={{
              backgroundColor: 'transparent !important',
              pl: "8px"
              // fontSize: "1.5rem",
            }}
          >
            {(id || status) ? (
              <Box display="flex" alignItems="center">
                <span>Showing candidates associated with </span>
                <Chip
                  color="primary"
                  size="small"
                  label={transformedData[0]?.job?.find(job => job.id === id)?.dynamic_job_data?.["Create Job"]?.title || 'Job'}
                  onDelete={async (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    // Clear the URL parameters and refresh the data
                    navigate('/dashboard/candidates', { replace: true });

                    // Reset the state
                    setId(null);
                    setStatus(null);

                    // Refresh the data
                    await safeRefetch();
                    setDataList(data?.list || data);
                    navigate('/dashboard/candidates');
                  }}
                  sx={{ ml: 1 }}
                />
              </Box>
            ) : "Showing all candidates"}
          </Typography>
          <ToggleButtonGroup
            value={activeTab}
            exclusive
            onChange={(e, v) => v && setActiveTab(v)}
            size="small"
            sx={{ flexWrap: 'wrap', display: 'flex' }}
          >
            <ToggleButton value="All">All ({pipelineTabCounts.All})</ToggleButton>
            <ToggleButton value="Screening">Screening ({pipelineTabCounts.Screening})</ToggleButton>
            <ToggleButton value="Shortlisted">Shortlisted ({pipelineTabCounts.Shortlisted})</ToggleButton>
            <ToggleButton value="Interview">Interviews ({pipelineTabCounts.Interviews})</ToggleButton>
            <ToggleButton value="Offered">Offered ({pipelineTabCounts.Offered})</ToggleButton>
            <ToggleButton value="Hired">Hired ({pipelineTabCounts.Hired})</ToggleButton>
            <ToggleButton value="Onboarded">Onboarded ({pipelineTabCounts.Onboarded})</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        {/* <Button onClick={toggleSidebar} startIcon={<Iconify icon={sidebarOpen ? 'eva:arrow-ios-back-fill' : 'eva:arrow-ios-forward-fill'} />}>
          {sidebarOpen ? 'Hide Filters' : 'Show Filters'}
        </Button> */}
        <Grid container spacing={2} style={{ padding: 0 }}>
          {/* <Grid item xs={12} md={3}>
            <Card sx={{ padding: 'inherit', height: '100%' }}>
              <Stack direction="column" spacing={2} sx={{maxHeight:'600px', overflow:'auto',  marginRight: '16px' }}>
                <QueryBuilderAntD>
                  <QueryBuilder
                    fields={fields}
                    query={query}
                    controlElements={{
                      addGroupAction
                    }}
                    onQueryChange={handleQueryChange}
                    autoSelectField={false}
                    autoSelectOperator={false}
                    resetOnFieldChange={false} />
                </QueryBuilderAntD>
                <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
                  <Button
                    variant="contained"
                    sx={{ width: '200px'}}
                    onClick={applyFilter}
                    startIcon={<Iconify icon="bi:filter-square-fill" />}
                  >
                    Apply Filter
                  </Button>
                  <Button
                    variant="contained"
                    onClick = {handleClearFilter}
                    sx={{ width: '200px'}}
                    startIcon={<Iconify icon="mdi:filter-remove-outline" />}
                  >
                    Clear Filter
                  </Button>
                </Stack>
              </Stack>
            </Card>
          </Grid> */}
          <Grid item xs={12} md={12}>
            <Card>
              <TableContainer>
                <MUIDataTable
                  title={'Candidate List'}
                  data={filteredTransformedData}
                  columns={columns}
                  options={options}
                />
              </TableContainer>
              <Typography variant="body2" align="center" sx={{ padding: '16px' }}>
                Total Candidates: {filteredTransformedData?.length || 0}
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <Dialog
        open={openJobAssignDialog}
        onClose={() => setOpenJobAssignDialog(false)}
        sx={{ '& .MuiDialog-paper': { height: '500px' } }}
      >
        <DialogTitle>Associate Job Opening</DialogTitle>
        <DialogContent style={{ width: isMobile ? "100%" : "500px", padding: "0 2rem", paddingTop: "2rem", paddingBottom: "2rem" }}>
          <Stack spacing={3}>
            <Typography variant="body2" color="textSecondary">
              Selected {selectedCandidates.length} candidate(s)
            </Typography>

            <Autocomplete
              options={jobListData || []}
              getOptionLabel={(option) => option?.dynamic_job_data?.['Create Job']?.title || option?.title || ''}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Choose Job Opening"
                  variant="outlined"
                  fullWidth
                  placeholder='Select Job Opening...'
                />
              )}
              value={jobListData?.find(job => job.id === selectedJobForAssign) || null}
              onChange={(event, newValue) => {
                setSelectedJobForAssign(newValue ? newValue.id : '');
              }}
              isOptionEqualToValue={(option, value) => option.id === value?.id}
            />

            <Autocomplete
              options={(() => {
                const allStatuses = [];
                pipelineStageData?.data?.forEach(stage => {
                  stage?.status?.forEach(status => {
                    allStatuses.push({
                      label: status,
                      value: status,
                      stage: stage?.name
                    });
                  });
                });
                return allStatuses;
              })()}
              getOptionLabel={(option) => option.label || option}
              groupBy={(option) => option.stage}
              renderGroup={(params) => (
                <div key={params.key}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      color: '#000000',
                      padding: '8px 16px',
                      backgroundColor: '#f5f5f5',
                      borderBottom: '1px solid #e0e0e0'
                    }}
                  >
                    {params.group}
                  </Typography>
                  {params.children}
                </div>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Candidate status"
                  variant="outlined"
                  fullWidth
                  placeholder="Search and select status..."
                />
              )}
              value={pipelineStageData?.data ?
                (() => {
                  const allStatuses = [];
                  pipelineStageData.data.forEach(stage => {
                    stage?.status?.forEach(status => {
                      allStatuses.push({
                        label: status,
                        value: status,
                        stage: stage?.name
                      });
                    });
                  });
                  return allStatuses.find(status => status.value === selectedCandidateStatus) || null;
                })() : null
              }
              onChange={(event, newValue) =>
                setSelectedCandidateStatus(newValue ? newValue.value : '')
              }
              isOptionEqualToValue={(option, value) => option.value === value?.value}
              filterOptions={(options, { inputValue }) =>
                options.filter(option =>
                  option.label.toLowerCase().includes(inputValue.toLowerCase()) ||
                  option.stage.toLowerCase().includes(inputValue.toLowerCase())
                )
              }
              noOptionsText="No status found"
              fullWidth
            />

            <TextField
              label="Comments"
              placeholder="Enter your Comments"
              multiline
              rows={3}
              fullWidth
              value={candidateComment}
              onChange={(e) => setCandidateComment(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleJobAssignment} variant="contained">
            Associate
          </Button>
          <Button onClick={() => setOpenJobAssignDialog(false)} variant="outlined">
            Cancel
          </Button>
        </DialogActions>
      </Dialog>

      {/* <CandidatesModel open={modelOpen} handleClose={handleClose} candidateId={candidateId} /> */}
      <ConfirmationDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        title="Delete"
        message="Are you sure you want to delete the selected Candidates?"
        onConfirm={handleDeleteSelected}
      />
      {emailModelOpen && (
        <SendEmailModelBulk open={emailModelOpen} handleClose={() => emailModelClosed()} candidateData={selectedCandidateIds} />
      )}

      {selectedCandidate && (
        // <Dialog
        //   open={openAssessment}
        //   onClose={handleCloseAssessment}
        //   maxWidth="md"
        //   fullWidth
        // >
          <AssesmentModal
            open={openAssessment}
            handleClose={handleCloseAssessment}
            data={selectedCandidate?.originalCandidate.assessment_data || []}
          />
        // </Dialog>
      )}
    </Page>
  );
};

export default Candidates;
