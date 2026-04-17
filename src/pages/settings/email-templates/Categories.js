import { useMemo, useState, useEffect } from 'react';
import MUIDataTable from 'mui-datatables';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { LoadingButton } from '@mui/lab';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';

// material
import {
  Card, Stack, Button, Container,
  Typography, ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Grid
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { sortedDataFn } from '../../../utils/getSortedData';
import { showToast } from '../../../utils/toast';
import {
  useGetEmailCategoryQuery,
  useDeleteEmailCategoryMutation,
  useAddEmailCategoryMutation,
  useUpdateEmailCategoryMutation,
} from '../../../redux/services/settings/EmailCategoryService';
// components
import CategorySettingModal from './CategorySettingModel';
import DataTableLazyLoading from '../../../components/lazyloading/DataTableLazyLoading';
import Page from '../../../components/Page';
import Iconify from '../../../components/Iconify';
import ConfirmationDialog from '../../main/ConfirmationDialog';
// mock

const Categories = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
  const [modalOpen, setModalOpen] = useState(false);
  const [editmodalOpen, setEditModalOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDataIndex, setSelectedDataIndex] = useState(null);
  const { data = [], isLoading, refetch } = useGetEmailCategoryQuery();
  const [DeleteEmailCategory, DeleteEmailCategoryInfo] = useDeleteEmailCategoryMutation();
  const [AddEmailCategory, AddEmailcategoryInfo] = useAddEmailCategoryMutation();
  const [UpdateEMailCategory, UpdateEMailCategoryInfo] = useUpdateEmailCategoryMutation();
  const [currentIndex, setCurrentIndex] = useState(null);
  const [btnLoader, setBtnLoader] = useState(false);
  const [modalName, setModalName] = useState('add');
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);

  useEffect(() => {
    const element = document.getElementById("changer");
    const parentElement = element?.parentElement;
    if (parentElement) {
      parentElement.style.maxWidth = "100%";
    }
  }, []);

  const [addValue, setAddvalue] = useState({
    name: '',
  });
  const [editValue, setEditValue] = useState({
    id: undefined,
    name: '',
  });

  const sortData = useMemo(() => {
    const sortresult = sortedDataFn(data.data);
    return sortresult;
  }, [data]);

  useEffect(() => {
    refetch();
  }, []);

  useEffect(() => {
    if (AddEmailcategoryInfo.isSuccess) {
      setModalOpen(false);
      refetch();
      showToast('success', 'Email Category successfully added.');
      setBtnLoader(false);
      AddEmailcategoryInfo.reset();
    }
    if (AddEmailcategoryInfo.isError) {
      showToast('error', AddEmailcategoryInfo.error.data.msg);
      setBtnLoader(false);
      AddEmailcategoryInfo.reset();
    }
    if (UpdateEMailCategoryInfo.isSuccess) {
      refetch();
      showToast('success', 'Category successfully updated.');
      setEditModalOpen(false);
      setBtnLoader(false);
      UpdateEMailCategoryInfo.reset();
    }
    if (UpdateEMailCategoryInfo.isError) {
      showToast('error', UpdateEMailCategoryInfo.error.data.msg);
      setBtnLoader(false);
      UpdateEMailCategoryInfo.reset();
    }
  }, [modalOpen, AddEmailcategoryInfo, setModalOpen, refetch, setBtnLoader, setEditModalOpen, UpdateEMailCategoryInfo]);

  if (isLoading) {
    return <DataTableLazyLoading />;
  }
  if (DeleteEmailCategoryInfo.isSuccess) {
    showToast('success', DeleteEmailCategoryInfo.data.msg);
    DeleteEmailCategoryInfo.reset();
    // refetch();
  }
  if (DeleteEmailCategoryInfo.isError) {
    showToast('error', DeleteEmailCategoryInfo.error.data.msg);
    DeleteEmailCategoryInfo.reset();
    // refetch();
  }
  const modalHandleClose = () => {
    setModalOpen(false);
    setEditModalOpen(false);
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

  const addNewCategoryHandler = () => {
    setModalOpen(true);
    setModalName('Add');
  };

  const onEditModalHandler = (dataIndex) => {
    const dataArr = sortData;
    const currentDataObj = dataArr[dataIndex];
    setEditModalOpen(true);
    setEditValue(currentDataObj);
    setModalName('Edit');
  };

  const onDeleteHandler = async (dataIndex) => {
    setCurrentIndex(dataIndex);
    const dataArr = sortData;
    const currentDataObj = dataArr[dataIndex];
    await DeleteEmailCategory(currentDataObj.id);
    refetch();
  }

  const columns = [
    {
      name: 'id',
      label: 'Id',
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
        customBodyRenderLite: (dataIndex) => {
          const rowData = sortData[dataIndex];
          const isDisabled = rowData?.company === null && data.role !== "superuser";

          return (
            <>
              <Button style={{ minWidth: 0 }} onClick={() => onEditModalHandler(dataIndex)} disabled={isDisabled}>
                <ListItemIcon style={{ color: '#fff', padding: '0px', minWidth: 0 }}>
                  <Iconify icon="ep:edit" width={24} height={24} color={isDisabled ? "lightgrey" : 'blue'} />
                </ListItemIcon>
              </Button>
              <LoadingButton
                style={{ minWidth: 0, margin: '0px 5px' }}
                // variant="contained"
                color="error"
                onClick={() => handleDialogOpen(dataIndex)}
                loading={dataIndex === currentIndex ? DeleteEmailCategoryInfo.isLoading : false}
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

  const handleDeleteSelected = async () => {
    try {
      await Promise.all(idsToDelete.map(id => DeleteEmailCategory(id)));
      showToast('success', 'Selected Categories deleted successfully');
      refetch();
    } catch (error) {
      showToast('error', 'Failed to delete selected Categories');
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

  const addClickHandler = async () => {
    setBtnLoader(true);
    if (modalName === 'Add') {
      const response = await AddEmailCategory(addValue);
      if (response.success) {
        showToast('success', response?.message);
        setAddvalue({ name: "" })
      }
      else {
        showToast('error', response?.error?.data?.message);
      }
    } else {
      const response = await UpdateEMailCategory(editValue);
      if (response.success) {
        showToast('success', response?.message);
        setEditValue({ name: "" })
      }
      else {
        showToast('error', response?.error?.data?.message);
      }
    }
  }


  const addChangeHandler = (e) => {
    setAddvalue({ [e.target.name]: e.target.value });
  };

  // Edit Handler
  const editChangeHandler = (e) => {
    setEditValue({ ...editValue, [e.target.name]: e.target.value })
  }

  const getInputValue = (value) => {
  };
  const navigateCancel = () => {
    navigate("/dashboard/InstituteSettings/settings")
  }

const globalUser = JSON.parse(localStorage.getItem("globalUser"));
  const isTrial = globalUser?.account?.is_trial;

  return (
    <Page title="Email Categories | Edjobster" id="changer" style={{ maxWidth: { lg: "100%" },paddingTop: `${isTrial ? "30px" : "0px"}` }}>
      <Container maxWidth={false} sx={{ width: '100%' }}>
        <Stack direction={isMobile ? "column" : "row"} alignItems="center" justifyContent="space-between" mb={5} style={{ paddingLeft: "0px" }} sx={{ marginBottom: '0px' }}>
          <Container
            sx={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              paddingLeft: "0px",
            }}
          >
            <div className="backbutton tt-back" style={{ display: 'flex' }}>
              <ArrowBackIosIcon
                onClick={navigateCancel}
                sx={{
                  cursor: 'pointer',
                }}
              />
            </div>
            {/* <h1>Categories</h1> */}
            <Typography
              variant="h3"
              color="textPrimary"
              sx={{
                width: '300px',
                textDecorationLine: 'underline',
                backgroundColor: 'transparent !important'
              }}
            >
              Email Categories
            </Typography>
          </Container>
          <Button
            style={{ width: isMobile ? "100%" : "200px", height: "46px", marginTop: isMobile ? "10px" : "", marginBottom: isMobile ? "10px" : "" }}
            variant="contained"
            component={RouterLink}
            to="#"
            onClick={addNewCategoryHandler}
            startIcon={<Iconify icon="eva:plus-fill" />}
          >
            New Category
          </Button>
        </Stack>

        <Grid item xs={12} md={12}>
          <Card>
            <MUIDataTable title={'Categories List'} data={sortData} columns={columns} options={options} />
          </Card>
        </Grid>

      </Container>
      <CategorySettingModal
        open={modalOpen}
        handleClose={modalHandleClose}
        label="Email Category Name"
        type="text"
        textboxlabel="Add category"
        id="categoryName"
        name="name"
        value={addValue.name}
        onChangeHandle={addChangeHandler}
        buttonlabel="Add Email category"
        addClickhandler={addClickHandler}
        loadingbtn={btnLoader}
      />
      <CategorySettingModal
        open={editmodalOpen}
        handleClose={modalHandleClose}
        label="Edit Category Name"
        type="text"
        textboxlabel="Edit Category"
        id="editCategoryName"
        value={editValue.name}
        name="name"
        onChangeHandle={editChangeHandler}
        buttonlabel="Update Category"
        addClickhandler={addClickHandler}
        loadingbtn={btnLoader}
      />
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        sx={{ '& .MuiDialog-paper': { minHeight: '200px' } }} // Adjust the height as needed
      >
        <DialogTitle>Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this category?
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
        message="Are you sure you want to delete the selected Categories?"
        onConfirm={handleDeleteSelected}
      />
    </Page>
  );
};

export default Categories;
