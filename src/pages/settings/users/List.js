import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MUIDataTable from 'mui-datatables';
import { LoadingButton } from '@mui/lab';
// material
import {
  Card, Stack, Button, Container,
  Typography, ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Grid,
  TableContainer
} from '@mui/material';
import AddCircleRoundedIcon from '@mui/icons-material/AddCircleRounded';
// eslint-disable-next-line import/no-unresolved
import { sortedDataFn } from 'src/utils/getSortedData';
// components
import UserModalList from '../../../components/users/UsersModalList';
import UserViewModel from '../../../components/users/userViewModel';
import Page from '../../../components/Page';
import Iconify from '../../../components/Iconify';
import {
  useGetcompanyUsersApiQuery,
  useAddUserApiMutation,
  useUpdateUserApiMutation,
  useDeleteUserApiMutation,
  useActivateDeactivateUserApiMutation,
} from '../../../redux/services/settings/UserService';
import DataTableLazyLoading from '../../../components/lazyloading/DataTableLazyLoading';
import { showToast } from '../../../utils/toast';
import SwitchButton from '../../../components/SwitchButton/SwitchButton';
import ConfirmationDialog from '../../main/ConfirmationDialog';
import { useLazyCheckFeatureAvailabilityQuery } from '../../../redux/services/feature/FeatureService';
import CustomTooltip from '../../../components/CustomTooltip';


// mock

