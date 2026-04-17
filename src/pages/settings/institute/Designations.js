import { useState, useEffect, useMemo } from 'react';
// material
import { Stack, Box, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleRoundedIcon from '@mui/icons-material/AddCircleRounded';
import MUIDataTable from 'mui-datatables';
// components
// eslint-disable-next-line import/no-unresolved
import { sortedDataFn } from 'src/utils/getSortedData';
import DesignationSettingModal from './DesignationSettingModal';
import Page from '../../../components/Page';

import {
  useDesignationGetQuery,
  useAddDesignationMutation,
  useUpdateDesignationMutation,
  useDeleteDesignationMutation,
} from '../../../redux/services/settings/DesignationService';
import DataTableLazyLoading from '../../../components/lazyloading/DataTableLazyLoading';
import { showToast } from "../../../utils/toast";
// mock

const Designations = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editmodalOpen, setEditModalOpen] = useState(false);
  // const { data: companyData, refetch: companyRefetch } = useGetCompanyInfoQuery();
  const { data = [], isLoading, refetch } = useDesignationGetQuery();
  const [AddDesignation, AddDesignationInfo] = useAddDesignationMutation();
  const [UpdateDesignation, UpdateDesignationInfo] = useUpdateDesignationMutation();
  const [DeleteDesignation, DeleteDesignationInfo] = useDeleteDesignationMutation();
  const [btnLoader, setBtnLoader] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDataIndex, setSelectedDataIndex] = useState(null);

  const [addValue, setAddValue] = useState({
    name: ""
  });

  const [editValue, setEditValue] = useState({
    id: undefined,
    name: ""
  });
  const [modalName, setModalName] = useState("add");

  const columns = [
    {
      name: 'name',
      label: 'Designation Name',
      options: {
        filter: true,
        sort: true,
      }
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
                style={{ cursor: isDisabled ? 'not-allowed' : 'pointer', marginRight: '10px', color: isDisabled ? 'gray' : 'blue' }}
                onClick={() => !isDisabled && onEditModalHandler(tableMeta.rowData)}
              />
              <DeleteIcon
                style={{ cursor: isDisabled ? 'not-allowed' : 'pointer', color: isDisabled ? 'gray' : 'red' }}
                onClick={() => !isDisabled && handleDialogOpen(tableMeta.rowData)}
              />
            </div>
          );
        }
      }
    },
  ];

  const options = {
    filterType: 'checkbox',
    selectableRows: 'none',
    print: false,
    download: false,
    viewColumns: false,
    pagination: false,
    filter: false,
    responsive: 'standard',
  };

  const sortedData = useMemo(() => {
    const result = sortedDataFn(data.data || []);
    return result;
  }, [data])

  useEffect(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (AddDesignationInfo.isSuccess) {
      setModalOpen(false);
      refetch();
      showToast("success", "designation successfully added.");
      setBtnLoader(false);
      // setAddValue({ name: '' });
      AddDesignationInfo.reset();
    }
    if (AddDesignationInfo.isError) {
      showToast("error", AddDesignationInfo.error.data.msg);
      setBtnLoader(false);
      AddDesignationInfo.reset();
    }
    if (UpdateDesignationInfo.isSuccess) {
      refetch();
      showToast('success', 'designation successfully updated.');
      setEditModalOpen(false);
      setBtnLoader(false);
      UpdateDesignationInfo.reset();
    }
    if (UpdateDesignationInfo.isError) {
      showToast('error', UpdateDesignationInfo.error.data.msg);
      setBtnLoader(false);
      UpdateDesignationInfo.reset();
    }
  }, [modalOpen, AddDesignationInfo, refetch, UpdateDesignationInfo]);

  if (isLoading) {
    return <DataTableLazyLoading />
  }
  if (DeleteDesignationInfo.isSuccess) {
    showToast('success', 'department successfully deleted.');
    DeleteDesignationInfo.reset();
  }
  if (DeleteDesignationInfo.isError) {
    showToast('error', DeleteDesignationInfo.error.data.msg);
    DeleteDesignation.reset();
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

  const addNewDesignationHandler = () => {
    setModalOpen(true);
    setModalName("Add");
  };

  const onEditModalHandler = (dataIndex) => {
    setEditValue(dataIndex.row)
    setEditModalOpen(true);
    setModalName("Edit");
  };

  const onDeleteHandler = async (dataIndex) => {
    await DeleteDesignation(dataIndex.id);
    refetch();
  }

  const addClickHandler = async () => {
    setBtnLoader(true);
    if (modalName === 'Add') {
      const response = await AddDesignation(addValue);
      if (response?.error) {
        showToast('error', response?.error?.data?.msg || response?.error?.data?.message || 'Failed to add designation');
      } else {
        showToast('success', response?.data?.msg || response?.data?.message || 'designation successfully added.');
        setAddValue({ name: "" });
      }
    } else {
      const response = await UpdateDesignation(editValue);
      if (response?.error) {
        showToast('error', response?.error?.data?.msg || response?.error?.data?.message || 'Failed to update designation');
      } else {
        showToast('success', response?.data?.msg || response?.data?.message || 'designation successfully updated.');
      }
    }
  };

  const addChangeHandler = (e) => {
    setAddValue({ [e.target.name]: e.target.value });
  };

  const editChangeHandler = (e) => {
    setEditValue({ ...editValue, [e.target.name]: e.target.value })
  }

  return (
    <Page title="Designation">
      {/* <Box>
      <Stack direction="row" alignItems="center" justifyContent="flex-end" mb={5} sx={{marginTop:"0"}}>
          <AddCircleRoundedIcon onClick={addNewDesignationHandler}
          sx={{
            marginTop:"0",
            cursor:"pointer",
            color:"blue",
            fontSize:"40px"}}
          />
        </Stack>
          <MUIDataTable sx={{backgroundColor:"#f9fafb"}} title={'Designation List'} data={sortedData} columns={columns} options={options} />
      </Box> */}
      <Box sx={{
        marginTop: "0"
      }}>
        <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ marginTop: "0" }}>
          <AddCircleRoundedIcon onClick={addNewDesignationHandler}
            sx={{
              marginTop: "0",
              cursor: "pointer",
              color: "blue",
              fontSize: "40px"
            }}
          />
        </Stack>
        <div style={{ height: 400, width: '100%' }}>
          <MUIDataTable
            sx={{ backgroundColor: "#f9fafb" }}
            title={'Designation List'}
            data={sortedData}
            columns={columns}
            options={{
              ...options,
              tableBodyMaxHeight: '30vh'
            }}
          />
        </div>
      </Box>
      <DesignationSettingModal
        open={modalOpen}
        handleClose={modalHandleClose}
        label="Designation Name"
        type="text"
        textboxlabel="Add Designation"
        id="designationName"
        name="name"
        value={addValue.name}
        onChangeHandle={addChangeHandler}
        buttonlabel="Add Designation"
        addClickHandler={addClickHandler}
        loadingbtn={btnLoader}
      />
      <DesignationSettingModal
        open={editmodalOpen}
        handleClose={modalHandleClose}
        label="Edit Designation"
        type="text"
        textboxlabel="Designation Name"
        id="editDesignationName"
        name="name"
        value={editValue.name}
        onChangeHandle={editChangeHandler}
        buttonlabel="Update Designation"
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
            Are you sure you want to delete this designation?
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

export default Designations;
