import React, { useState, useMemo, useEffect } from 'react';
import MUIDataTable from 'mui-datatables';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { LoadingButton } from '@mui/lab';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
// material
import { Card, Stack, Button, Container, Typography, ListItemIcon, Grid, DialogContent, TableContainer, Tooltip, } from '@mui/material';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
// components
import { formatQuery, QueryBuilder } from 'react-querybuilder';
import { QueryBuilderAntD } from '@react-querybuilder/antd';
import 'react-querybuilder/dist/query-builder.css';
import { sortedDataFn } from '../../../utils/getSortedData';
import { showToast } from '../../../utils/toast';

import Page from '../../../components/Page';

import Iconify from '../../../components/Iconify';
import {
  useGetAssesmentQuery,
  useDeleteAssesmentMutation,
  useUpdateAssesmentMutation,
  useAddAssesmentMutation,
  useApplyAssesmentFilterMutation
} from '../../../redux/services/main/AssesmentService';
import OperatorMappings from '../OperatorMappings';
import ConfirmationDialog from '../ConfirmationDialog';
// import DataTableOptions from '../../../components/DataTableOptions';
import SubHeader from '../../../components/header/SubHeader';
import DataTableOptionsModule from '../../../components/DataTableOptions/DataTableOptionsModule';
import edjobster09 from "../../../assets/images/edjobster09.png"
import CustomTooltip from '../../../components/CustomTooltip';


const initialQuery = {
  combinator: 'and',
  rules: [
    { field: 'name', operator: 'contains', value: '' },
  ]
};

const fields = [
  { name: 'name', label: 'Assesment Name', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'category_name', label: 'Category Name', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'owner_name', label: 'Owner Name', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'created_by', label: 'Created by', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().text },
  { name: 'created', label: 'Date Created', valueSources: ['value'], groupNumber: 1, comparator: '=', inputType: 'text', operators: OperatorMappings().date },

];

const addGroupAction = (props) => null;

