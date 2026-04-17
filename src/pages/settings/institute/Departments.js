import { useState, useEffect } from 'react';
// material
import {
  Stack, Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleRoundedIcon from '@mui/icons-material/AddCircleRounded';
// components
import MUIDataTable from 'mui-datatables';
import DepartmentSettingModal from './DepartmentSettingModal';
import Page from '../../../components/Page';
import DataTableLazyLoading from '../../../components/lazyloading/DataTableLazyLoading';
import { showToast } from '../../../utils/toast';
import {
  useDepartmentGetQuery,
  useAddDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} from '../../../redux/services/settings/DepartmentService';

const Departments = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editmodalOpen, setEditModalOpen] = useState(false);
  const { data = [], isLoading, refetch } = useDepartmentGetQuery();
  const [AddDepartment, AddDepartmentInfo] = useAddDepartmentMutation();
  const [UpdateDepartment, UpdateDepartmentInfo] = useUpdateDepartmentMutation();
  const [DeleteDepartment, DeleteDepartmentInfo] = useDeleteDepartmentMutation();
  const [btnLoader, setBtnLoader] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDataIndex, setSelectedDataIndex] = useState(null);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const [addValue, setAddValue] = useState({
    name: ''
  });
  const [editValue, setEditValue] = useState({
    id: undefined,
    name: ''
  });
  const [modalName, setModalName] = useState('add');

  const columns = [
    {
      name: 'name',
      label: 'Department Name',
      options: {
        filter: true,
        sort: true,
      },
    },
    {
      name: 'actions',
      label: 'Actions',
      options: {
        filter: false,
        sort: false,
        customBodyRender: (value, tableMeta) => {
          const isDisabled = data.data[tableMeta.rowIndex].company === null && data.role !== "superuser";
          return (
            <div>
              <EditIcon
                isDisabled={isDisabled}
                style={{ cursor: isDisabled ? 'not-allowed' : 'pointer', marginRight: '10px', color: isDisabled ? 'gray' : 'blue' }}
                onClick={() => isDisabled ? null : onEditModalHandler({ row: data.data[tableMeta.rowIndex] })}
              />
              <DeleteIcon
                isDisabled={isDisabled}
                style={{ cursor: isDisabled ? 'not-allowed' : 'pointer', color: isDisabled ? 'gray' : 'red' }}
                onClick={() => isDisabled ? null : handleDialogOpen(data.data[tableMeta.rowIndex])}
              />
            </div>
          );
        },
      },
    },
  ];

  const options = {
    filterType: 'dropdown',
    responsive: 'standard',
    selectableRows: 'none',
    download: false,
    print: false,
    viewColumns: false,
    filter: false,
    pagination: false,
    textLabels: {
      body: {
        noMatch: 'No departments found',
      },
    },
  };

  // const sortedData = useMemo(() => {
  //   const result = sortedDataFn(data.data || []);
  //   return result;
  // }, [data])

  useEffect(() => {
    if (AddDepartmentInfo.isSuccess) {
      setModalOpen(false);
      refetch();
      setBtnLoader(false);
      AddDepartmentInfo.reset();
    }
    if (AddDepartmentInfo.isError) {
      setBtnLoader(false);
      AddDepartmentInfo.reset();
    }
    if (UpdateDepartmentInfo.isSuccess) {
      refetch();
      setEditModalOpen(false);
      setBtnLoader(false);
      UpdateDepartmentInfo.reset();
    }
    if (UpdateDepartmentInfo.isError) {
      setBtnLoader(false);
      UpdateDepartmentInfo.reset();
    }
  }, [modalOpen, AddDepartmentInfo, setModalOpen, refetch, setBtnLoader, setEditModalOpen, UpdateDepartmentInfo]);

  if (isLoading) {
    return <DataTableLazyLoading />
  }
  if (DeleteDepartmentInfo.isSuccess) {
    showToast('success', 'department successfully deleted.');
    DeleteDepartmentInfo.reset();
  }
  if (DeleteDepartmentInfo.isError) {
    showToast('error', DeleteDepartmentInfo.error.data.msg);
    DeleteDepartmentInfo.reset();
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

  const addNewDepartmentHandler = () => {
    setModalOpen(true);
    setModalName('Add');
  };

  const onEditModalHandler = (dataIndex) => {
    // const dataArr = sortedData;
    // const currentDataObj = dataArr[dataIndex];
    setEditValue(dataIndex.row)
    setEditModalOpen(true);
    setModalName('Edit');
  };

  const onDeleteHandler = async (dataIndex) => {
    await DeleteDepartment(dataIndex.id);
    refetch();
  };


  const addClickHandler = async () => {
    setBtnLoader(true);
    if (modalName === 'Add') {
      const response = await AddDepartment(addValue);
      if (response?.error) {
        showToast('error', response?.error?.data?.msg || response?.error?.data?.message || 'Failed to add department');
      } else {
        showToast('success', response?.data?.msg || response?.data?.message || 'department successfully added.');
        setAddValue({ name: "" });
      }
    } else {
      const response = await UpdateDepartment(editValue);
      if (response?.error) {
        showToast('error', response?.error?.data?.msg || response?.error?.data?.message || 'Failed to update department');
      } else {
        showToast('success', response?.data?.msg || response?.data?.message || 'department successfully updated.');
      }
    }
  };

  const addChangeHandler = (e) => {
    setAddValue({ [e.target.name]: e.target.value });
  };
  const editChangeHandler = (e) => {
    setEditValue({ ...editValue, [e.target.name]: e.target.value });
  };
  return (
    <Page title="Department">
      <Box sx={{
        marginTop: "0"
      }}>
        <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ marginTop: "0" }}>
          <AddCircleRoundedIcon onClick={addNewDepartmentHandler}
            sx={{
              marginTop: "0",
              cursor: "pointer",
              color: "blue",
              fontSize: "40px"
            }}
          />
        </Stack>
        <Box sx={{
          width: '100%',
          height: 'calc(60vh - 200px)',
          minHeight: '400px',
          '& .MuiTableContainer-root': {
            maxHeight: '50%',
            minHeight: '400px',
          },
          '& .MuiTablePagination-toolbar': {
            flexWrap: 'wrap',
          }
        }}>
          <MUIDataTable
            title={'Department List'}
            data={data.data || []}
            columns={columns}
            options={{
              ...options,
              tableBodyMaxHeight: '30vh',
              responsive: 'standard',
              fixedHeader: true,
              elevation: 0,
            }}
          />
        </Box>
      </Box>
      <DepartmentSettingModal
        open={modalOpen}
        handleClose={modalHandleClose}
        label="Department Name"
        type="text"
        textboxlabel="Add Department"
        id="depratmentName"
        name="name"
        value={addValue.name}
        onChangeHandle={addChangeHandler}
        buttonlabel="Add Department"
        addClickHandler={addClickHandler}
        loadingbtn={btnLoader}
      />
      <DepartmentSettingModal
        open={editmodalOpen}
        handleClose={modalHandleClose}
        label="Edit Department"
        type="text"
        textboxlabel="Department Name"
        id="editDepratmentName"
        name="name"
        value={editValue.name}
        onChangeHandle={editChangeHandler}
        buttonlabel="Update Department"
        addClickHandler={addClickHandler}
        loadingbtn={btnLoader}
      />
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        sx={{ '& .MuiDialog-paper': { minHeight: '200px' } }}
      >
        <DialogTitle>Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this department?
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
    </Page>
  );
};

export default Departments;