const List = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [triggerFeatureCheck, { data: featureData }] = useLazyCheckFeatureAvailabilityQuery();


  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    if (parentElement) {
      parentElement.style.maxWidth = "100%";
    }
  }, []);
  const [viewModelOpen, setViewModelOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDataIndex, setSelectedDataIndex] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(null);
  const { data = [], isLoading, refetch } = useGetcompanyUsersApiQuery();
  const [AddUserApi, AddUserApiInfo] = useAddUserApiMutation();
  const [UpdateUserApi, UpdateUserApiInfo] = useUpdateUserApiMutation();
  const [DeleteUserApi, DeleteUserApiInfo] = useDeleteUserApiMutation();
  const [ActivateDeactivateApi, ActivateDeactivateApiInfo] = useActivateDeactivateUserApiMutation();
  const [modalType] = useState('Add');
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);

  const globalUser = JSON.parse(localStorage.getItem("globalUser"));
  const isTrial = globalUser?.account?.is_trial && (data?.list !== undefined || data?.list?.length > 0);

  const [apiData] = useState({
    account_id: null,
    first_name: '',
    last_name: '',
    email: '',
    mobile: '',
    department: '',
    designation: '',
    role: '',
    email_desable: false,
    photo: null,
  });

  const navigate = useNavigate();
  const addUserPage = () => {
    navigate('/dashboard/user/adduser')
  }
  useEffect(() => {
    triggerFeatureCheck("company_user")
    refetch();
    if (AddUserApiInfo.isSuccess) {
      setModalOpen(false);
      showToast('success', AddUserApiInfo.data.msg);
      AddUserApiInfo.reset();
    }
    if (UpdateUserApiInfo.isSuccess) {
      refetch();
      setModalOpen(false);
      showToast('success', UpdateUserApiInfo.data.msg);
      UpdateUserApiInfo.reset();
    }
    if (UpdateUserApiInfo.isError) {
      showToast('error', UpdateUserApiInfo.error.data.msg);
      UpdateUserApiInfo.reset();
    }
  }, [AddUserApiInfo, UpdateUserApiInfo, refetch, triggerFeatureCheck]);

  const sortedData = useMemo(() => {
    const result = sortedDataFn(data.list);
    return result;
  }, [data]);

  if (isLoading) {
    return <DataTableLazyLoading />;
  }

  const modalHandleClose = (value) => {
    setModalOpen(value);
  };
  const viewHandleClose = () => {
    setViewModelOpen(false);
  };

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

  const columns = [
    {
      name: 'first_name',
      label: 'Name',
      options: {
        filter: true,
        sort: true,
        setCellProps: () => ({ style: { maxWidth: '250px', cursor: 'pointer' } }),
      },
    },
    {
      name: 'email',
      label: 'Email',
      options: {
        filter: true,
        sort: true,
        setCellProps: () => ({ style: { maxWidth: '250px' } }),
      },
    },
    {
      name: 'mobile',
      label: 'Phone',
      options: {
        filter: true,
        sort: true,
      },
    },
    {
      name: 'department',
      label: 'Department',
      options: {
        filter: true,
        sort: true,
      },
    },
    {
      name: 'is_active',
      label: 'Status',
      options: {
        filter: false,
        sort: false,
        customBodyRenderLite: (dataIndex) => {
          const isActive = sortedData[dataIndex];

          return (
            <SwitchButton
              checked={isActive.is_active}
              onChange={() => activateDeactivateHandler(dataIndex)}
            />
          );
        },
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
            <LoadingButton
              style={{ minWidth: 0, margin: '0px 5px' }}
              variant="contained"
              color="error"
              onClick={() => handleDialogOpen(dataIndex)}
              loading={dataIndex === currentIndex ? DeleteUserApiInfo.isLoading : false}
            >
              <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                <Iconify icon="eva:trash-2-outline" width={24} height={24} />
              </ListItemIcon>
            </LoadingButton>
          </>
        ),
      },
    },
  ];

  const handleDeleteSelected = async () => {
    try {
      await Promise.all(idsToDelete.map(id => DeleteUserApi(id)));
      showToast('success', 'Selected Users deleted successfully');
      refetch();
    } catch (error) {
      showToast('error', 'Failed to delete selected Users');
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
      const ids = rowsDeleted.data.map(row => sortedData[row.dataIndex].id);
      setIdsToDelete(ids);
      setOpenDeleteDialog(true);
    },
  };

  const activateDeactivateHandler = async (index) => {
    const currentData = await sortedData[index];
    ActivateDeactivateApi({
      account_id: currentData.account_id,
      status: currentData.is_active ? 'D' : 'A',
    });
  };

  // console.log("sortedData",sortedData);

  const onSubmitHandler = async (value) => {
    if (modalType === 'Add') {
      const formData = new FormData();
      formData.append('first_name', value.first_name);
      formData.append('last_name', value.last_name);
      formData.append('email', value.email);
      formData.append('mobile', value.mobile);
      formData.append('department', value.department);
      formData.append('designation', value.designation);
      formData.append('role', value.role);
      formData.append('photo', value.photo);

      await AddUserApi(formData);
    } else {
      const formData = new FormData();
      formData.append('first_name', value.first_name);
      formData.append('last_name', value.last_name);
      formData.append('email', value.email);
      formData.append('mobile', value.mobile);
      formData.append('department', value.department);
      formData.append('designation', value.designation);
      formData.append('role', value.role);
      formData.append('photo', value.photo);
      UpdateUserApi(formData);
    }
  };

  if (ActivateDeactivateApiInfo.isSuccess) {
    showToast('success', ActivateDeactivateApiInfo.data.msg);
    refetch();
    ActivateDeactivateApiInfo.reset();
  }
  else if (ActivateDeactivateApiInfo.isError) {
    showToast('error', ActivateDeactivateApiInfo.error.message)
  }

  const onDeleteHandler = async (dataIndex) => {
    setCurrentIndex(dataIndex);
    const dataArr = sortedData;
    const currentDataObj = dataArr[dataIndex];
    await DeleteUserApi(currentDataObj.account_id);
    refetch();
  };
  if (DeleteUserApiInfo.isSuccess) {
    showToast('success', DeleteUserApiInfo.data.msg);
    DeleteUserApiInfo.reset();
  }
  if (DeleteUserApiInfo.isError) {
    showToast('error', DeleteUserApiInfo.error.data.msg);
    DeleteUserApiInfo.reset();
  }

  return (
    <Page title="Users | Edjobster" id="changer" style={{ maxWidth: { lg: "100%" },paddingTop: `${isTrial ? "30px" : "0px"}` }}>
      <Container maxWidth={false} sx={{ width: '100%' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}>
          {/* <h1>
            User List
          </h1> */}
          <Typography
            variant="h4"
            color="textPrimary"
            sx={{
              width: '300px',
              textDecorationLine: 'underline',
              backgroundColor: 'transparent !important'
            }}
          >
            Users List
          </Typography>
          <CustomTooltip text={isTrial || !featureData?.isAvailable ? "upgrade plan" : "Add User"} placement="top">
          <Button sx={{
            ":hover": {
              background: "transparent"
            }
          }}
          disabled={isTrial || !featureData?.isAvailable}
          onClick={addUserPage}
          >
          <AddCircleRoundedIcon
            // display={isTrial || featureData?.data?.Employer_Branding ? 'none' : 'block'}
            sx={{
              marginTop: "0",
              cursor: "pointer",
              color: isTrial || !featureData?.isAvailable ? "gray" : "blue",
              fontSize: "40px"
            }}
          />
          </Button>
            </CustomTooltip>
        </Stack>

        <Grid item xs={12} md={12}>
          <Card>
            <TableContainer>
              <MUIDataTable title={'Users List'} data={sortedData} columns={columns} options={options} />
            </TableContainer>
          </Card>
        </Grid>
      </Container>
      <UserModalList
        open={modalOpen}
        handleClose={modalHandleClose}
        onsubmit={onSubmitHandler}
        type={modalType}
        formData={apiData}
      />
      <UserViewModel handleClose={viewHandleClose} open={viewModelOpen} />
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        sx={{ '& .MuiDialog-paper': { minHeight: '200px' } }} // Adjust the height as needed
      >
        <DialogTitle>Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this user?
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
        message="Are you sure you want to delete the selected Users?"
        onConfirm={handleDeleteSelected}
      />
    </Page>
  );
};

export default List;
