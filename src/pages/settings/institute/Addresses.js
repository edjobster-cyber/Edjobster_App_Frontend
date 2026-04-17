import React, { useState, useEffect } from 'react';
import MUIDataTable from 'mui-datatables';
import { Link as RouterLink } from 'react-router-dom';
import { LoadingButton } from '@mui/lab';
// material
import {
  Card,
  Stack,
  Button,
  Container,
  Typography,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  useMediaQuery,
  Grid,
  TableContainer,
} from '@mui/material';
// components
// eslint-disable-next-line import/no-unresolved
import { useTheme } from '@mui/material/styles';
import { useGetAddressesQuery, useDeleteAddressesMutation, useAddAddressesMutation, useUpdateAddressesMutation } from '../../../redux/services/settings/AddressesService';
import SettingModalAddress from '../../../components/settings/SettingModalAddress';
import Page from '../../../components/Page';
import Iconify from '../../../components/Iconify';
import DataTableLazyLoading from '../../../components/lazyloading/DataTableLazyLoading';
import { showToast } from "../../../utils/toast";
import ConfirmationDialog from '../../main/ConfirmationDialog';



// mock

const Addresses = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [modalOpen, setModalOpen] = useState(false);
  const [isTrial, setIsTrial] = useState(false);

  useEffect(() => {
    const trialStatus = JSON.parse(localStorage.getItem('globalUser') || '{}')?.account?.is_trial === true;
    setIsTrial(trialStatus);
  }, []);

  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    if (parentElement) {
      parentElement.style.maxWidth = "100%";
    }
  }, []);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDataIndex, setSelectedDataIndex] = useState(null);
  const { data = [], isLoading, refetch } = useGetAddressesQuery();
  const [PostAddress, PostAddressInfo] = useAddAddressesMutation();
  const [UpdateAddress, UpdateAddressInfo] = useUpdateAddressesMutation();
  const [DeleteAddress, DeleteAddressInfo] = useDeleteAddressesMutation();
  const [currentIndex, setCurrentIndex] = useState(null);
  const [modalType, setModalType] = useState("Add")
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);
  const [addData, setAddData] = useState({
    id: null,
    name: "",
    address: "",
    city: "",
    pincode: "",
    country: "",
    state: "",
  })

  useEffect(() => {
    refetch();
  }, [refetch]);


  useEffect(() => {
    if (PostAddressInfo.isSuccess) {
      setModalOpen(false);
      refetch();
      showToast("success", "address successfully added.");
      // setBtnLoader(false);
      PostAddressInfo.reset();
    }
    if (PostAddressInfo.isError) {
      showToast("error", PostAddressInfo.error.data.msg);
      // setBtnLoader(false);
      PostAddressInfo.reset();
    }
    if (UpdateAddressInfo.isSuccess) {
      refetch();
      showToast("success", "address successfully updated.");
      setModalOpen(false);
      // setBtnLoader(false);
      UpdateAddressInfo.reset();

    }
    if (UpdateAddressInfo.isError) {
      showToast("error", UpdateAddressInfo.error.data.msg);
      // setBtnLoader(false);
      UpdateAddressInfo.reset();
    }
  }, [PostAddressInfo, UpdateAddressInfo, refetch])


  // delete Address

  if (isLoading) {
    return <DataTableLazyLoading />
  }
  if (DeleteAddressInfo.isSuccess) {
    showToast("success", "degree successfully deleted.");
    DeleteAddressInfo.reset();
  }
  if (DeleteAddressInfo.isError) {
    showToast("error", DeleteAddressInfo.error.data.msg);
    DeleteAddressInfo.reset();
  }

  const handleDialogOpen = (dataIndex) => {
    setSelectedDataIndex(dataIndex);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedDataIndex(null);
  };

  const handleDeleteConfirm = async () => {
    if (selectedDataIndex !== null) {
      await onDeleteHandler(selectedDataIndex);
    }
    handleDialogClose();
  };

  const onSubmitHandler = async (value) => {
    if (modalType === "Add") {
      const response = await PostAddress({
        name: value?.name,
        address: value?.address,
        city: value?.city,
        pincode: value?.pincode,
        state: value?.state,
        country: value?.country,
      })
      if (response?.error) {
        showToast('error', response?.error?.data?.msg || response?.error?.data?.message || 'Failed to add address');
      } else {
        showToast('success', response?.data?.msg || response?.data?.message || 'address successfully added.');
      }
    } else {

      UpdateAddress({
        id: value?.id,
        name: value?.name,
        address: value?.address,
        city: value?.city,
        pincode: value?.pincode,
        state: value?.state,
        country: value?.country,
      })
    }
  }

  const onDeleteHandler = async (dataIndex) => {
    setCurrentIndex(dataIndex);
    const dataArr = data?.data;
    const currentDataObj = dataArr[dataIndex];
    await DeleteAddress(currentDataObj.id);
    refetch();
  }

  const modalHandleClose = (value) => {
    setModalOpen(value);
  };

  const emptyObjectFn = (currObj) => {
    const objData = { ...currObj };
    Object.keys(objData).forEach(key => {
      objData[key] = "";
    });
    return objData;
  }

  const addNewAddressHandler = () => {

    const emptyObj = emptyObjectFn(addData)
    setAddData(emptyObj);
    setModalOpen(true);
    setModalType("Add");
  };

  const onEditModalHandler = (dataIndex) => {
    const dataArr = data?.data;
    const currentDataObj = dataArr[dataIndex];
    setAddData({
      id: currentDataObj.id,
      name: currentDataObj.name,
      address: currentDataObj.address,
      city: currentDataObj.city_id,
      pincode: currentDataObj.pincode,
      country: currentDataObj.country_id,
      state: currentDataObj.state_id,
    })
    setModalOpen(true);
    setModalType("Update");
  };

  const columns = [
    {
      name: "id",
      label: "Address Id",
      options: {
        filter: true,
        sort: true,
      }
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
      name: 'address',
      label: 'Address',
      options: {
        filter: true,
        sort: true,
        setCellProps: () => ({ style: { maxWidth: '420px' } }),
      },
    },
    {
      name: 'city_name',
      label: 'City',
      options: {
        filter: true,
        sort: true,
        // setCellProps: () => ({ style: { maxWidth: '420px' } }),
      },
    },
    {
      name: 'state_name',
      label: 'State',
      options: {
        filter: true,
        sort: true,
        // setCellProps: () => ({ style: { maxWidth: '420px' } }),
      },
    },
    {
      name: 'country_name',
      label: 'Country',
      options: {
        filter: true,
        sort: true,
        // setCellProps: () => ({ style: { maxWidth: '420px' } }),
      },
    },
    {
      name: 'pincode',
      label: 'Pincode',
      options: {
        filter: true,
        sort: true,
        // setCellProps: () => ({ style: { maxWidth: '420px' } }),
      },
    },
    {
      name: 'action',
      label: 'Action',
      options: {
        filter: false,
        sort: false,
        customBodyRenderLite: (dataIndex) => (
          <>
            <Button style={{ minWidth: 0 }} variant="contained" onClick={() => onEditModalHandler(dataIndex)}>
              <ListItemIcon style={{ color: "#fff", padding: "0px", minWidth: 0 }}>
                <Iconify icon="ep:edit" width={24} height={24} />
              </ListItemIcon>
            </Button>
            <LoadingButton style={{ minWidth: 0, margin: "0px 5px" }} variant="contained" color="error"
              onClick={() => handleDialogOpen(dataIndex)} loading={dataIndex === currentIndex ? DeleteAddressInfo.isLoading : false}
            >
              <ListItemIcon style={{ color: "#fff", padding: "0px", minWidth: 0 }}>
                <Iconify icon="eva:trash-2-outline" width={24} height={24} />
              </ListItemIcon>
            </LoadingButton>
          </>
        )
      },
    },
  ];

  const handleDeleteSelected = async () => {
    try {
      await Promise.all(idsToDelete.map(id => DeleteAddress(id)));
      showToast('success', 'Selected Addresses deleted successfully');
      refetch();
    } catch (error) {
      showToast('error', 'Failed to delete selected Addresses');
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
      const ids = rowsDeleted.data.map(row => data?.data[row.dataIndex].id);
      setIdsToDelete(ids);
      setOpenDeleteDialog(true);
    },

  };

  return (
    <Page title="Addresses | Edjobster" id="changer" sx={{ maxWidth: { lg: "100%" }, marginTop: isTrial ? { xs: "25px", sm: "65px", md: "40px" } : "0", }}>
      <Container maxWidth={false} sx={{ width: '100%', display: "flex", flexDirection: "column", gap: 1 }}>
        {/* <Stack 
          direction="row" 
          alignItems="center" 
          justifyContent="space-between" 
          mb={5}
        > */}
        <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={5} style={{ paddingLeft: "0px" }} sx={{ marginBottom: '0px' }}>

          {/* <h2
            style={{
              paddingTop:"0px",
              marginToppaddingTop:"0px"
            }}
          >
            Addresses
          </h2> */}
          <Typography
            variant="h4"
            color="textPrimary"
            sx={{
              width: '300px',
              textDecorationLine: 'underline',
              backgroundColor: 'transparent !important'
            }}
          >
            Addresses
          </Typography>
          <Button
            style={{ width: isMobile ? "100%" : "200px", height: "46px", marginTop: isMobile ? "10px" : "", marginBottom: isMobile ? "10px" : "" }}
            variant="contained"
            component={RouterLink}
            to="#"
            onClick={addNewAddressHandler}
            startIcon={<Iconify icon="eva:plus-fill" />}
          >
            New Address
          </Button>
        </Stack>

        <Grid item xs={12} md={12}>
          <Card>
            <TableContainer>
              <MUIDataTable
                title={'Addresses List'}
                data={data?.data}
                columns={columns}
                options={options}
              />
            </TableContainer>
          </Card>
        </Grid>
      </Container>
      <SettingModalAddress
        open={modalOpen}
        handleClose={modalHandleClose}
        formData={addData}
        type={modalType}
        onSubmitData={onSubmitHandler}
      />
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        sx={{ '& .MuiDialog-paper': { minHeight: '200px' } }} // Adjust the height as needed
      >
        <DialogTitle>Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this address?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} color="primary">
            Disagree
          </Button>
          <Button onClick={handleDeleteConfirm} color="primary" autoFocus>
            Agree
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmationDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        title="Delete"
        message="Are you sure you want to delete the selected Addresses?"
        onConfirm={handleDeleteSelected}
      />
    </Page>
  );
};

export default Addresses;
