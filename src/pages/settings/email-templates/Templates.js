import React, { useState, useMemo, useEffect } from 'react';
import MUIDataTable from 'mui-datatables';
import { filter } from 'lodash';
import { sentenceCase } from 'change-case';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { LoadingButton } from '@mui/lab';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import useMediaQuery from '@mui/material/useMediaQuery';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { useTheme } from '@mui/material/styles';
// material
import {
  Card,
  Table,
  Stack,
  Avatar,
  Button,
  Checkbox,
  TableRow,
  TableBody,
  TableCell,
  Container,
  Typography,
  TableContainer,
  TablePagination,
  ListItemIcon,
  DialogContent,
  Grid,
  Tabs,
  Tab,
  Box,
} from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { ToastContainer } from 'react-toastify';
import {
  useGetEmailTamplateQuery,
  useGetEmailVariableTamplateQuery,
  useDeleteEmailTemplateMutation,
  useUpdateEmailTemplateMutation,
} from '../../../redux/services/settings/EmailTamplateService';
import { useGetEmailCategoryQuery } from '../../../redux/services/settings/EmailCategoryService';
import { sortedDataFn } from '../../../utils/getSortedData';
import { showToast } from '../../../utils/toast';

// components
import EmailModalTemplates from '../../../components/email-templates/EmailModalTemplates';
import Page from '../../../components/Page';
import Label from '../../../components/Label';
import Iconify from '../../../components/Iconify';
import ConfirmationDialog from '../../main/ConfirmationDialog';
import UnsubscribeEditor from './UnsubscribeEditor';
import OrganizationalEmail from './OrganizationalEmail';
import { useLazyCheckFeatureAvailabilityQuery } from '../../../redux/services/feature/FeatureService';
// import OrganizationalEmail from './OrganizationalEmail';
// import OrganizationalEmail from './OrganizationalEmail';

