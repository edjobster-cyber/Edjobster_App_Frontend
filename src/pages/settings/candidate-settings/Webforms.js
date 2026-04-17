import React, { useState, useEffect, useMemo } from 'react';
import MUIDataTable from 'mui-datatables';
import { sentenceCase } from 'change-case';
import { Link, Link as RouterLink, useNavigate } from 'react-router-dom';
import { LoadingButton } from '@mui/lab';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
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
  Card, Stack, Button, Container,
  Typography, ListItemIcon, DialogContent,
  Grid,
  TableContainer
} from '@mui/material';
// components
import { showToast } from '../../../utils/toast';
import { sortedDataFn } from '../../../utils/getSortedData';
import {
  useGetWebformQuery, useDeleteWebformMutation
} from '../../../redux/services/settings/WebformService';
// import { useGetWebformFieldsQuery } from '../../../redux/services/settings/FieldServices';
import Page from '../../../components/Page';
import Label from '../../../components/Label';
import Iconify from '../../../components/Iconify';
import WebFormsModal from '../../../components/webform/WebFormModal';
import ConfirmationDialog from '../../main/ConfirmationDialog';
import { useLazyCheckFeatureAvailabilityQuery } from '../../../redux/services/feature/FeatureService';

const Webforms = () => {
  const navigate = useNavigate()
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
  const [modalOpen, setModalOpen] = useState(false);
  const [editmodalOpen, setEditModalOpen] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);
  const { data = [], isLoading, refetch } = useGetWebformQuery();
  const [triggerFeatureCheck, { data: featureData, error }] = useLazyCheckFeatureAvailabilityQuery();
  useEffect(() => {
    refetch()
    triggerFeatureCheck("Web_Forms,total_records")
  }, [data])
  const [DeleteWebform, DeleteWebformInfo] = useDeleteWebformMutation();


  const [btnLoader, setBtnLoader] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);

  const [modalName, setModalName] = useState('add');
  // const { data: webFormFieldsData } = useGetWebformFieldsQuery();

  const [editValue, setEditValue] = useState()

  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    if (parentElement) {
      parentElement.style.maxWidth = "100%";
    }
  }, []);

  const navigateCancel = () => {
    navigate("/dashboard/InstituteSettings/settings")
  }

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
  const handleClickOpen = (id) => {
    setCurrentIndex(id);
    setOpen(true);
  };

  const modalHandleClose = (value) => {
    setModalOpen(value);
    setEditModalOpen(value);
    refetch();
  };
  const modaEditlHandleClose = (value) => {
    setModalOpen(value);
    setEditModalOpen(value);
    refetch();
  };

  const sortData = useMemo(() => {
    const sortresult = sortedDataFn(data.data);
    return sortresult;
  });

  const addNewWebformHandler = () => {
    setModalOpen(true);
  };

  const onEditModalHandler = (dataIndex) => {
    setEditModalOpen(true);
    setEditValue(data.data[dataIndex])
  };
  // delete Handler

  const onDeleteHandler = async (dataIndex) => {
    setOpen(false);
    setActive(true);
    await DeleteWebform(dataIndex);
  };

  useEffect(() => {
    if (DeleteWebformInfo.isSuccess) {
      showToast('success', DeleteWebformInfo.data.msg);
      DeleteWebformInfo.reset();
      refetch();
      setCurrentIndex('');
    }
    if (DeleteWebformInfo.isError) {
      showToast('error', DeleteWebformInfo.error.data.msg);
      DeleteWebformInfo.reset();
      refetch();
    }
  }, [DeleteWebformInfo, refetch]);

  const columns = [
    {
      name: 'id',
      label: 'ID',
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
      },
    },

    {
      name: 'action',
      label: 'Action',
      options: {
        filter: false,
        sort: false,
        setCellHeaderProps: () => ({ style: { textAlign: 'left' } }),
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
                webform Deleted!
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
                  <DialogContentText>Are you sure you wan&#39;t to delete this webform?</DialogContentText>
                </DialogContent>
                <DialogActions>
                  <Button autoFocus onClick={handleClosee}>
                    Disagree
                  </Button>
                  <Button
                    onClick={() => onDeleteHandler(currentIndex)}
                    // loading={dataIndex === currentIndex ? useDeleteWebformMutation.isLoading : false}
                    autoFocus
                  >
                    Agree
                  </Button>
                </DialogActions>
              </Dialog>
            </div>
            <Button style={{ minWidth: 0 }} onClick={() => navigate(`/dashboard/candidate-settings/webforms/update/${sortData[dataIndex]?.id}`)}>
              <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                <Iconify icon="ep:edit" width={24} height={24} color={'blue'} />
              </ListItemIcon>
            </Button>
            <LoadingButton
              style={{ minWidth: 0, margin: '0px 5px' }}
              // variant="contained"
              color="error"
              onClick={() => handleClickOpen(sortData[dataIndex]?.id)}
            // loading={dataIndex === currentIndex ? useDeleteWebformMutation.isLoading : false}
            >
              <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                <Iconify icon="eva:trash-2-outline" width={24} height={24} color={'red'} />
              </ListItemIcon>
            </LoadingButton>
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
      await Promise.all(idsToDelete.map(id => DeleteWebform(id)));
      showToast('success', 'Selected Webforms deleted successfully');
      refetch();
    } catch (error) {
      showToast('error', 'Failed to delete selected Webforms');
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
      const ids = rowsDeleted.data.map(row => sortData[row.dataIndex].id);
      setIdsToDelete(ids);
      setOpenDeleteDialog(true);
    },
  };
