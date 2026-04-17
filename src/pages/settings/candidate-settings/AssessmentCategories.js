import React, { useState, useMemo, useEffect } from 'react';
import MUIDataTable from 'mui-datatables';
import { filter } from 'lodash';
import { sentenceCase } from 'change-case';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { LoadingButton } from '@mui/lab';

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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Grid,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { sortedDataFn } from '../../../utils/getSortedData';
import { showToast } from '../../../utils/toast';
import {
  useGetAssesmentCategoryQuery,
  useAddAssesmentCategoryMutation,
  useUpdateAssesmentCategoryMutation,
  useDeleteAssesmentCategoryMutation,
} from '../../../redux/services/main/AssesmentCatagoriesservice';

// components
import CandidateSettingModal from "./CandidateSettingsModal";
import Page from '../../../components/Page';
import Label from '../../../components/Label';
import Iconify from '../../../components/Iconify';
import ConfirmationDialog from '../../main/ConfirmationDialog';
// mock

const AssessmentCategories = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
  const [modalOpen, setModalOpen] = useState(false);
  const [editmodalOpen, setEditModalOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDataIndex, setSelectedDataIndex] = useState(null);
  const [modalName, setModalName] = useState('add');
  const [btnLoader, setBtnLoader] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState([]);
  const { data = [], isLoading, refetch } = useGetAssesmentCategoryQuery();
  const [addAssessmentCategories, AddAssessmentCategoriesInfo] = useAddAssesmentCategoryMutation();
  const [updateAssessmentCategories, updateAssessmentCategoriesInfo] = useUpdateAssesmentCategoryMutation();
  const [DeleteAssessmentCategories, DeleteAssessmentCategoriesInfo] = useDeleteAssesmentCategoryMutation();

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

  useEffect(() => {
    refetch();
  }, []);

  const modalHandleClose = () => {
    setModalOpen(false);
    setEditModalOpen(false);
  };

  const addNewCategoryHandler = () => {
    setModalOpen(true);
    setModalName('Add');
  };

  const onEditModalHandler = (dataindex) => {
    setEditModalOpen(true);
    const dataArr = sortData;
    const currentDataObj = dataArr[dataindex];
    setEditValue(currentDataObj);
    setModalName('Edit');
    setModalOpen(false)
  };

  // add Handler

  const addChangeHandler = (e) => {
    setAddvalue({ [e.target.name]: e.target.value });
  };
  const addClickHandler = async () => {
    setBtnLoader(true);
    if (modalName === 'Add') {
      const response = await addAssessmentCategories(addValue);
      if (response.error) {
        showToast('error', response.error.data.message);
      } else {
        showToast('success', response.data.message);
      }
      modalHandleClose(false);
    } if (modalName === "Edit") {
      const response = await updateAssessmentCategories(editValue);
      if (response.error) {
        showToast('error', response.error.data.message);
      } else {
        showToast('success', response.data.message);
      }
      modalHandleClose(false);
    } else {
      console.log(modalName);

    }
  };
  // Edit Handler
  const editChangeHandler = (e) => {
    setEditValue({ ...editValue, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    if (AddAssessmentCategoriesInfo.isSuccess) {
      setModalOpen(false);
      refetch();
      showToast('success', 'Assessments Category successfully added.');
      setBtnLoader(false);
      AddAssessmentCategoriesInfo.reset();
      setAddvalue({ name: '' });
    }
    if (AddAssessmentCategoriesInfo.isError) {
      showToast('error', AddAssessmentCategoriesInfo.error.data.msg);
      setBtnLoader(false);
      AddAssessmentCategoriesInfo.reset();
    }
    if (updateAssessmentCategoriesInfo.isSuccess) {
      setModalOpen(false);
      showToast('success', 'Assessments Category successfully edited.');
      refetch();
      setBtnLoader(false);
      AddAssessmentCategoriesInfo.reset();
    }
    if (updateAssessmentCategoriesInfo.isError) {
      showToast('error', updateAssessmentCategoriesInfo.error.data.msg);
      setBtnLoader(false);
      updateAssessmentCategoriesInfo.reset();
    }
  }, [
    modalOpen,
    AddAssessmentCategoriesInfo,
    setModalOpen,
    refetch,
    setBtnLoader,
    addValue,
    setAddvalue,
    updateAssessmentCategoriesInfo,
  ]);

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

  const onDeleteHandler = async (dataindex) => {
    setCurrentIndex(dataindex);
    const dataArr = sortData;
    const currentDataObj = dataArr[dataindex];
    await DeleteAssessmentCategories(currentDataObj.id);
  };
  if (DeleteAssessmentCategoriesInfo.isSuccess) {
    showToast('success', DeleteAssessmentCategoriesInfo.data.msg);
    DeleteAssessmentCategoriesInfo.reset();
    refetch();
  }
  if (DeleteAssessmentCategoriesInfo.isError) {
    showToast('error', DeleteAssessmentCategoriesInfo.error.data.msg);
    DeleteAssessmentCategoriesInfo.reset();
    refetch();
  }
  const sortData = useMemo(() => {
    const sortresult = sortedDataFn(data.data);
    return sortresult;
  }, [data]);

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
                loading={dataIndex === currentIndex ? useDeleteAssesmentCategoryMutation.isLoading : false}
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
      await Promise.all(idsToDelete.map(id => DeleteAssessmentCategories(id)));
      showToast('success', 'Selected Assessment Categories deleted successfully');
      refetch();
    } catch (error) {
      showToast('error', 'Failed to delete selected Assessment Categories');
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
  const navigateCancel = () => {
    navigate("/dashboard/InstituteSettings/settings")
  }
  return (
    <Page title="Assessment Categories | Edjobster" id="changer" style={{ maxWidth: { lg: "100%" }, paddingTop: `${isTrial ? "30px" : "0px"}` }}>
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
            <Typography
              variant="h4"
              color="textPrimary"
              sx={{
                width: '300px',
                textDecorationLine: 'underline',
                backgroundColor: 'transparent !important'
              }}
            >
              Assesment Categories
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
            <TableContainer>
              <MUIDataTable title={'Assessment Categories List'} data={sortData} columns={columns} options={options} />
            </TableContainer>
          </Card>
        </Grid>
      </Container>
      <CandidateSettingModal
        open={modalOpen}
        handleClose={modalHandleClose}
        label="Email Category Name"
        type="Add"
        textboxlabel="Add Assessment Categories"
        id="categoryName"
        name="Add"
        onChange={addChangeHandler}
        buttonlabel="Add Email category"
        addClickHandler={addClickHandler}
        loadingbtn={btnLoader}
      />
      <CandidateSettingModal
        open={editmodalOpen}
        handleClose={modalHandleClose}
        label="Edit Category Name"
        type="Edit"
        textboxlabel="Edit Category"
        id="editCategoryName"
        value={editValue.name}
        name="Edit"
        onChange={editChangeHandler}
        addClickHandler={addClickHandler}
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
            Are you sure you want to delete this assementCategory?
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
        message="Are you sure you want to delete the selected Assessment Categories?"
        onConfirm={handleDeleteSelected}
      />
    </Page>
  );
};

export default AssessmentCategories;