// TabPanel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const Templates = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const fullScreen = useMediaQuery(theme.breakpoints.down('md'));

  // Tab state
  const [tabValue, setTabValue] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editmodalOpen, setEditModalOpen] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);
  const { data = [], isLoading, refetch } = useGetEmailTamplateQuery();
  const { data: categoryData, isLoading: isCategoryLoading } = useGetEmailCategoryQuery();
  const { data: variableData, isLoading: isVariableLoading } = useGetEmailVariableTamplateQuery();
  const [DeleteEmailTemplate, DeleteEmailTemplateInfo] = useDeleteEmailTemplateMutation();
  const [triggerFeatureCheck, { data: featureData, error }] = useLazyCheckFeatureAvailabilityQuery();

  const [currentIndex, setCurrentIndex] = useState(null);
  const [modalName, setModalName] = useState('add');
  const [editValue, setEditValue] = useState();

  useEffect(() => {
    refetch();
    triggerFeatureCheck("Email_Templates,total_records")
  }, []);

  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    if (parentElement) {
      parentElement.style.maxWidth = "100%";
    }
  }, []);

  // Tab change handler
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const modalHandleClose = (value) => {
    setModalOpen(value);
    setEditModalOpen(value);
    refetch();
  };

  // Show Data In Table
  const [active, setActive] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const handleeClosee = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }

    setActive(false);
  };
  const handleClosee = () => {
    setOpen(false);
  };
  const handleClickOpen = () => {
    setOpen(true);
  };

  const sortData = useMemo(() => {
    const sortresult = sortedDataFn(data.data);
    return sortresult;
  });

  const navigateCancel = () => {
    navigate('/dashboard/InstituteSettings/settings');
  };

  const addNewTemplatesHandler = () => {
    setModalOpen(true);
  };

  const onEditModalHandler = (dataIndex) => {
    setEditModalOpen(true);
    const dataArr = sortData;
    const currentDataObj = dataArr[dataIndex];
    setEditValue(currentDataObj);
    setModalName('Edit');
  };

  /// delete email template
  const onEmailTemplateDeleteHandler = async (dataIndex) => {
    setOpen(false);
    setActive(true);
    setCurrentIndex(dataIndex);
    const dataArr = formattedData;
    const currentDataObj = dataArr[dataIndex];
    await DeleteEmailTemplate(currentDataObj.id);
  };

  useEffect(() => {
    if (DeleteEmailTemplateInfo.isSuccess) {
      showToast('success', DeleteEmailTemplateInfo.data.msg);
      DeleteEmailTemplateInfo.reset();
      refetch();
    }
    if (DeleteEmailTemplateInfo.isError) {
      showToast('error', DeleteEmailTemplateInfo.error.data.msg);
      DeleteEmailTemplateInfo.reset();
      refetch();
    }
  }, [DeleteEmailTemplateInfo, refetch, categoryData]);

  const getTypeLabel = (type) => {
    switch (type) {
      case 'C':
        return 'Candidate';
      case 'I':
        return 'Internal';
      default:
        return 'Unknown'; // Fallback for any other types
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' };
    return new Date(dateString).toLocaleString(undefined, options);
  };

  // Assuming you have a data array that includes the created and updated fields
  const formattedData = data?.data?.map(item => ({
    ...item,
    created: formatDate(item.created),
    updated: formatDate(item.updated),
    type: getTypeLabel(item.type),
  }));

  const columns = [
    {
      name: 'id',
      label: 'id',
      options: {
        filter: true,
        sort: true,
      },
    },
    {
      name: 'name',
      label: 'Name',
      options: {
        filter: true,
        sort: true,
        setCellProps: () => ({ style: { maxWidth: '250px' } }),
      },
    },
    {
      name: 'category_name',
      label: 'Category Name',
      options: {
        filter: true,
        sort: true,
        setCellProps: () => ({ style: { maxWidth: '250px' } }),
      },
    },
    {
      name: 'subject',
      label: 'Subject',
      options: {
        filter: true,
        sort: true,
      },
    },
    {
      name: 'type',
      label: 'Type',
      options: {
        filter: true,
        sort: true,
      },
    },
    {
      name: 'created',
      label: 'Created Date',
      options: {
        filter: true,
        sort: true,
      },
    },
    {
      name: 'updated',
      label: 'Modify Date',
      options: {
        filter: true,
        sort: true,
      },
    },
    {
      name: 'action',
      label: 'Action',
      options: {
        filter: false,
        sort: false,
        customBodyRenderLite: (dataIndex) => {
          const rowData = formattedData[dataIndex];
          const isDisabled = rowData?.company === null && data.role !== "superuser";

          return (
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
                  sx={{ '& .MuiDialog-paper': { minHeight: '200px' } }}
                >
                  <DialogTitle variant="h4">{'Delete'}</DialogTitle>
                  <DialogContent>
                    <DialogContentText>Are you sure you wan&#39;t to delete this template?</DialogContentText>
                  </DialogContent>
                  <DialogActions>
                    <Button autoFocus onClick={handleClosee}>
                      Disagree
                    </Button>
                    <Button
                      onClick={() => onEmailTemplateDeleteHandler(dataIndex)}
                      loading={dataIndex === currentIndex ? useDeleteEmailTemplateMutation.isLoading : false}
                      autoFocus
                    >
                      Agree
                    </Button>
                  </DialogActions>
                </Dialog>
              </div>
              <Button
                style={{ minWidth: 0 }}
                onClick={() => navigate(`/dashboard/updateEmail/${formattedData[dataIndex]?.id}`)}
                disabled={isDisabled}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="ep:edit" width={24} height={24} color={isDisabled ? "lightgrey" : 'blue'} />
                </ListItemIcon>
              </Button>
              <LoadingButton
                style={{ minWidth: 0, margin: '0px 5px' }}
                // variant="contained"
                color="error"
                onClick={handleClickOpen}
                // onClick={() => onEmailTemplateDeleteHandler(dataIndex)}
                loading={dataIndex === currentIndex ? useDeleteEmailTemplateMutation.isLoading : false}
                disabled={isDisabled}
              >
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="eva:trash-2-outline" width={24} height={24} color={isDisabled ? "lightgrey" : 'red'} />
                </ListItemIcon>
              </LoadingButton>
            </>
          )
        },
      },
    },
  ];

  const labelStatus = (
    <Label variant="ghost" color={'success'}>
      {sentenceCase('active')}
    </Label>
  );

  const editAndDeleteButton = (
    <>
      <Button onClick={onEditModalHandler}>
        <ListItemIcon style={{ justifyContent: 'center' }}>
          <Iconify icon="eva:edit-fill" width={24} height={24} />
        </ListItemIcon>
      </Button>
      <Button>
        <ListItemIcon style={{ justifyContent: 'center' }}>
          <Iconify icon="eva:trash-2-outline" width={24} height={24} />
        </ListItemIcon>
      </Button>
    </>
  );

  const handleDeleteSelected = async () => {
    try {
      await Promise.all(idsToDelete.map(id => DeleteEmailTemplate(id)));
      showToast('success', 'Selected Templates deleted successfully');
      refetch();
    } catch (error) {
      showToast('error', 'Failed to delete selected Templates');
    } finally {
      setOpenDeleteDialog(false);
      setIdsToDelete([]);
    }
  };

  const options = {
    filterType: 'dropdown',
    responsive: 'standard', // or 'vertical', 'simple'
    filter: true,
    download: true,
    print: true,
    // selectableRows: 'multiple',
    rowsPerPage: 10, // Adjust as needed
    rowsPerPageOptions: [10, 20, 30], // Adjust as needed
    // customToolbarSelect: () => {}, // Customize toolbar if needed
    viewColumns: true,
    onRowsDelete: (rowsDeleted) => {
      const ids = rowsDeleted.data.map(row => formattedData[row.dataIndex].id);
      setIdsToDelete(ids);
      setOpenDeleteDialog(true);
    },
  };

  const getInputValue = (value) => {
    console.log('value', value);
  };

const globalUser = JSON.parse(localStorage.getItem("globalUser"));
  const isTrial = globalUser?.account?.is_trial;

  return (
    <Page title="Email Templates | Edjobster" id="changer" style={{ maxWidth: { lg: "100%" },paddingTop: `${isTrial ? "30px" : "0px"}` }}>
      <ToastContainer />
      <Container maxWidth={false} sx={{ width: '100%' }}>
        {/* Header with back button and title */}
        <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={2} style={{ paddingLeft: "0px" }}>
          <Container
            sx={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              paddingLeft: "0px",
            }}
          >
            {/* <div className="backbutton tt-back" style={{ display: 'flex' }}>
              <ArrowBackIosIcon
                onClick={navigateCancel}
                sx={{
                  cursor: 'pointer',
                }}
              />
            </div> */}

          </Container>
        </Stack>

        {/* Tabs */}
        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="template tabs">
              <Tab label="Email Templates" {...a11yProps(0)} />
              {/* <Tab label="Mail Merge Templates" {...a11yProps(1)} /> */}
              {/* <Tab label="SMS Templates" {...a11yProps(2)} /> */}
              {/* <Tab label="Job Templates" {...a11yProps(3)} /> */}
              <Tab label="Organizational Email" {...a11yProps(1)} />
              <Tab label="Unsubscribe Link" {...a11yProps(2)} />
            </Tabs>
          </Box>

          {/* Tab Panel 0 - Email Templates */}
          <TabPanel value={tabValue} index={0}>
            <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={3}>
              <Typography variant="h4" color="textPrimary">
                Email Templates
              </Typography>
              <Button
                style={{ width: isMobile ? "100%" : "250px", height: "46px", marginTop: isMobile ? "10px" : "" }}
                variant="contained"
                component={RouterLink}
                to="/dashboard/createEmail"
                disabled={!featureData?.isAvailable}
                startIcon={
                  <Iconify
                    icon="eva:plus-fill"
                    sx={{
                      height: '35px',
                    }}
                  />
                }
              >
                Create Template
              </Button>
            </Stack>

            <TableContainer>
              <MUIDataTable title={'Templates List'} data={formattedData} columns={columns} options={options} />
            </TableContainer>
          </TabPanel>

          {/* Tab Panel 1 - Mail Merge Templates */}
          {/* <TabPanel value={tabValue} index={1}>
            <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={3}>
              <Typography variant="h4" color="textPrimary">
                Mail Merge Templates
              </Typography>
              <Button
                style={{ width: isMobile ? "100%" : "250px", height: "46px", marginTop: isMobile ? "10px" : "" }}
                variant="contained"
                startIcon={
                  <Iconify
                    icon="eva:plus-fill"
                    sx={{
                      height: '35px',
                    }}
                  />
                }
              >
                Create Mail Merge Template
              </Button>
            </Stack>
            <Typography variant="body1" color="textSecondary">
              Mail merge templates content will go here
            </Typography>
          </TabPanel> */}

          {/* Tab Panel 2 - SMS Templates */}
          {/* <TabPanel value={tabValue} index={2}>
            <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={3}>
              <Typography variant="h4" color="textPrimary">
                SMS Templates
              </Typography>
              <Button
                style={{ width: isMobile ? "100%" : "250px", height: "46px", marginTop: isMobile ? "10px" : "" }}
                variant="contained"
                startIcon={
                  <Iconify
                    icon="eva:plus-fill"
                    sx={{
                      height: '35px',
                    }}
                  />
                }
              >
                Create SMS Template
              </Button>
            </Stack>
            <Typography variant="body1" color="textSecondary">
              SMS templates content will go here
            </Typography>
          </TabPanel> */}

          {/* Tab Panel 3 - Job Templates */}
          {/* <TabPanel value={tabValue} index={3}>
            <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={3}>
              <Typography variant="h4" color="textPrimary">
                Job Templates
              </Typography>
              <Button
                style={{ width: isMobile ? "100%" : "250px", height: "46px", marginTop: isMobile ? "10px" : "" }}
                variant="contained"
                startIcon={
                  <Iconify
                    icon="eva:plus-fill"
                    sx={{
                      height: '35px',
                    }}
                  />
                }
              >
                Create Job Template
              </Button>
            </Stack>
            <Typography variant="body1" color="textSecondary">
              Job templates content will go here
            </Typography>
          </TabPanel> */}

          {/* Tab Panel 4 - Organizational Email */}
          <TabPanel value={tabValue} index={1}>
            <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={3}>
              {/* <Typography variant="h4" color="textPrimary">
                Organizational Email
              </Typography>
              <Button
                style={{ width: isMobile ? "100%" : "250px", height: "46px", marginTop: isMobile ? "10px" : "" }}
                variant="contained"
                // to="/dashboard/"

                startIcon={
                  <Iconify
                    icon="eva:plus-fill"
                    sx={{
                      height: '35px',
                    }}
                  />
                }
              >
                Create Organizational Email
              </Button>  */}
            </Stack>
            <Typography variant="body1" color="textSecondary">
              <OrganizationalEmail />
            </Typography>
          </TabPanel>

          {/* Tab Panel 5 - Unsubscribe Link */}
          {(() => {
            if (tabValue === 2) {
              return (
                <TabPanel value={tabValue} index={2}>
                  <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={3}>
                    <Typography variant="h4" color="textPrimary">
                      Unsubscribe Link
                    </Typography>
                  </Stack>
                  <Typography variant="body1" color="textSecondary">
                    <UnsubscribeEditor />
                  </Typography>
                </TabPanel>
              )
            }
          })()}

        </Card>
      </Container>

      {/* Existing Modals */}
      <EmailModalTemplates
        open={modalOpen}
        handleClose={modalHandleClose}
        label="Add List"
        type="text"
        textBoxLabel="List Name"
        id="listName"
        name="list"
        autocomplete="off"
        getInputValue={getInputValue}
        buttonLabel="Add List"
        categoryData={categoryData?.data}
        variableData={variableData?.data}
      />
      <EmailModalTemplates
        open={editmodalOpen}
        handleClose={modalHandleClose}
        label="Edit List"
        type="text"
        textBoxLabel="List Name"
        id="editListName"
        name="list"
        getInputValue={getInputValue}
        buttonLabel="Update List"
        categoryData={categoryData?.data}
        variableData={variableData?.data}
        emailTemplateData={editValue}
      />
      <ConfirmationDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        title="Delete"
        message="Are you sure you want to delete the selected Templates?"
        onConfirm={handleDeleteSelected}
      />
    </Page>
  );
};

export default Templates;