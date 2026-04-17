import React, { useState, useEffect, useMemo } from 'react';
import MUIDataTable from 'mui-datatables';
import { useNavigate } from 'react-router-dom';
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
  TableContainer,
  Box
} from '@mui/material';
// components
import { showToast } from '../../../utils/toast';
import { sortedDataFn } from '../../../utils/getSortedData';
// import { useGetWebformFieldsQuery } from '../../../redux/services/settings/FieldServices';
import Page from '../../../components/Page';
import Iconify from '../../../components/Iconify';
import ConfirmationDialog from '../../main/ConfirmationDialog';
import { useDeleteModulesMutation, useGetModulesListQuery } from '../../../redux/services/settings/ModuleService';

const Modules = () => {
  const navigate = useNavigate()
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    if (parentElement) {
      parentElement.style.maxWidth = "100%";
    }
  }, []);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);
  const { data, refetch } = useGetModulesListQuery();
  useEffect(() => {
    refetch()
  }, [refetch])
  const [DeleteWebform, DeleteWebformInfo] = useDeleteModulesMutation();

  const [currentIndex, setCurrentIndex] = useState(null);

  const navigateCancel = () => {
    navigate("/dashboard/InstituteSettings/settings")
  }

  const [open, setOpen] = React.useState(false);
  const handleeClosee = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  };
  const handleClosee = () => {
    setOpen(false);
  };
  const sortData = useMemo(() => {
    const sortresult = sortedDataFn(data?.data);
    return sortresult;
  }, [data]);

  const onDeleteHandler = async (dataIndex) => {
    setOpen(false);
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
                horizontal: 'center',
                position: 'absolute',
              }}
            >
              <Alert onClose={handleeClosee} severity="success" sx={{ width: '100%' }}>
                Modules Deleted!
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
                    // loading={dataIndex === currentIndex ? useDeleteModulesMutation.isLoading : false}
                    autoFocus
                  >
                    Agree
                  </Button>
                </DialogActions>
              </Dialog>
            </div>
            <Button style={{ minWidth: 0 }} onClick={() => navigate(`/dashboard/candidate-settings/modules/update/${sortData[dataIndex]?.id}`)}>
              <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                <Iconify icon="ep:edit" width={24} height={24} color={'blue'} />
              </ListItemIcon>
            </Button>
            {/* <LoadingButton
              style={{ minWidth: 0, margin: '0px 5px' }}
              // variant="contained"
              color="error"
              onClick={() => handleClickOpen(sortData[dataIndex]?.id)}
              loading={dataIndex === currentIndex ? useDeleteModulesMutation.isLoading : false}
            >
              <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                <Iconify icon="eva:trash-2-outline" width={24} height={24} color={'red'}/>
              </ListItemIcon>
            </LoadingButton> */}
          </>
        ),
      },
    },
  ];
  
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
    <Page title="Modules | Edjobster" id="changer" style={{ maxWidth: { lg: "100%" }, paddingTop: `${isTrial ? "30px" : "0px"}` }}>
      <Container maxWidth={false} sx={{ width: '100%' }}>
        <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={5} style={{ paddingLeft: "0px" }} sx={{ marginBottom: '0px' }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              paddingLeft: "0px",
              paddingTop:"10px"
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
              Modules
            </Typography>
          </Box>
          {/* <Button
            style={{ width: isMobile ? "100%" : "200px", height: "46px", marginTop: isMobile ? "10px" : "", marginBottom: isMobile ? "10px" : "" }}
            variant="contained"
            component={RouterLink}
            to="/dashboard/candidate-settings/modules/new"
            startIcon={<Iconify icon="eva:plus-fill" />}
          >
            New Module
          </Button> */}
        </Stack>

        <Grid item xs={12} md={12}>
          <Card>
            <TableContainer>
              <MUIDataTable title={'Module List'} data={sortData} columns={columns} options={options} />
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

export default Modules;