const Assessments = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    if (parentElement) {
      parentElement.style.maxWidth = "100%";
    }
  }, [])
  const { data, refetch } = useGetAssesmentQuery();
  const [filteredData, setFilteredData] = useState(
data?.data
  );
  useEffect(() => {
    if (data?.data) {
      setFilteredData(
        data.data
      );
    }
  }, [data?.data]);

  const [addAssesment, addAssesmentInfo] = useAddAssesmentMutation();
  const [updateAssesment, updateAssesmentInfo] = useUpdateAssesmentMutation();
  const [deleteAssesment, deleteAssesmentInfo] = useDeleteAssesmentMutation();
  const [applyAssesmentFilter, applyAssesmentFilterInfo] = useApplyAssesmentFilterMutation();
  const [currentIndex, setCurrentIndex] = useState(null);
  const [open, setOpen] = React.useState(false);
  const [modalName, setModalName] = useState('add');
  const [btnLoader, setBtnLoader] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editmodalOpen, setEditModalOpen] = useState(false);
  const [deleteAssesmentId, setDeleteAssesmentID] = useState()
  const [query, setQuery] = useState(initialQuery);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);
  const [assessmentColumnVisibility, setAssessmentColumnVisibility] = useState(() => {
    const savedVisibility = localStorage.getItem('columnVisibilityAssessment');
    return savedVisibility ? JSON.parse(savedVisibility) : {
      view: true,
      id: false,
      name: true,
      owner_name: true,
      form: true,
      category_name: true,
      created_by: true,
      created: true,
      updated: true,
      action: true,
    };
  });

  const handleClearFilter = () => {
    setQuery(initialQuery);
    setFilteredData(data?.data);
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
      const response = await applyAssesmentFilter({ query: formattedQuery });
      setFilteredData(response?.data?.result || []);
    } catch (error) {
      console.error("Error applying filter:", error);
    }
  };


  const [addValue, setAddvalue] = useState({ name: '' });
  const [editValue, setEditvalue] = useState({ name: '' });

  const modalHandleClose = () => {
    setModalOpen(false);
    setEditModalOpen(false);
  };
  const navigateCancel = () => {
    // navigate('/dashboard/app');
    navigate(-1);
  };

  const handleClosee = () => {
    setOpen(false);
  };

  const [active, setActive] = React.useState(false);

  const handleeClosee = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }

    setActive(false);
  };
  // console.log('data is fetching form assesment', filteredData);
  const sortData = useMemo(() => {
    const sortresult = sortedDataFn(filteredData);
    return sortresult;
  }, [filteredData]);
  // console.log('data of assesment', filteredData);
  // Add Assesment handler

  const addClickHandler = async () => {
    setBtnLoader(true);
    if (modalName === 'Add') {
      // console.log('addValue :', addValue);
      await addAssesment(addValue);
      modalHandleClose(false);
    }
    if (modalName === 'Edit') {
      await updateAssesment(editValue);
      modalHandleClose(false);
    } else {
      console.log(modalName);
    }
  };
  const handleClickOpen = (id) => {
    setDeleteAssesmentID(id)
    setOpen(true);
  };
  // Edit Assesment Handler

  useEffect(() => {
    if (addAssesmentInfo.isSuccess) {
      setModalOpen(false);
      refetch();
      showToast('success', 'Assesments successfully added.');
      setBtnLoader(false);
      addAssesmentInfo.reset();
      setAddvalue({ name: '' });
    }
    if (addAssesmentInfo.isError) {
      showToast('error', addAssesmentInfo.error.data.msg);
      setBtnLoader(false);
      addAssesmentInfo.reset();
    }
    if (updateAssesmentInfo.isSuccess) {
      setModalOpen(false);
      showToast('success', 'Assessments Category successfully edited.');
      refetch();
      setBtnLoader(false);
      addAssesmentInfo.reset();
    }
    if (updateAssesmentInfo.isError) {
      showToast('error', updateAssesmentInfo.error.data.msg);
      setBtnLoader(false);
      updateAssesmentInfo.reset();
    }
  }, [modalOpen, addAssesmentInfo, setModalOpen, refetch, setBtnLoader, addValue, setAddvalue, updateAssesmentInfo]);

  // Delete Assesment handler
  const onDeletAssesmenteHandler = async (dataIndex, id) => {
    setActive(true);
    setOpen(false);
    setCurrentIndex(dataIndex);
    await deleteAssesment(id);
  };
  useEffect(() => {
    refetch();
  }, [refetch]);
  useEffect(() => {
    if (deleteAssesmentInfo.isSuccess) {
      showToast('success', deleteAssesmentInfo.data.msg);
      deleteAssesmentInfo.reset();
      refetch();
    }
    if (deleteAssesmentInfo.isError) {
      showToast('error', deleteAssesmentInfo.error.data.msg);
      deleteAssesmentInfo.reset();
      refetch();
    }
  }, [deleteAssesmentInfo, refetch]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  const hasData = Array.isArray(filteredData) && filteredData.length > 0;

  const columns = !hasData ? [] : [
    
    {
      name: 'id',
      label: 'ID',
      options: {
        filter: true,
        sort: true,
        display: assessmentColumnVisibility.id,
        setCellProps: () => ({ 'data-label': 'ID' }),
      },
    },
    {
      name: 'name',
      label: 'Name',
      options: {
        display: assessmentColumnVisibility.name,
        filter: true,
        sort: true,
        viewColumns: false,
        // setCellProps: () => ({ 'data-label': 'Name' }),
        setCellProps: () => {
          if (!isMobile) {
            // Desktop view
            return {
              'data-label': 'Name',
              style: {
                position: 'sticky',
                left: '48px',
                zIndex: 101,
                backgroundColor: '#fff',
                minWidth: '150px',
                boxShadow: 'inset -1px 0 0 rgba(0,0,0,0.14), 2px 0 4px rgba(0,0,0,0.08)'  // add
              }
            }
          }
          return {
            'data-label': 'Name'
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
                boxShadow: 'inset -1px 0 0 rgba(0,0,0,0.14), 2px 0 4px rgba(0,0,0,0.08)'  // add
              }
            }
          }
        },
        customBodyRender: (value, tableMeta) => {
          // Find the row data using ID instead of relying on rowIndex
          const id = tableMeta.rowData?.[0]; // Assuming ID is at column index 1
          const rowData = filteredData?.find(item => item.id === id);

          const assessmentName = rowData?.name || value || 'N/A';
          const assessmentCategoryName = rowData?.category_name || rowData?.category || value || 'N/A';

          return (
            <Button
              onClick={() => {
                if (rowData) {
                  navigate(`/dashboard/assessments/assessment-preview`, {
                    state: { ...rowData, assessmentId: id, categoryName: assessmentCategoryName }
                  });
                } else {
                  console.error("Error: Correct row data not found for ID:", id);
                }
              }}
              sx={{
                color: 'primary',
                textTransform: 'none',
                '&:hover': { backgroundColor: 'transparent' },
              }}
            >
              {assessmentName}
            </Button>
          );
        },
      },
    },

    {
      name: 'owner_name',
      label: 'Owner',
      options: {
        display: assessmentColumnVisibility.owner_name,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Owner' }),

        customBodyRender: (value, metaData) => {

          const owner = value || (filteredData && filteredData[metaData.rowIndex]?.company__admin__username) || 'N/A';

          return owner;
        },
      },
    },
    {
      name: 'category_name',
      label: 'Category',
      options: {
        display: assessmentColumnVisibility.category_name,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Category' }),
        customBodyRender: (value, tableMeta) => {
          // Find the row data using ID instead of relying on rowIndex
          const id = tableMeta.rowData?.[0]; // Assuming ID is at column index 1
          const rowData = filteredData?.find(item => item.id === id);

          // Get the name from dynamic_assessment_data.Education.name
          const assessmentCategoryName = rowData?.dynamic_assessment_data?.Assessment?.assessment_category?.name || value;
          return assessmentCategoryName;
        },
      },
    },
    {
      name: 'created_by',
      label: 'Created by',
      options: {
        display: assessmentColumnVisibility.created_by,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Category' }),
        customBodyRender: (value, metaData) => {

          const created = value || (filteredData && filteredData[metaData.rowIndex]?.created_by__first_name) || '';

          return created;
        },
      },
    },
    {
      name: 'created',
      label: 'Date Created',
      options: {
        display: assessmentColumnVisibility.created,
        filter: true,
        sort: true,
        setCellProps: () => ({ 'data-label': 'Date Created' }),
        // customHeadRender: (columnMeta) => (
        //   <th className="state-header" style={{ color: '#334D6E', opacity: '0.5' }}>{columnMeta.label}</th>
        // ),
        customBodyRender: (value, tableMeta, updateValue) => {
          if (value && typeof value === 'string') {
            const originalDate = new Date(value);
            const formattedDate = `${(originalDate.getMonth() + 1).toString().padStart(2, '0')}/${originalDate.getDate().toString().padStart(2, '0')}/${originalDate.getFullYear()}`;
            return (
              <div>
                {formattedDate}
              </div>
            );
          }
          return (
            <div>
              { }
            </div>
          );
        },
      },
    },
    {
      name: 'updated',
      label: 'Modified date and time',
      options: {
        display: assessmentColumnVisibility.updated,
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
      name: 'action',
      label: 'Action',
      options: {
        display: assessmentColumnVisibility.action,
        filter: false,
        sort: false,
        // setCellProps: () => ({ 'data-label': 'Action' }),
        setCellProps: () => {
          if (!isMobile) {
            // Desktop view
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
                boxShadow: 'inset 1px 0 0 rgba(0,0,0,0.14)'  // add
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
                boxShadow: 'inset 1px 0 0 rgba(0,0,0,0.14)'  // add
              }
            };
          }
        },
        // customHeadRender: (columnMeta) => (
        //   <th className="state-header" style={{ color: '#334D6E', opacity: '0.5' }}>{columnMeta.label}</th>
        // ),
        customBodyRenderLite: (dataIndex) => {
          const rowData = filteredData?.find(item => item.id === filteredData?.[dataIndex].id);
          return(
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
                Interview Deleted!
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
                  <DialogContentText>Are you sure you wan&#39;t to delete this assessment?</DialogContentText>
                  {/* <Button autoFocus onClick={handleClosee}>
                    Disagree
                  </Button>
                  <Button
                    onClick={() => onDeletAssesmenteHandler(dataIndex, deleteAssesmentId)}
                    loading={dataIndex === currentIndex ? useDeleteAssesmentMutation.isLoading : false}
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
                    onClick={() => onDeletAssesmenteHandler(dataIndex, deleteAssesmentId)}
                    loading={dataIndex === currentIndex ? useDeleteAssesmentMutation.isLoading : false}
                    autoFocus
                  >
                    Agree
                  </Button>
                </DialogActions>
              </Dialog>
            </div>

            <CustomTooltip text="View Assessment">
              <Button
                onClick={() => {
                  if (rowData) {
                    navigate(`/dashboard/assessments/assessment-preview`, {
                      state: { ...rowData, assessmentId: rowData.id, categoryName: rowData.category_name }
                    });
                  } else {
                    console.error("Error: Correct row data not found for ID:", filteredData?.[dataIndex].id);
                  }
                }}
                style={{ minWidth: 0, marginRight: '5px' }}
                color="info"
                // sx={{
                //   color: 'primary',
                //   textTransform: 'none',
                //   '&:hover': { backgroundColor: 'transparent' },
                // }}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="carbon:view-filled" width={24} height={24} sx={{ color: 'blue' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip>
            <CustomTooltip text="Edit Assessment"  >
              <Button
                style={{ minWidth: 0 }}
                // variant="contained"
                component={RouterLink}
                to={`/dashboard/assessments/edit-assessment/${filteredData?.[dataIndex].id}`}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="ep:edit" width={24} height={24} sx={{ color: 'blue' }} />
                </ListItemIcon>
              </Button>
            </CustomTooltip>

            {/* <LoadingButton
              style={{ minWidth: 0, margin: '0px 5px' }}
              // variant="contained"
              color="error"
              onClick={() => handleClickOpen(filteredData?.[dataIndex].id)}
              // onClick={() => onDeletAssesmenteHandler(dataIndex)}
              loading={dataIndex === currentIndex ? useDeleteAssesmentMutation.isLoading : false}
            >
              <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                <Iconify icon="eva:trash-2-outline" width={24} height={24} sx={{ color: 'red' }} />
              </ListItemIcon>
            </LoadingButton> */}
          </>
        )}
      },
    },
  ];

  useEffect(() => {
    localStorage.setItem('columnVisibilityAssessment', JSON.stringify(assessmentColumnVisibility));
  }, [assessmentColumnVisibility]);

  const handleDeleteSelected = async () => {
    try {
      await Promise.all(idsToDelete.map(id => deleteAssesment(id)));
      showToast('success', 'Selected Assessments deleted successfully');
      refetch();
    } catch (error) {
      showToast('error', 'Failed to delete selected Assessments');
    } finally {
      setOpenDeleteDialog(false);
      setIdsToDelete([]);
    }
  };

  const CustomToolbarSelect = (selectedRows) => {
    const handleBulkDelete = () => {
      const ids = selectedRows.data.map(row => filteredData[row.dataIndex].id);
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
      setAssessmentColumnVisibility((prevVisibility) => ({
        ...prevVisibility,
        [changedColumn]: action === 'add',
      }));
    },
    onRowsDelete: (rowsDeleted) => {
      const ids = rowsDeleted.data.map(row => filteredData[row.dataIndex].id);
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
    // parentElement.style.paddingTop = "90px"
  }, [])

  return (
    <Page title="Assessments | Edjobster" id="changer" style={{ maxWidth: { lg: "100%" } }}>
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
          
          .MuiTableCell-root[data-label="Name"] {
            position: sticky !important;
            left: 48px !important;
            z-index: 101 !important;
            background-color: #fff !important;
            min-width: 150px !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root[data-label="View"] {
            z-index: 102 !important;
          }
          
          .MuiTableHead-root .MuiTableCell-root[data-label="Name"] {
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
          
          .MuiTableCell-root[data-label="Name"]::after {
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
       ''
      </style>
      }
      <Container maxWidth={false} sx={{ width: '100%' }}>
        <SubHeader Title={"Assessment"} Url={"/dashboard/assessments/create-assessment"} />
        {/* <Button onClick={toggleSidebar} startIcon={<Iconify icon={sidebarOpen ? 'eva:arrow-ios-back-fill' : 'eva:arrow-ios-forward-fill'} />}>
          {sidebarOpen ? 'Hide Filters' : 'Show Filters'}
        </Button> */}
        <Grid container spacing={2} style={{ padding: 0 }}>
          {/* {sidebarOpen && (
          <Grid item xs={12} md={3}>
            <Card sx={{ padding: 'inherit', height: '100%' }}>
              <Stack direction="column" spacing={2} sx={{ maxHeight:'600px', overflowY:'auto',  marginRight: '16px' }}>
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
                    sx={{ width: '200px' }}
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
            <Card>
              <TableContainer>
                <MUIDataTable title={'Assessments List'} data={filteredData} columns={columns}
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
        message="Are you sure you want to delete the selected Assessments?"
        onConfirm={handleDeleteSelected}
      />
    </Page>
  );
};

export default Assessments;