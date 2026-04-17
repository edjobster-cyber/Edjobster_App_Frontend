import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import MUIDataTable from 'mui-datatables';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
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
  Tooltip,
} from '@mui/material';
import { QueryBuilderAntD } from '@react-querybuilder/antd';
import { QueryBuilder, formatQuery } from 'react-querybuilder';
// components
import Page from '../../../components/Page';
import Iconify from '../../../components/Iconify';
import { showToast } from '../../../utils/toast';

// mock

import {
  useGetInterviewListAllQuery,
  useDeleteInterviewMutation,
  useApplyInterviewFilterMutation,
} from '../../../redux/services/interview/InterviewServices';
import OperatorMappings from '../OperatorMappings';
import ConfirmationDialog from '../ConfirmationDialog';
import SubHeader from '../../../components/header/SubHeader';
import DataTableOptionsModule from '../../../components/DataTableOptions/DataTableOptionsModule';
import edjobster09 from "../../../assets/images/edjobster09.png"
import CustomTooltip from '../../../components/CustomTooltip';

export const InterviewTypeOptions = [
  'IP',
  'PC',
  'VC',
].map(s => ({ name: s, label: s }))

const initialQuery = {
  rules: [
    { field: 'title', operator: 'contains', value: '' },
  ],
  combinator: 'and',
};