const globalUser = JSON.parse(localStorage.getItem("globalUser"));
  const isTrial = globalUser?.account?.is_trial;
  return (
    <Page title="Webforms | Edjobster" id="changer" style={{ maxWidth: { lg: "100%" }, paddingTop: `${isTrial ? "30px" : "0px"}` }}>
      <Container maxWidth={false} sx={{ width: '100%' }}>
        <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={5} style={{ paddingLeft: "0px" }} sx={{ marginBottom: '0px' }}>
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
            {/* <h1>
                    Webform
                </h1> */}
            <Typography
              variant="h3"
              color="textPrimary"
              sx={{
                width: '300px',
                textDecorationLine: 'underline',
                backgroundColor: 'transparent !important'
              }}
            >
              Webform
            </Typography>
          </Container>
          <Button
            style={{ width: isMobile ? "100%" : "200px", height: "46px", marginTop: isMobile ? "10px" : "", marginBottom: isMobile ? "10px" : "" }}
            variant="contained"
            component={RouterLink}
            to="/dashboard/candidate-settings/webforms/new"
            startIcon={<Iconify icon="eva:plus-fill" />}
            disabled={!featureData?.isAvailable}

          >
            New Webform
          </Button>
        </Stack>

        <Grid item xs={12} md={12}>
          <Card>
            <TableContainer>
              <MUIDataTable title={'Webform List'} data={sortData} columns={columns} options={options} />
            </TableContainer>
          </Card>
        </Grid>
      </Container>
      {/* {modalOpen && (
        <WebFormsModal
          open={modalOpen}
          handleClose={modalHandleClose}
          label="Add Webform"
          type="text"
          textboxlabel="Create an Web form "
          id="webformName"
          name="webform"
          buttonlabel="Add Webform"
          webFormFieldsData={webFormFieldsData?.data}
        />
      )}
      {editmodalOpen && (
        <WebFormsModal 
          open={editmodalOpen}
          handleClose={modaEditlHandleClose}
          label="Edit Webform"
          type="text"
          textBoxLabel="Update an Web form "
          id="editWebformName"
          name="webform"
          webFormRowEdit={editValue}
          buttonLabel="Update Webform"
          webFormFieldsData={webFormFieldsData?.data}
        />
      )} */}
      <ConfirmationDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        title="Delete"
        message="Are you sure you want to delete the selected Webforms?"
        onConfirm={handleDeleteSelected}
      />
    </Page>
  );
};

export default Webforms;