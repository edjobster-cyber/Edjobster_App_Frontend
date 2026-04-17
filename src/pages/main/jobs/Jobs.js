import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import MUIDataTable from 'mui-datatables';
import { sentenceCase } from 'change-case';
import { Link as RouterLink, useNavigate, useParams, useLocation, useSearchParams } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';

import { GridToolbar } from '@mui/x-data-grid';
// material
import {
  Card,
  Stack,
  Button,
  Container,
  Typography,
  ListItemIcon,
  Grid,
  DialogContent,
  TableContainer,
  useMediaQuery,
  Tabs,
  Tab,
  Box,
  gridClasses,
  Tooltip
} from '@mui/material';
// components
import { formatQuery, QueryBuilder } from 'react-querybuilder';
import { QueryBuilderAntD } from '@react-querybuilder/antd';
import { Education, Type, JobNature, SalaryType } from './JobsFilterOptions';
import 'react-querybuilder/dist/query-builder.css';
import Label from '../../../components/Label';
import Iconify from '../../../components/Iconify';
import { showToast } from '../../../utils/toast';
import { useGetJobListQuery, useGetTemplateJobListQuery, usePublishTemplateJobMutation, useGetAssociatedJobsQuery, useGetDraftSaveJobListQuery, useDeleteDraftSaveJobMutation, useDeleteTemplateSaveJobMutation } from '../../../redux/services/jobs/JobListService';
import { useAddJobMutation, useDeleteJobMutation, useApplyJobFilterMutation } from '../../../redux/services/jobs/JobServices';
import "./job.css";
import OperatorMappings from '../OperatorMappings';
import { jobAction, setFieldErrors, setAssessmentQuestions } from '../../../redux/job/JobReducer';
import ConfirmationDialog from '../ConfirmationDialog';
import SubHeader from '../../../components/header/SubHeader';
import DataTableOptions from '../../../components/DataTableOptions/DataTableOptions';
import CustomTooltip from '../../../components/CustomTooltip';
// mock

//   boxShadow: 24,
//   p: 4,
// };

const dateJob = [
  { name: 'contains', label: '=' },
  { name: 'notContains', label: '!=' },
  { name: 'greaterThan', label: '>' },
  { name: 'greaterThanOrEqual', label: '>=' },
  { name: 'lessThan', label: '<' },
  { name: 'lessThanOrEqual', label: '<=' },
  { name: 'blank', label: 'is blank' },
  { name: 'notBlank', label: 'is not blank' },
]

const initialQuery = {
  combinator: 'and',
  rules: [
    { field: 'title', operator: 'contains', value: '' },
  ]
};