const fields = [
  { name: 'title', label: 'Interview Name', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'date', label: 'Date', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'date', operators: OperatorMappings().date },
  { name: 'time_start', label: 'Time Start', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().time },
  { name: 'duration', label: 'Duration', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().time },
  { name: 'job', label: 'Job Title', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'candidate', label: 'Candidate Name', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'company', label: 'Company Name', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'location', label: 'Location', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  {
    name: 'type',
    label: 'Interview Type',
    valueEditorType: 'multiselect',
    values: InterviewTypeOptions,
    defaultValue: 'Cowbell',
    valueSources: ['value'],
    groupNumber: 1,
    comparator: '=',
    operators: OperatorMappings().object,
  },
]


const addGroupAction = () => null;

const Interviews = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { data, refetch, isLoading } = useGetInterviewListAllQuery();
  const [dataList, setDataList] = useState([])
  const [currentIndex, setCurrentIndex] = useState(null);
  const [deleteJobId, setDeleteJobID] = useState()
  const [deleteInterview, deleteInterviewInfo] = useDeleteInterviewMutation();
  const [applyInterviewFilter] = useApplyInterviewFilterMutation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [query, setQuery] = useState(initialQuery);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);
  const [interviewColumnVisibility, setInterviewColumnVisibility] = useState(() => {
    const savedVisibility = localStorage.getItem('columnVisibilityInterview');
    // if (dataList.length > 0) {
    // return (!JSON.parse(savedVisibility)?.view === false && Object.values(JSON.parse(savedVisibility)).length === 1) ? JSON.parse(savedVisibility) : {
    return (JSON.parse(savedVisibility)) ? JSON.parse(savedVisibility) : {
      view: true,
      id: false,
      title: true,
      date: true,
      time_start: true,
      duration: true,
      job: true,
      candidate: true,
      updated: true,
      type: true,
      company: true,
      status: true,
      location: true,
      action: true,
    };
    // }
    // if (!dataList.length > 0) {
    //   return {
    //     view: false
    //   }
    // }
  });

  const transformJobData = (jobs) => {
    if (!Array.isArray(jobs)) {
      return [];
    }
    return jobs.map((job) => {      
      const dynamicData = job?.dynamic_interview_data || {};
      const basicInfo = dynamicData.basic_info  || {};
      const scheduleInfo = dynamicData.schedule || dynamicData.Schedule || {};

      const getCandidateName = () => {
        if (Array.isArray(basicInfo.candidate) && basicInfo.candidate.length > 0) {
          return basicInfo.candidate.map(c => c.name || c).join(', ');
        }
        if (basicInfo.candidate) {
          if (Array.isArray(basicInfo.candidate)) {
            return basicInfo.candidate.map(c => c.name).join(', ');
          }
          return basicInfo.candidate.name;
        }
        return 'N/A';
      };

      const getCandidateId = () => {
        if (Array.isArray(job.candidate) && job.candidate.length > 0 && typeof job.candidate[0] === 'number') {
          return job.candidate[0];
        }
        if (basicInfo.candidate) {
          if (Array.isArray(basicInfo.candidate) && basicInfo.candidate.length > 0) {
            return basicInfo.candidate[0].id;
          }
          return basicInfo.candidate.id;
        }
        return null;
      };
      // console.log(getCandidateName());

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
        id: job.id,
        title: basicInfo.interview_title || basicInfo.title || job.title || 'N/A',
        candidate: getCandidateName(),
        // candidate: basicInfo.candidate.name || 'N/A',
        candidateId: getCandidateId(),
        created: job.created,
        date: formatDdMmYyyy(scheduleInfo.date),
        time_start: scheduleInfo.time || basicInfo.time_start || 'N/A',
        duration: scheduleInfo.duration || 'N/A',
        job: basicInfo.job?.name || (typeof job.job === 'object' ? job.job.title : job.job) || 'N/A',
        job_id: basicInfo.job?.id || (typeof job.job === 'object' ? job.job.id : job.job),
        company: job.company || 'N/A',
        status: job.status || 'N/A',
        location: basicInfo.interview_location?.name || 'N/A',
        updated: job.updated,
        type: basicInfo.interview_type || basicInfo.type || 'N/A',
        originalJob: job
      };
    });
  };

  useEffect(() => {
    const sourceData = Array.isArray(data) ? data : data?.data;
    if (sourceData) {
      setDataList(transformJobData(sourceData));
    }
  }, [data]);


  const handleClearFilter = () => {
    setQuery(initialQuery);
    setDataList(data?.list);
    refetch();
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
      const response = await applyInterviewFilter({ query: formattedQuery });
      setDataList(response?.data?.result || []);
    } catch (error) {
      console.error("Error applying filter:", error);
    }
  };

  const navigateCancel = () => {
    // navigate('/dashboard/app');
    navigate(-1);
  };

  const onDeletAssesmenteHandler = async (dataIndex) => {
    setOpen(false);
    setCurrentIndex(dataIndex);
    await deleteInterview(dataIndex);
    
  };

  useEffect(() => {
    refetch();
  }, [refetch]);


  useEffect(() => {
    if (deleteInterviewInfo.isSuccess) {
      showToast('success', deleteInterviewInfo.data?.msg || 'Interview deleted successfully');
      deleteInterviewInfo.reset();
      refetch();
    } else if (deleteInterviewInfo.isError) {
      const errorMessage = deleteInterviewInfo.error?.data?.msg || 
                         deleteInterviewInfo.error?.error || 
                         'Failed to delete interview';
      showToast('error', errorMessage);
      deleteInterviewInfo.reset();
      refetch();
    }
  }, [deleteInterviewInfo, refetch]);

  // const onJobViewModel = () => {
  //   setModelOpen(true);
  // };
  const [open, setOpen] = React.useState(false);

  const handleClickOpen = (id) => {
    setDeleteJobID(id)
    setOpen(true);
  };

  const handleClosee = () => {
    setOpen(false);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  const hasData = Array.isArray(dataList) && dataList.length > 0;

  const columns = !hasData ? [] :
    [

      {
        name: 'id',
        label: 'Interview Id',
        options: {
          filter: true,
          sort: true,
          display: interviewColumnVisibility.id,
          setCellProps: () => ({ 'data-label': 'Interview Id' }),
        },
      },
      {
        name: 'title',
        label: 'Interview Name',
        options: {
          display: interviewColumnVisibility.title,
          filter: true,
          sort: true,
          viewColumns: false,

          // setCellProps: () => ({ 'data-label': 'Interview Name' }),
          setCellProps: () => {
            if (!isMobile) {
              // Desktop view
              return {
                'data-label': 'Interview Name',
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
              'data-label': 'Interview Name'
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
          customBodyRender: (value, tableMeta) => {
            const dataIndex = tableMeta.rowIndex;
            const interviewId = tableMeta.currentTableData[dataIndex]?.data[0];
            // console.log(interviewId);
            
            return (
              <Button
                onClick={() => navigate(`/dashboard/interviews/perticularInterview/${interviewId}`)}
                sx={{
                  color: 'primary',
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
        name: 'date',
        label: 'Date',
        options: {
          display: interviewColumnVisibility.date,
          filter: true,
          sort: true,
          setCellProps: () => ({ 'data-label': 'Date' }),
          customBodyRender: (value, metaData) => value || 'N/A',
        },
      },
      {
        name: 'time_start',
        label: 'Time Start',
        options: {
          display: interviewColumnVisibility.time_start,
          filter: true,
          sort: true,
          setCellProps: () => ({ 'data-label': 'Time Start' }),
          customBodyRender: (value, metaData) => value || 'N/A',
        },
      },
      {
        name: 'duration',
        label: 'Duration',
        options: {
          display: interviewColumnVisibility.duration,
          filter: true,
          sort: true,
          setCellProps: () => ({ 'data-label': 'Time End' }),
          customBodyRender: (value, metaData) => value || 'N/A',
        },
      },
      {
        name: 'job',
        label: 'Job Title',
        options: {
          filter: true,
          sort: true,
          display: interviewColumnVisibility.job,
          setCellProps: () => ({ 'data-label': 'Job Title' }),
          customBodyRender: (value, metaData) => (
            <Button
              onClick={() => navigate(`/dashboard/candidate/jobDetails/${dataList[metaData.rowIndex]?.job_id}`)}
              sx={{
                color: 'primary',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: 'transparent',
                },
              }}
            >
              {value}
            </Button>
          ),
        },
      },
      {
        name: 'candidate',
        label: 'Candidate Name',
        options: {
          filter: true,
          sort: true,
          display: interviewColumnVisibility.candidate,
          setCellProps: () => ({ 'data-label': 'Candidate Name' }),
          customBodyRender: (value, metaData) => (
            <Button
              onClick={() => navigate(`/dashboard/candidate/perticularCandidate/${dataList[metaData.rowIndex]?.candidateId}`)}
              sx={{
                color: 'primary',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: 'transparent',
                },
              }}
            >
              {value}
            </Button>
          ),
        },
      },
      {
        name: 'updated',
        label: 'Modified date and time',
        options: {
          display: interviewColumnVisibility.updated,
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
        name: 'type',
        label: 'Type',
        options: {
          display: interviewColumnVisibility.type,
          filter: true,
          sort: true,
          setCellProps: () => ({ 'data-label': 'Type' }),
          customBodyRender: (value, metaData) => value || 'N/A',
        },
      },
      {
        name: 'status',
        label: 'Status',
        options: {
          display: interviewColumnVisibility.status,
          filter: true,
          sort: true,
          setCellProps: () => ({ 'data-label': 'Status' }),
          customBodyRender: (value, metaData) => value || 'N/A',
        },
      },
      {
        name: 'company',
        label: 'Company',
        options: {
          display: interviewColumnVisibility.company,
          filter: true,
          sort: true,
          setCellProps: () => ({ 'data-label': 'Company' }),
          customBodyRender: (value, metaData) => value.name || 'N/A',
        },
      },
      {
        name: 'location',
        label: 'Location',
        options: {
          display: interviewColumnVisibility.location,
          filter: true,
          sort: true,
          setCellProps: () => ({ 'data-label': 'Location' }),
          customBodyRender: (value, metaData) => value || 'N/A',
        },
      },
      {
        name: 'action',
        label: 'Action',
        options: {
          display: interviewColumnVisibility.action,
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

              <div>
                <Dialog
                  open={open}
                  onClose={handleClosee}
                  aria-labelledby="responsive-dialog-title"
                  sx={{ '& .MuiDialog-paper': { height: '200px' } }}
                >
                  <DialogTitle variant="h4">{'Delete'}</DialogTitle>
                  <DialogContent>
                    <DialogContentText>Are you sure you wan&#39;t to delete this interview?</DialogContentText>
                  </DialogContent>
                  <DialogActions>
                    <Button autoFocus onClick={handleClosee}>
                      Disagree
                    </Button>
                    <Button
                      onClick={() => onDeletAssesmenteHandler(deleteJobId)}
                      loading={dataIndex === currentIndex ? useDeleteInterviewMutation.isLoading : false}
                      autoFocus
                    >
                      Agree
                    </Button>
                  </DialogActions>
                </Dialog>
              </div>
              <CustomTooltip text="View Interview" >
                <Button
                  style={{ minWidth: 0, marginRight: '5px' }}
                  onClick={() => {
                    navigate(`/dashboard/interviews/perticularInterview/${dataList[dataIndex]?.id}`);
                  }}
                  color="info"
                >
                  <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                    <Iconify icon="carbon:view-filled" width={24} height={24} sx={{ color: 'blue' }} />
                  </ListItemIcon>
                </Button>
              </CustomTooltip>
              {/* {dataList[dataIndex]?.status !== "cancelled" && ( */}
                <CustomTooltip text={dataList[dataIndex]?.status === "cancelled" || dataList[dataIndex]?.status === "completed" ? "Cancelled Interview" : "Edit Interview"} >
                  <Button 
                    style={{ minWidth: 0 }} 
                    component={RouterLink} 
                    disabled={dataList[dataIndex]?.status === "cancelled" || dataList[dataIndex]?.status === "completed"}
                    to={`/dashboard/interviews/edit-interview/${dataList[dataIndex]?.id}`}
                  >
                    <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                      <Iconify icon="ep:edit" width={24} height={24} color={dataList[dataIndex]?.status === "cancelled" || dataList[dataIndex]?.status === "completed" ? "gray" : "blue"} />
                    </ListItemIcon>
                  </Button>
                </CustomTooltip>
              {/* )} */}
              {/* <Button
                style={{ minWidth: 0, margin: '0px 5px' }}
                // variant="contained"
                color="error"
                onClick={(e) => { e.preventDefault(); handleClickOpen(dataList[dataIndex]?.id) }}
                loading={dataIndex === currentIndex ? useDeleteInterviewMutation.isLoading : false}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="eva:trash-2-outline" width={24} height={24} color={'red'} />
                </ListItemIcon>
              </Button> */}
            </>
          )
        },
      },
    ];

  // const data = [
  //   { name: 'Joe James', status: labelStatus, action: editAndDeleteButton },
  //   { name: 'John Walsh', status: labelStatus, action: editAndDeleteButton },
  //   { name: 'Bob Herm', status: labelStatus, action: editAndDeleteButton },
  //   { name: 'James Houston', status: labelStatus, action: editAndDeleteButton },
  // ];

  useEffect(() => {
    localStorage.setItem('columnVisibilityInterview', JSON.stringify(interviewColumnVisibility));
  }, [interviewColumnVisibility]);

  const handleDeleteSelected = async () => {
    try {
      const results = await Promise.allSettled(
        idsToDelete.map(id => deleteInterview(id).unwrap())
      );
      
      const successfulDeletes = results.filter(r => r.status === 'fulfilled').length;
      const failedDeletes = results.filter(r => r.status === 'rejected').length;
      
      if (successfulDeletes > 0) {
        showToast('success', `Successfully deleted ${successfulDeletes} interview(s)`);
        refetch();
      }
      
      if (failedDeletes > 0) {
        showToast('error', `Failed to delete ${failedDeletes} interview(s)`);
      }
      
    } catch (error) {
      console.error('Error deleting interviews:', error);
      showToast('error', 'An error occurred while deleting interviews');
    } finally {
      setOpenDeleteDialog(false);
      setIdsToDelete([]);
    }
  };
  const CustomToolbarSelect = (selectedRows) => {

    const handleBulkDelete = () => {
      const ids = selectedRows.data.map(row => dataList[row.dataIndex].id);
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

  const tableConfig = DataTableOptionsModule();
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
    onColumnViewChange: (changedColumn, action) => {
      setInterviewColumnVisibility((prevVisibility) => ({
        ...prevVisibility,
        [changedColumn]: action === 'add',
      }));
    },
    onRowsDelete: (rowsDeleted) => {
      const ids = rowsDeleted.data.map(row => dataList[row.dataIndex].id);
      setIdsToDelete(ids);
      setOpenDeleteDialog(true);
    },
    textLabels: {
      body: {
        noMatch: (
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
  };

  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    if (parentElement) {
      parentElement.style.maxWidth = "100%";
    }
  }, [])

  return (
    <Page title="Interviews | Edjobster" id="changer" style={{ paddingTop: "30px", maxWidth: { lg: "100%" } }}>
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
          
          .MuiTableCell-root[data-label="Interview Name"] {
            position: sticky !important;
            left: 48px !important;
            z-index: 101 !important;
            background-color: #fff !important;
            min-width: 150px !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root[data-label="View"] {
            z-index: 102 !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root[data-label="Interview Name"] {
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
          
          .MuiTableCell-root[data-label="Interview Name"]::after {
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
        : <style>
          {`
        .MuiTableCell-root:first-child {
          position: sticky !important;
          left: 0px !important;
          z-index: 100 !important;
          width: 48px !important;
          min-width: 48px !important;
          max-width: 48px !important;
          background-color: #fff !important;

        }
        `}
        </style>}
      <Container sx={{maxWidth:'100% !important'}}>
        <SubHeader Title={"Interview"} Url={"/dashboard/NewInterview"} />
        {/* <Button onClick={toggleSidebar} startIcon={<Iconify icon={sidebarOpen ? 'eva:arrow-ios-back-fill' : 'eva:arrow-ios-forward-fill'} />}>
          {sidebarOpen ? 'Hide Filters' : 'Show Filters'}
        </Button> */}
        <Grid container spacing={2} style={{ padding: 0 }}>
          {/* {sidebarOpen && (
          <Grid item xs={12} md={3}>
            <Card sx={{ padding: 'inherit', height: '100%' }}>
              <Stack direction="column" spacing={2} sx={{ maxHeight:'600px', overflow:'auto',  marginRight: '16px' }}>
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
                    onClick={handleClearFilter}
                    sx={{ width: '200px'}}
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
                <MUIDataTable title={'Interview List'} data={dataList} columns={columns}
                  options={{
                    ...options,
                    responsive: 'standard',
                    scrollY: '400px',
                    scrollX: true,
                  }}
                />
              </TableContainer>
            </Card>
          </Grid>
        </Grid>
      </Container>
      <ConfirmationDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        title="Delete"
        message="Are you sure you want to delete the selected Interviews?"
        onConfirm={handleDeleteSelected}
      />
    </Page>
  );
};

export default Interviews;