const fields = [
  { name: 'title', label: 'Title', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'department', label: 'Department', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'owner', label: 'Owner', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'exp_max', label: 'Max Experience', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'number', operators: OperatorMappings().number },
  { name: 'exp_min', label: 'Min Experience', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'number', operators: OperatorMappings().number },
  { name: 'speciality', label: 'Speciality', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'vacancies', label: 'Vacancies', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'number', operators: OperatorMappings().number },
  { name: 'salary_min', label: 'Min Salary', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'number', operators: OperatorMappings().number },
  { name: 'salary_max', label: 'Max Salary', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'number', operators: OperatorMappings().number },
  { name: 'created', label: 'Publishing Date', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'date', operators: dateJob },
  { name: 'assessment', label: 'Assessment Name', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  {
    name: 'salary_type',
    label: 'Salary Type',
    valueEditorType: 'multiselect',
    values: SalaryType,
    defaultValue: 'Cowbell',
    valueSources: ['value'],
    groupNumber: 1,
    comparator: '=',
    operators: OperatorMappings().object,
  },
  {
    name: 'type',
    label: 'Job Type',
    valueEditorType: 'multiselect',
    values: Type,
    defaultValue: 'Cowbell',
    valueSources: ['value'],
    groupNumber: 1,
    comparator: '=',
    operators: OperatorMappings().object,
  },
  {
    name: 'nature',
    label: 'Job Nature',
    valueEditorType: 'multiselect',
    values: JobNature,
    defaultValue: 'Cowbell',
    valueSources: ['value'],
    groupNumber: 1,
    comparator: '=',
    operators: OperatorMappings().object,
  },
  {
    name: 'educations',
    label: 'Education',
    valueEditorType: 'multiselect',
    values: Education,
    defaultValue: 'Cowbell',
    valueSources: ['value'],
    groupNumber: 1,
    comparator: '=',
    operators: OperatorMappings().object,
  },
];

export const validator = (r) => !!r.value;

const addGroupAction = () => null;

const Jobs = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Get candidate information from URL parameters
  const candidateId = searchParams.get('candId') || location.state?.ids;
  const candidateName = searchParams.get('recordName') ? decodeURIComponent(searchParams.get('recordName')) : '';
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [tabValue, setTabValue] = useState(() => {
    const saved = localStorage.getItem('jobsTab');
    const parsed = saved !== null ? Number(saved) : 0;
    return Number.isNaN(parsed) ? 0 : parsed;
  });
  const { data, refetch } = useGetJobListQuery();
  const { data: templateJobData, refetch: templateJobRefetch } = useGetTemplateJobListQuery();
  const { data: draftSaveJobList, refetch: draftSaveJobListRefetch } = useGetDraftSaveJobListQuery();
  const { data: associatedJobs, refetch: associatedJobsRefetch } = useGetAssociatedJobsQuery(candidateId, { skip: !candidateId });
  const [filterData, setFilterData] = useState(() => {
    if (tabValue === 0) {
      if (candidateId) {
        return associatedJobs || [];
      }
      return data || [];
    }
    if (tabValue === 1) {
      return draftSaveJobList?.data || [];
    }
    return templateJobData?.data || [];
  });

  const globalUser = JSON.parse(localStorage.getItem("globalUser"));
  const isTrial = globalUser?.account?.is_trial && data?.length > 0;
  // Function to transform data by extracting values from dynamic_job_data
  const transformJobData = (data) => {
    if (!data || !Array.isArray(data)) return [];

    return data.map(job => {
      const dynamicData = job?.dynamic_job_data || {};
      const createJobData = dynamicData['Create Job'] || {};
      const addressData = dynamicData['Address Information'] || {};

      return {
        id: job.id,
        title: createJobData.title || job.title,
        created: job.created,
        department_name: createJobData.department?.name || job.department_name,
        owner: createJobData.owner?.name || job.owner?.first_name || job.owner,
        updated: job.updated,
        exp_max: createJobData.exp_max || job.exp_max,
        exp_min: createJobData.exp_min || job.exp_min,
        address_name: addressData.location?.name || `${addressData?.city?.name}, ${addressData?.state?.name}, ${addressData?.country?.name}` || job.address_name,
        assessment_name: job.assesment__name || job.assessment_name,
        company_name: job.company__name || job.company_name,
        currency: createJobData.currency || job.currency,
        vacancies: createJobData.vacancies || job.vacancies,
        job_status: job.job_status,
        salary_max: createJobData.salary_max || job.salary_max,
        salary_min: createJobData.salary_min || job.salary_min,
        salary_type: createJobData.salary_type || job.salary_type,
        job_boards: job.job_boards,
        speciality: createJobData.speciality || job.speciality,
        educations: createJobData.educations || job.educations,
        nature: createJobData.nature || job.nature,
        type: createJobData.type || job.type,
        // Keep the original job object for reference
        originalJob: job
      };
    });
  };

  // Transform the data for the table
  const transformedData = transformJobData(filterData);
  
  useEffect(() => {
    if (tabValue === 0 && candidateId) {
      setFilterData(associatedJobs || []);
    }
  }, [associatedJobs, tabValue, candidateId]);

  useEffect(() => {
    if (tabValue === 0 && !candidateId) {
      setFilterData(data || []);
    } else if (tabValue === 1) {
      setFilterData(draftSaveJobList?.data || []);
    } else if (tabValue === 2) {
      setFilterData(templateJobData?.data || []);
    }
  }, [data, templateJobData, draftSaveJobList, tabValue, candidateId, associatedJobs]);

  const handleClearFilter = () => {
    setQuery(initialQuery);
    setFilterData(data || []);
    refetch();
  };

  const [detailsId, setDetailsId] = useState();
  const { editJobId } = useParams();

  const [currentIndex, setCurrentIndex] = useState(editJobId);
  const [deleteJobId, setDeleteJobID] = useState()
  const [addJobData, addJobDataInfo] = useAddJobMutation();
  const [deleteJob, deleteJobInfo] = useDeleteJobMutation();
  const [applyJobFilter, applyJobFilterInfo] = useApplyJobFilterMutation();
  const [publishTemplateJob] = usePublishTemplateJobMutation();
  const [deleteDraftSaveJob, deleteDraftSaveJobInfo] = useDeleteDraftSaveJobMutation();
  const [deleteTemplateSaveJob, deleteTemplateSaveJobInfo] = useDeleteTemplateSaveJobMutation();
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [jobApplied, setJobApplied] = useState(null);
  const [education, setEducation] = useState('');
  const [hiring, setHiring] = useState('');
  const [opens, setOpens] = useState(false);
  const [simpleFilterForm, setSimpleFilterForm] = useState(true)
  const [advanceFilterForm, setAdvanceFilterForm] = useState(false)
  const [query, setQuery] = useState(initialQuery);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);
  const [columnVisibility, setColumnVisibility] = useState(() => {
    const savedVisibility = localStorage.getItem("columnVisibilityJob");
    return savedVisibility ? JSON.parse(savedVisibility) : {
      view: true,
      id: false,
      title: true,
      created: true,
      department_name: false,
      owner: false,
      updated: true,
      exp_max: true,
      exp_min: false,
      address_name: true,
      assessment_name: false,
      company_name: false,
      currency: false,
      vacancies: false,
      job_status: false,
      salary_max: false,
      salary_min: false,
      salary_type: false,
      job_boards: false,
      speciality: false,
      educations: false,
      nature: false,
      type: false,
      action: true,
    };
  });

  const [draftColumnVisibility, setDraftColumnVisibility] = useState(() => {
    // Load column visibility from local storage or use default values
    const savedVisibility = localStorage.getItem("columnVisibilityDraftJob");
    return savedVisibility ? JSON.parse(savedVisibility) : {
      view: true,
      id: false,
      title: true,
      created: true,
      department_name: false,
      owner: false,
      exp_max: false,
      exp_min: false,
      speciality: false,
      educations: false,
      nature: false,
      type: false,
      action: true,
    };
  });

  const [templatesColumnVisibility, settemplatesColumnVisibility] = useState(() => {
    // Load column visibility from local storage or use default values
    const savedVisibility = localStorage.getItem("columnVisibilityDraftJob");
    return savedVisibility ? JSON.parse(savedVisibility) : {
      id: false,
      view: true,
      title: true,
      created: true,
      department_name: false,
      owner: false,
      exp_max: false,
      exp_min: false,
      speciality: false,
      educations: false,
      nature: false,
      type: false,
      action: true,
    };
  });

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    localStorage.setItem('jobsTab', String(newValue));
  };

  const handleFromDate = (newValue) => {
    if (newValue !== null) {
      const formattedDate = `${newValue.getFullYear()}-${(newValue.getMonth() + 1).toString().padStart(2, '0')}-${newValue.getDate().toString().padStart(2, '0')}`;
      setFromDate(formattedDate);
    }
  };

  const handleToDate = (newValue) => {
    if (newValue !== null) {
      const formattedDate = `${newValue.getFullYear()}-${(newValue.getMonth() + 1).toString().padStart(2, '0')}-${newValue.getDate().toString().padStart(2, '0')}`;
      setToDate(formattedDate);
    }
  };

  const handleJobApplied = (newValue) => {
    if (newValue !== null) {
      const formattedDate = `${newValue.getFullYear()}-${(newValue.getMonth() + 1).toString().padStart(2, '0')}-${newValue.getDate().toString().padStart(2, '0')}`;
      setJobApplied(formattedDate);
    }
  };

  const handleEducation = (event) => {
    setEducation(event.target.value);
  }

  const handleHiring = (event) => {
    setHiring(event.target.value);
  }

  const showAdvanceFilterForm = () => {
    setAdvanceFilterForm(true)
    setSimpleFilterForm(false)
  }

  const removePercentageInBrackets = (query) => {
    // Use regular expression to match and replace % within brackets
    const modifiedQuery = query.replace(/\(([^)]*)\)/g, (match, content) => {
      // Replace % within the content with an empty string
      const withoutPercentage = content.replace(/%/g, '');
      return `(${withoutPercentage})`;
    });

    return modifiedQuery;
  };

  const handleQueryChange = (newQuery) => {
    setQuery(newQuery);
  };

  const applyFilter = async () => {
    let formattedQuery = formatQuery(query, 'sql');

    // Replace 'and' and 'or' with their uppercase equivalents
    formattedQuery = formattedQuery.replace(/\band\b/g, 'AND');
    formattedQuery = formattedQuery.replace(/\bor\b/g, 'OR');

    // Replace specific operators with their required formats
    formattedQuery = formattedQuery.replace(/\bcontains\b/g, 'LIKE');
    formattedQuery = formattedQuery.replace(/\bnotContains\b/g, 'NOT LIKE');
    formattedQuery = formattedQuery.replace(/\bequals\b/g, '=');
    formattedQuery = formattedQuery.replace(/\bnotEqual\b/g, '<>');
    formattedQuery = formattedQuery.replace(/\bstartsWith\b/g, 'StartWith');
    formattedQuery = formattedQuery.replace(/\bendWith\b/g, 'EndWith');
    formattedQuery = formattedQuery.replace(/\bblank\b/g, 'IS NULL');
    formattedQuery = formattedQuery.replace(/\bnotBlank\b/g, 'IS NOT NULL');
    formattedQuery = formattedQuery.replace(/\bgreaterThan\b/g, '>');
    formattedQuery = formattedQuery.replace(/\bgreaterThanOrEqual\b/g, '>=');
    formattedQuery = formattedQuery.replace(/\blessThan\b/g, '<');
    formattedQuery = formattedQuery.replace(/\blessThanOrEqual\b/g, '<=');
    formattedQuery = formattedQuery.replace(/\btrue\b/g, 'TRUE');
    formattedQuery = formattedQuery.replace(/\bfalse\b/g, 'FALSE');

    // Add percentage signs for LIKE queries
    formattedQuery = formattedQuery.replace(/LIKE '([^']*)'/g, "LIKE '%$1%'");
    formattedQuery = formattedQuery.replace(/NOT LIKE '([^']*)'/g, "NOT LIKE '%$1%'");
    formattedQuery = formattedQuery.replace(/LIKE '%([^']*)'/g, "LIKE '%$1'"); // For endsWith
    formattedQuery = formattedQuery.replace(/LIKE '([^']*)%'/g, "LIKE '$1%'"); // For startsWith

    try {
      const response = await applyJobFilter({ query: formattedQuery });
      setFilterData(response?.data?.result || []);
    } catch (error) {
      console.error("Error applying filter:", error);
    }
  };


  // Delete Handler
  const onDeletJobeHandler = async (deleteId) => {
    setCurrentIndex(deleteId);
    showToast('success', 'Job deleted successfully');
    setActive(true);
    setOpen(false);
    await deleteJob(deleteId);
    refetch();
    associatedJobsRefetch();
  };

  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(false);

  const handleeClosee = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }

    setActive(false);
  };

  const handleClickOpen = (id) => {
    setDeleteJobID(id)
    setOpen(true);
  };

  const handleClosee = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (deleteJobInfo.isSuccess) {
      showToast('success', deleteJobInfo?.data?.msg);
      deleteJobInfo.reset();
      refetch();
    }
    if (deleteJobInfo.isError) {
      showToast('error', deleteJobInfo.error.data.msg);
      deleteJobInfo.reset();
      refetch();
    }
  }, [addJobDataInfo, deleteJobInfo]);

  useEffect(() => {
    if (deleteDraftSaveJobInfo.isSuccess) {
      showToast('success', deleteDraftSaveJobInfo?.data?.msg || 'Draft job deleted successfully');
      deleteDraftSaveJobInfo.reset();
      draftSaveJobListRefetch();
    }
    if (deleteDraftSaveJobInfo.isError) {
      showToast('error', deleteDraftSaveJobInfo?.error?.data?.msg || 'Failed to delete draft job');
      deleteDraftSaveJobInfo.reset();
    }
  }, [deleteDraftSaveJobInfo]);

  useEffect(() => {
    refetch();
    templateJobRefetch();
    draftSaveJobListRefetch();
  }, []);
  // backgroundColor=
  const hasData = Array.isArray(filterData) && filterData.length > 0;
  const columns = !hasData ? [] : [

    {
      name: 'id',
      label: 'ID',
      options: {
        filter: true,
        sort: true,
        display: columnVisibility.id,
        setCellProps: () => ({ 'data-label': 'Id' }),
      },
    },
    {
      name: 'title',
      label: 'Job title',
      options: {
        display: columnVisibility.title,
        filter: true,
        sort: true,
        viewColumns: false,
        // setCellProps: () => ({ 'data-label': 'Job title' }),
        setCellProps: () => {
          if (!isMobile) {
            // Desktop view
            return {
              'data-label': 'Job title',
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
            'data-label': 'Job title'
          }
        },
        setCellHeaderProps: () => {
          if (!isMobile) {
            // Desktop view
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
        customBodyRender: (value, tableMeta, updateValue) => {
          const dataIndex = tableMeta.rowIndex;
          const jobId = tableMeta.currentTableData[dataIndex]?.data[0];
          return (
            <Button
              onClick={() => navigate(`/dashboard/candidate/jobDetails/${jobId}`)}
              sx={{
                color: "primary",
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: 'transparent',
                },
              }}
            >
              {value}
            </Button>
          );
        },
      },
    },
    {
      name: 'created',
      label: 'Publishing Date',
      options: {
        display: columnVisibility.created,
        filter: true,
        sort: true,
        // sortDirection: 'desc',
        setCellProps: () => ({ 'data-label': 'Publishing Date' }),
        customBodyRender: (value, tableMeta, updateValue) => {
          if (value && typeof value === 'string') {
            const originalDate = new Date(value);
            const formattedDate =
              `${originalDate.getDate().toString().padStart(2, '0')}/` +
              `${(originalDate.getMonth() + 1).toString().padStart(2, '0')}/` +
              `${originalDate.getFullYear()}`;
            return (
              <div >
                {formattedDate}
              </div>
            );
          }
          return (
            <div >
              { }
            </div>
          );

        },
      },
    },
    {
      name: 'department_name',
      label: 'Department',
      options: {
        display: columnVisibility.department_name,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Department' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'owner',
      label: 'Owner',
      options: {
        display: columnVisibility.owner,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Owner' }),
        customBodyRender: (value, metaData) => value || 'N/A',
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
      name: 'exp_max',
      label: 'Max Experience',
      options: {
        display: columnVisibility.exp_max,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Max Experience' }),
        customBodyRender: (value, metaData) => <div>{value}</div>,
      },
    },
    {
      name: 'exp_min',
      label: 'Min Experience',
      options: {
        display: columnVisibility.exp_min,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Min Experience' }),
        customBodyRender: (value, metaData) => <div>{value}</div>,
      },
    },
    {
      name: 'address_name',
      label: 'Address',
      options: {
        display: columnVisibility.address_name,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Address' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'assessment_name',
      label: 'Assessment',
      options: {
        display: columnVisibility.assessment_name,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Assessment' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'company_name',
      label: 'Company',
      options: {
        display: columnVisibility.company_name,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Company' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'currency',
      label: 'Currency',
      options: {
        display: columnVisibility.currency,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Currency' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'vacancies',
      label: 'Vacancies',
      options: {
        display: columnVisibility.vacancies,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Vacancies' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'job_status',
      label: 'Job Status',
      options: {
        display: columnVisibility.job_status,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Job Status' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'salary_max',
      label: 'Salary Max',
      options: {
        display: columnVisibility.salary_max,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Salary Max' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'salary_min',
      label: 'Salary Min',
      options: {
        display: columnVisibility.salary_min,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Salary Min' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'salary_type',
      label: 'Salary Type',
      options: {
        display: columnVisibility.salary_type,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Salary Type' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'job_boards',
      label: 'job_boards',
      options: {
        display: columnVisibility.job_boards,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'job_boards' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'speciality',
      label: 'Speciality',
      options: {
        display: columnVisibility.speciality,
        filter: true,
        sort: true,
        setCellProps: () => ({
          'data-label': 'Speciality',
          style: {
            width: '180px',
            minWidth: '180px',
            maxWidth: '200px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }
        }),
        setCellHeaderProps: () => ({
          style: {
            width: '180px',
            minWidth: '180px',
            maxWidth: '200px'
          }
        }),
        customBodyRender: (value, metaData) => {
          if (Array.isArray(value)) {
            return <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value.join(', ')}</div>;
          }
          return <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value || 'N/A'}</div>;
        },
      },
    },
    {
      name: 'educations',
      label: 'Education',
      options: {
        display: columnVisibility.educations,
        filter: true,
        sort: true,
        // display: false, 
        setCellProps: () => ({ 'data-label': 'Education' }),
        customBodyRender: (value, metaData) => value || 'N/A'
      },
    },
    {
      name: 'nature',
      label: 'Job Nature',
      options: {
        display: columnVisibility.nature,
        filter: true,
        sort: true,
        // display: false, 
        setCellProps: () => ({ 'data-label': 'Job Nature' }),
        customBodyRender: (value, metaData) => value || 'N/A',
      },
    },
    {
      name: 'type',
      label: 'Job Type',
      options: {
        filter: true,
        sort: true,
        display: columnVisibility.type,
        setCellProps: () => ({ 'data-label': 'Job Type' }),
        customBodyRender: (value, metaData) => value || 'N/A',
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
              onClose={handleeClosee}
              sx={{ height: '10vh' }}
              anchorOrigin={{
                vertical: 'top',
                horizontal: 'right',
                position: 'absolute',
              }}
            >
              <Alert onClose={handleeClosee} severity="success" sx={{ width: '100%' }}>
                Job Deleted!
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
                  <DialogContentText>Are you sure you wan&#39;t to delete this job?</DialogContentText>
                  <DialogActions>
                    <Button autoFocus onClick={handleClosee}>
                      Disagree
                    </Button>
                    <Button
                      onClick={() => onDeletJobeHandler(deleteJobId)}
                      loading={dataIndex === currentIndex ? useDeleteJobMutation.isLoading : false}
                      autoFocus
                    >
                      Agree
                    </Button>
                  </DialogActions>
                </DialogContent>
              </Dialog>
            </div>
            <CustomTooltip text="View job" >
              <Button
                style={{ minWidth: 0, marginRight: '5px' }}
                onClick={() => navigate(`/dashboard/candidate/jobDetails/${transformedData?.[dataIndex]?.id}`)}
                color="info"
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="carbon:view-filled" width={24} height={24} sx={{ color: 'blue' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip>
            <CustomTooltip text="Edit job" >
              <Button
                style={{ minWidth: 0 }}
                component={RouterLink}
                to={`/dashboard/jobs/edit-job/${transformedData?.[dataIndex].id}`}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="ep:edit" width={24} height={24} sx={{ color: 'blue' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip>
            <CustomTooltip text="Search Candidates" >
              <Button
                style={{ minWidth: 0 }}
                onClick={(e) => {
                  e.preventDefault();
                  const searchPrompt = `${transformedData?.[dataIndex].speciality} ${transformedData?.[dataIndex].exp_min} year`.trim();
                  navigate('/dashboard/search-results', { state: { JobId: transformedData?.[dataIndex].id, isWriting: false } });
                }}
              >
                <ListItemIcon style={{ color: '#00cf00ff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="ep:search" width={24} height={24} sx={{ color: 'blue' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip>
            {/* <CustomTooltip text="Delete job" arrow>
              <Button
                style={{ minWidth: 0, margin: '0px 5px' }}
                color="error"
                onClick={() => handleClickOpen(transformedData?.[dataIndex].id)}
                loading={dataIndex === currentIndex ? useDeleteJobMutation.isLoading : false}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="eva:trash-2-outline" width={24} height={24} sx={{ color: 'red' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip> */}
          </>
        ),
      },
    },
  ];

  const TemplateJobColumns = !hasData ? [] : [

    {
      name: 'id',
      label: 'ID',
      options: {
        filter: true,
        sort: true,
        display: templatesColumnVisibility.id,
        setCellProps: () => ({ 'data-label': 'Id' }),
      },
    },
    {
      name: 'title',
      label: 'Job title',
      options: {
        display: templatesColumnVisibility.title,
        filter: true,
        sort: true,
        viewColumns: false,
        setCellProps: () => {
          if (!isMobile) {
            // Desktop view
            return {
              'data-label': 'Job title',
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
            'data-label': 'Job title'
          }
        },
        setCellHeaderProps: () => {
          if (!isMobile) {
            // Desktop view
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
        customBodyRender: (value, tableMeta, updateValue) => {
          const dataIndex = tableMeta.rowIndex;
          const rowData = tableMeta.rowData; // or get from your data array if needed
          const jobId = tableMeta.currentTableData[dataIndex]?.data[0];

          // Get the full row object if you have access to it
          const rowObject = filterData[dataIndex];
          const displayTitle = value || rowObject?.dynamic_job_data?.["Create Job"]?.title || "No Title";
          return (
            <Button
              onClick={() => navigate(`/dashboard/candidate/templateJobDetails/${jobId}`)}
              sx={{
                color: "primary",
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: 'transparent',
                },
              }}
            >
              {displayTitle}
            </Button>
          );
        },
      },
    },
    {
      name: 'created',
      label: 'Publishing Date',
      options: {
        display: templatesColumnVisibility.created,
        filter: true,
        sort: true,
        // sortDirection: 'desc',
        setCellProps: () => ({ 'data-label': 'Publishing Date' }),
        customBodyRender: (value, tableMeta, updateValue) => {
          if (value && typeof value === 'string') {
            const originalDate = new Date(value);
            const formattedDate = `${(originalDate.getMonth() + 1).toString().padStart(2, '0')}/${originalDate.getDate().toString().padStart(2, '0')}/${originalDate.getFullYear()}`;
            return (
              <div >
                {formattedDate}
              </div>
            );
          }
          return (
            <div >
              { }
            </div>
          );

        },
      },
    },
    {
      name: 'department_name',
      label: 'Department',
      options: {
        display: templatesColumnVisibility.department_name,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Department' }),
        customBodyRender: (value, metaData) => {
          const department = value || (filterData && filterData[metaData.rowIndex]?.department__name) || 'N/A';
          return department;
        },
      },
    },
    {
      name: 'owner',
      label: 'Owner',
      options: {
        display: templatesColumnVisibility.owner,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Owner' }),
        customBodyRender: (value, metaData) => {
          const owner = value?.first_name || (filterData && filterData[metaData.rowIndex]?.owner__first_name) || 'N/A';
          return owner;
        },
      },
    },
    {
      name: 'exp_max',
      label: 'Max Experience',
      options: {
        display: templatesColumnVisibility.exp_max,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Max Experience' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'exp_min',
      label: 'Min Experience',
      options: {
        display: templatesColumnVisibility.exp_min,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Min Experience' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'educations',
      label: 'Education',
      options: {
        display: templatesColumnVisibility.educations,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Education' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'nature',
      label: 'Job Nature',
      options: {
        display: templatesColumnVisibility.nature,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Job Nature' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'type',
      label: 'Job Type',
      options: {
        display: templatesColumnVisibility.type,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Job Type' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'action',
      label: 'Action',
      options: {
        display: templatesColumnVisibility.action,
        filter: false,
        sort: false,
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
        },
        customBodyRenderLite: (dataIndex) => {
          const job = filterData?.[dataIndex];
          return (
            <>
              <CustomTooltip text="View Template Job" >
                <Button
                  style={{ minWidth: 0, marginRight: '5px' }}
                  // variant="contained"
                  onClick={() => navigate(`/dashboard/candidate/templateJobDetails/${filterData?.[dataIndex]?.id}`)}
                  color="info"
                >
                  <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                    <Iconify icon="carbon:view-filled" width={24} height={24} sx={{ color: 'blue' }} />
                  </ListItemIcon>
                </Button>
              </CustomTooltip>
              {job?.published === false && (
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => {
                    navigate(`/dashboard/jobs/create-job`, { state: { editJobType: 'templateJob', templateJobId: job?.id } })
                  }
                  }
                  sx={{ textTransform: 'capitalize' }}
                >
                  Publish
                </Button>
              )}
            </>
          );
        },
      },
    },
  ];

  const draftJobColumns = !hasData ? [] : [
    {
      name: 'id',
      label: 'ID',
      options: {
        filter: true,
        sort: true,
        display: draftColumnVisibility.id,
        setCellProps: () => ({ 'data-label': 'Id' }),
      },
    },
    {
      name: 'title',
      label: 'Job title',
      options: {
        display: draftColumnVisibility.title,
        filter: true,
        sort: true,
        viewColumns: false,
        setCellProps: () => {
          if (!isMobile) {
            // Desktop view
            return {
              'data-label': 'Job title',
              style: {
                position: 'sticky',
                left: '48px !important',
                zIndex: 101,
                backgroundColor: '#fff',
                minWidth: '100px',
                boxShadow: 'inset -1px 0 0 rgba(0,0,0,0.14), 2px 0 4px rgba(0,0,0,0.08)'
              }
            }
          }
          return {
            'data-label': 'Job title'
          }
        },
        setCellHeaderProps: () => {
          if (!isMobile) {
            // Desktop view
            return {
              style: {
                position: 'sticky',
                left: '48px',
                zIndex: 102,
                backgroundColor: '#fff',
                minWidth: '100px',
                boxShadow: 'inset -1px 0 0 rgba(0,0,0,0.14), 2px 0 4px rgba(0,0,0,0.08)'
              }
            }
          }
        },
        //   //   }}
        //   // >
        //     {value}
        // //   </Button>
        // );
        customBodyRender: (value) => <div>{value}</div>,
        // },
      },
    },
    {
      name: 'created',
      label: 'Publishing Date',
      options: {
        display: draftColumnVisibility.created,
        filter: true,
        sort: true,
        sortDirection: 'desc',
        setCellProps: () => ({ 'data-label': 'Publishing Date' }),
        customBodyRender: (value, tableMeta, updateValue) => {
          if (value && typeof value === 'string') {
            const originalDate = new Date(value);
            const formattedDate = `${(originalDate.getMonth() + 1).toString().padStart(2, '0')}/${originalDate.getDate().toString().padStart(2, '0')}/${originalDate.getFullYear()}`;
            return (
              <div >
                {formattedDate}
              </div>
            );
          }
          return (
            <div >
              { }
            </div>
          );

        },
      },
    },
    {
      name: 'department_name',
      label: 'Department',
      options: {
        display: draftColumnVisibility.department_name,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Department' }),
        customBodyRender: (value, metaData) => {
          const department = value || (filterData && filterData[metaData.rowIndex]?.department__name) || 'N/A';
          return department;
        },
      },
    },
    {
      name: 'owner',
      label: 'Owner',
      options: {
        display: draftColumnVisibility.owner,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Owner' }),
        customBodyRender: (value, metaData) => {
          const owner = value?.first_name || (filterData && filterData[metaData.rowIndex]?.owner__first_name) || 'N/A';
          return owner;
        },
      },
    },
    {
      name: 'exp_max',
      label: 'Max Experience',
      options: {
        display: draftColumnVisibility.exp_max,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Max Experience' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'exp_min',
      label: 'Min Experience',
      options: {
        display: draftColumnVisibility.exp_min,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Min Experience' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'educations',
      label: 'Education',
      options: {
        display: draftColumnVisibility.educations,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Education' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'nature',
      label: 'Job Nature',
      options: {
        display: draftColumnVisibility.nature,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Job Nature' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'type',
      label: 'Job Type',
      options: {
        display: draftColumnVisibility.type,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Job Type' }),
        customBodyRender: (value) => <div>{value}</div>,
      },
    },
    {
      name: 'action',
      label: 'Action',
      options: {
        display: draftColumnVisibility.action,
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
              onClose={handleeClosee}
              sx={{ height: '10vh' }}
              anchorOrigin={{
                vertical: 'top',
                horizontal: 'right',
                position: 'absolute',
              }}
            >
              <Alert onClose={handleeClosee} severity="success" sx={{ width: '100%' }}>
                Job Deleted!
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
                  <DialogContentText>Are you sure you wan&#39;t to delete this job?</DialogContentText>
                  <DialogActions>
                    <Button autoFocus onClick={handleClosee}>
                      Disagree
                    </Button>
                    <Button
                      onClick={async () => {
                        try {
                          await deleteDraftSaveJob(deleteJobId);
                        } finally {
                          setOpen(false);
                        }
                      }}
                      autoFocus
                    >
                      Agree
                    </Button>
                  </DialogActions>
                </DialogContent>
              </Dialog>
            </div>

            <CustomTooltip text="Edit job" >
              <Button
                style={{ minWidth: 0 }}
                onClick={() => {
                  navigate(`/dashboard/jobs/create-job`, { state: { editJobType: 'draftJob', draftJobId: transformedData?.[dataIndex].id } })
                }}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="ep:edit" width={24} height={24} sx={{ color: 'blue' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip>

            {/* <CustomTooltip text="Delete job" arrow>
              <Button
                style={{ minWidth: 0, margin: '0px 5px' }}
                color="error"
                onClick={() => handleClickOpen(transformedData?.[dataIndex].id)}
                loading={dataIndex === currentIndex ? useDeleteJobMutation.isLoading : false}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="eva:trash-2-outline" width={24} height={24} sx={{ color: 'red' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip> */}
          </>
        ),
      },
    },
  ];

  const labelStatus = (
    <Label variant="ghost" color={'success'}>
      {sentenceCase('active')}
    </Label>
  );
  //   { name: 'James Houston', status: labelStatus },
  // ];

  useEffect(() => {
    localStorage.setItem('columnVisibilityJob', JSON.stringify(columnVisibility));
  }, [columnVisibility]);

  const resetJobState = () => {
    const textValue2 = {
      dynamic_job_data: {}
    };
    dispatch(jobAction(textValue2));
    dispatch(setFieldErrors());
    dispatch(setAssessmentQuestions(null));
  };

  useEffect(() => {
    // Only reset job state if we're staying on the jobs page, not when navigating to edit
    const currentPath = window.location.pathname;
    if (currentPath === '/dashboard/jobs') {
      resetJobState();
    }
  }, []);

  const handleDeleteSelected = async () => {
    try {
      if (tabValue === 1) {
        // Draft jobs tab - use deleteDraftSaveJob API
        await Promise.all(idsToDelete.map(id => deleteDraftSaveJob(id)));
        showToast('success', 'Selected draft jobs deleted successfully');
        draftSaveJobListRefetch();
      } else if (tabValue === 2) {
        // Template jobs tab - use deleteTemplateSaveJob API
        await Promise.all(idsToDelete.map(id => deleteTemplateSaveJob(id)));
        showToast('success', 'Selected template jobs deleted successfully');
        templateJobRefetch();
      } else {
        // Published jobs tab - use deleteJob API
        await Promise.all(idsToDelete.map(id => deleteJob(id)));
        showToast('success', 'Selected jobs deleted successfully');
        refetch();
      }
    } catch (error) {
      showToast('error', 'Failed to delete selected jobs');
    } finally {
      setOpenDeleteDialog(false);
      setIdsToDelete([]);
    }
  };

  const CustomToolbarSelect = (selectedRows) => {

    const handleBulkDelete = () => {
      const ids = selectedRows.data.map(row => transformedData[row.dataIndex].id);
      setIdsToDelete(ids);
      setOpenDeleteDialog(true);
    };

    return (
      <div style={{ marginRight: '24px' }}>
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

  const tableConfig = DataTableOptions();
  const NoDataPlaceholder = () => (
    <div style={{ textAlign: 'center', padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
      <svg width="56" height="56" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 5h18v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5z" stroke="#c2cfe0" strokeWidth="1.5" />
        <path d="M7 9h10M7 12h6" stroke="#c2cfe0" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span style={{ color: '#6b7280', marginTop: 8 }}>No data</span>
    </div>
  );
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
    customToolbarSelect: candidateId ? () => null : CustomToolbarSelect,
    onColumnViewChange: (changedColumn, action) => {
      setColumnVisibility((prevVisibility) => ({
        ...prevVisibility,
        [changedColumn]: action === 'add',
      }));
    },
    onRowsDelete: (rowsDeleted) => {
      const ids = rowsDeleted.data.map(row => transformedData[row.dataIndex].id);
      setIdsToDelete(ids);
      setOpenDeleteDialog(true);
    },
    textLabels: {
      body: {
        noMatch: (
          <NoDataPlaceholder />
        ),
      },
    },
  };

  useEffect(() => {
    localStorage.setItem('columnVisibilityDraftJob', JSON.stringify(draftColumnVisibility));
  }, [draftColumnVisibility]);

  const draftOptions = {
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
    onColumnViewChange: (changedColumn, action) => {
      setDraftColumnVisibility((prevVisibility) => ({
        ...prevVisibility,
        [changedColumn]: action === 'add',
      }));
    },
    textLabels: {
      body: {
        noMatch: (
          <NoDataPlaceholder />
        ),
      },
    },
  };

  const templatesOptions = {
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
    // customToolbarSelect: CustomToolbarSelect,
    onColumnViewChange: (changedColumn, action) => {
      console.log(changedColumn, action);
      settemplatesColumnVisibility((prevVisibility) => ({
        ...prevVisibility,
        [changedColumn]: action === 'add',
      }));
    },
    textLabels: {
      body: {
        noMatch: (
          <NoDataPlaceholder />
        ),
      },
    },
  };

  // const getInputValue = (value) => {};

  const [value, setValue] = React.useState(null);

  const [age, setAge] = React.useState('');

  const handleChange = (event) => {
    setAge(event.target.value);
  };
  // const [open, setOpen] = React.useState(false);

  // const handleClickOpen = () => {
  //   setOpen(true);
  // };

  // const handleClosee = () => {
  //   setOpen(false);
  // };
  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    parentElement.style.paddingTop = "90px"
  }, [])

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // if (isJobDataLoading || !filterData) {
  //   return (
  //     <Container sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
  //       <CircularProgress />
  //     </Container>
  //   )
  // }

  return (
    <>
      {/* <Page title="User" sx={{width:"90vw",backgroundColor:"blue"}}> */}
      {!isMobile ?
        <style>
          {`
          /* Sticky columns styles */
          .MuiTableCell-root[data-label="View"] {
            position: sticky !important;
            left: 48px !important;
            z-index: 101 !important;
            width: 60px !important;
            min-width: 60px !important;
            max-width: 60px !important;
          }
          
          .MuiTableCell-root[data-label="Job title"] {
            position: sticky !important;
            left:  ${tabValue === 1 ? "48px !important" : "48px !important"};
            z-index: 101 !important;
            min-width: 150px !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root[data-label="View"] {
            z-index: 102 !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root[data-label="Job title"] {
            z-index: 102 !important;
          }
          
          /* Sticky checkbox column */
          .MuiTableCell-root:first-child {
            position: sticky !important;
            left: 0px !important;
            z-index: 100 !important;
            width: 48px !important;
            min-width: 48px !important;
            max-width: 48px !important;
            background-color: #fff !important;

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
          
          .MuiTableCell-root[data-label="Job title"]::after {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            bottom: 0;
            width: 1px;
            box-shadow: 2px 0 4px rgba(0,0,0,0.1);
            pointer-events: none;
          }
          
          /* Sticky Action column to the right */
          .MuiTableCell-root[data-label="Action"] {
            position: sticky !important;
            right: 0px !important;
            z-index: 101 !important;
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
          .css-m6djc-MuiPaper-root-MuiCard-root{
            border-top-left-radius: 0px !important;
          }
        `}
        </style>
        : ""}
      <Container id="changer" sx={{
        width: isMobile ? "100vw" : "100vw", marginLeft: "0px", marginRight: "0px"
      }}>
        {/* <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={5} style={{ paddingLeft: "0px" }} sx={{ marginBottom: '0px' }}>
          <Container
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              paddingLeft: "0px",
            }}
          >
            <div className="backbutton tt-back" style={{ display: "flex" }} >
              <ArrowBackIosIcon onClick={navigateCancel} sx={{
                cursor: "pointer"
              }} />
            </div>
            {candidateName ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  variant="h5"
                  color="textPrimary"
                  sx={{
                    backgroundColor: 'transparent !important'
                  }}
                >
                  Job Openings associated to
                </Typography>
                <Typography
                  variant="h5"
                  color="primary"
                  sx={{
                    cursor: "pointer",
                    backgroundColor: 'transparent !important',
                    '&:hover': {
                      color: 'primary.dark',
                      textDecoration: 'underline',
                    },
                    textDecoration: 'none',
                    transition: 'all 0.2s ease',
                    fontWeight: 'bold',
                  }}
                  onClick={() => navigate(`/dashboard/candidate/perticularCandidate/${candidateId}`)}
                >
                  {candidateName}
                </Typography>
              </Box>
            ) : (
              <Typography
                variant="h3"
                color="textPrimary"
                sx={{
                  width: '300px',
                  textDecorationLine: 'underline',
                  backgroundColor: 'transparent !important'
                }}
              >
                Jobs
              </Typography>
            )}
          </Container>
          {candidateName ? (
            <></>
          ) : (
            <Button
              style={{ width: isMobile ? "100%" : "150px", height: "46px", marginTop: isMobile ? "10px" : "", marginBottom: isMobile ? "10px" : "" }}
              variant="contained"
              component={RouterLink}
              to="/dashboard/jobs/create-job"
              startIcon={<Iconify icon="eva:plus-fill" />}
            >
              New Job
            </Button>
          )}
        </Stack> */}
        <SubHeader Title={"Job"} Url={"/dashboard/jobs/create-job"} disabled={isTrial} />
        {/* <Button onClick={toggleSidebar} startIcon={<Iconify icon={sidebarOpen ? 'eva:arrow-ios-back-fill' : 'eva:arrow-ios-forward-fill'} />}>
          {sidebarOpen ? 'Hide Filters' : 'Show Filters'}
        </Button> */}

        <Tabs value={tabValue} onChange={handleTabChange} aria-label="job tabs">
          <Tab label="Published Jobs" />
          <Tab label="Draft Jobs" />
          <Tab label="Jobs Templates" />
        </Tabs>

        <Grid container spacing={2} style={{ padding: 0 }} >
          {/* {sidebarOpen && (
          <Grid item xs={12} md={3}>
            <Card sx={{ padding: 'inherit', height: '100%', overflow: 'hidden' }}>
              <Stack direction="column" spacing={1} sx={{ maxHeight: '600px', overflow: 'auto', marginRight: '16px' }}>
              <div style={{ padding: '10px' }}>
                <QueryBuilderAntD style={{ gap: '3px', width: '100%' }}>
                  <QueryBuilder
                    fields={fields}
                    query={query}
                    controlElements={{
                      addGroupAction
                    }}
                    onQueryChange={handleQueryChange}
                    autoSelectField={false}
                    autoSelectOperator={false}
                    resetOnFieldChange={false}
                  />
                </QueryBuilderAntD>
              </div>
                <Stack direction={isMobile ? "column" : "row"} spacing={2} sx={{ justifyContent: 'space-between' }}>
                  <Button
                    variant="contained"
                    onClick={applyFilter}
                    sx={{ width: isMobile ? '100%' : '200px' }}
                    startIcon={<Iconify icon="bi:filter-square-fill" />}
                  >
                    Apply Filter
                  </Button>
                  <Button
                    variant="contained"
                    onClick = {handleClearFilter}
                    sx={{ width: isMobile ? '100%' : '200px' }}
                    startIcon={<Iconify icon="mdi:filter-remove-outline" />}
                  >
                    Clear Filter
                  </Button>
                </Stack>
              </Stack>
              </Card>
          </Grid>
        )} */}
          <Grid item xs={12} md={12}>
            <Card flex={4}>
              <TableContainer>
                {tabValue === 0 && (
                  <MUIDataTable
                    title={'Publish Job'}
                    data={transformedData}
                    columns={columns}
                    slots={{ toolbar: GridToolbar }}
                    options={{
                      ...options,
                      responsive: 'standard',
                      scrollY: '400px',
                      scrollX: true,
                    }}
                    components={{ Toolbar: GridToolbar }}
                  />
                )}
                {tabValue === 1 && (
                  <MUIDataTable
                    title={'Draft Job List'}
                    data={transformedData}
                    columns={draftJobColumns}
                    slots={{ toolbar: GridToolbar }}
                    options={{
                      ...draftOptions,
                      responsive: 'standard',
                      scrollY: '400px',
                      scrollX: true,
                    }}
                    components={{ Toolbar: GridToolbar }}
                  />
                )}
                {tabValue === 2 && (
                  <MUIDataTable
                    title={'Jobs Templates'}
                    data={transformedData}
                    columns={TemplateJobColumns}
                    slots={{ toolbar: GridToolbar }}
                    options={{
                      ...templatesOptions,
                      responsive: 'standard',
                      scrollY: '400px',
                      scrollX: true,
                    }}
                    components={{ Toolbar: GridToolbar }}
                  />
                )}
              </TableContainer>
            </Card>
          </Grid>
        </Grid>
        {/* </Stack> */}
      </Container>
      {/* <div>
        <Modal
          open={opens}
          onClose={handleCloses}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box sx={style}>
            <Stack>
              <Filters />
            </Stack>
          </Box>
        </Modal>
      </div> */}

      <ConfirmationDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        title="Delete"
        message="Are you sure you want to delete the selected jobs?"
        onConfirm={handleDeleteSelected}
      />
      {/* </Page> */}
    </>
  );
};

export default Jobs;
