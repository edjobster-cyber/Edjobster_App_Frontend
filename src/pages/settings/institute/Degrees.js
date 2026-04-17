import { useState, useEffect } from 'react';
// material
import { Stack, Box, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from '@mui/material';
import MUIDataTable from 'mui-datatables';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddCircleRoundedIcon from '@mui/icons-material/AddCircleRounded';
// components
// import { sortedDataFn } from 'src/utils/getSortedData';
import DegreeSettingModal from './DegreeSettingModal';
import Page from '../../../components/Page';
import { useDegreeGetQuery, useAddDegreeMutation, useUpdateDegreeMutation, useDeleteDegreeMutation } from "../../../redux/services/settings/DegreeService";
import DataTableLazyLoading from '../../../components/lazyloading/DataTableLazyLoading';
import { showToast } from "../../../utils/toast";
// mock

const Degrees = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editmodalOpen, setEditModalOpen] = useState(false);
  const { data = [], isLoading, refetch } = useDegreeGetQuery();
  const [AddDegree, AddDegreeInfo] = useAddDegreeMutation();
  const [UpdateDegree, UpdateDegreeInfo] = useUpdateDegreeMutation();
  const [DeleteDegree, DeleteDegreeInfo] = useDeleteDegreeMutation();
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

  useEffect(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (AddDegreeInfo.isSuccess) {
      setModalOpen(false);
      refetch();
      showToast("success", "degree successfully added.");
      setBtnLoader(false);
      AddDegreeInfo.reset();
    }
    if (AddDegreeInfo.isError) {
      showToast("error", AddDegreeInfo.error.data.msg);
      setBtnLoader(false);
      AddDegreeInfo.reset();
    }
    if (UpdateDegreeInfo.isSuccess) {
      refetch();
      showToast("success", "degree successfully updated.");
      setEditModalOpen(false);
      setBtnLoader(false);
      UpdateDegreeInfo.reset();
    }
    if (UpdateDegreeInfo.isError) {
      showToast("error", UpdateDegreeInfo.error.data.msg);
      setBtnLoader(false);
      UpdateDegreeInfo.reset();
    }
  }, [modalOpen, AddDegreeInfo, refetch, UpdateDegreeInfo])

  if (isLoading) {
    return <DataTableLazyLoading />
  }
  if (DeleteDegreeInfo.isSuccess) {
    showToast("success", "degree successfully deleted.");
    DeleteDegreeInfo.reset();
  }
  if (DeleteDegreeInfo.isError) {
    showToast("error", DeleteDegreeInfo.error.data.msg);
    DeleteDegreeInfo.reset();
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

  const addNewDegreeHandler = () => {
    setModalOpen(true);
    setModalName("Add");
  };

  const onEditModalHandler = (dataIndex) => {
    // const dataArr = sortedData;
    // const currentDataObj = dataArr[dataIndex];
    setEditValue(dataIndex.row)
    setEditModalOpen(true);
    setModalName("Edit");
  };

  const onDeleteHandler = async (dataIndex) => {
    await DeleteDegree(dataIndex.id);
    refetch();
  }
  const columns = [
    {
      name: 'name',
      label: 'Degree Name',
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
            // <div>
            //     <IconButton onClick={() => onEditModalHandler(tableMeta)} disabled={isDisabled}>
            //       <EditIcon />
            //     </IconButton>
            //     <IconButton onClick={() => handleDialogOpen(tableMeta)} disabled={isDisabled}>
            //       <DeleteIcon />
            //     </IconButton>
            // </div>
          );
        }
      }
    }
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
  const addClickHandler = async () => {
    setBtnLoader(true);
    if (modalName === "Add") {
      const response = await AddDegree(addValue);
      if (response?.error) {
        showToast('error', response?.error?.data?.msg || response?.error?.data?.message || 'Failed to add degree');
      } else {
        showToast('success', response?.data?.msg || response?.data?.message || 'degree successfully added.');
        setAddValue({ name: "" });
      }
    } else {
      const response = await UpdateDegree(editValue);
      if (response?.error) {
        showToast('error', response?.error?.data?.msg || response?.error?.data?.message || 'Failed to update degree');
      } else {
        showToast('success', response?.data?.msg || response?.data?.message || 'degree successfully updated.');
      }
    }
  };

  const addChangeHandler = (e) => {
    setAddValue({ [e.target.name]: e.target.value });
  }

  const editChangeHandler = (e) => {
    setEditValue({ ...editValue, [e.target.name]: e.target.value })
  }

  return (
    <Page title="Degree">
      <Box sx={{
        marginTop: "0"
      }}>
        <Stack direction="row" alignItems="center" justifyContent="flex-end" sx={{ marginTop: "0" }}>
          <AddCircleRoundedIcon onClick={addNewDegreeHandler}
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
            title={"Degrees"}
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
        </div>
      </Box>
      <DegreeSettingModal
        open={modalOpen}
        handleClose={modalHandleClose}
        label="Degree Name"
        type="text"
        textboxlabel="Add Degree"
        id="degreeName"
        name="name"
        value={addValue.name}
        onChangeHandle={addChangeHandler}
        buttonlabel="Add Degree"
        addClickHandler={addClickHandler}
        loadingbtn={btnLoader}
      />
      <DegreeSettingModal
        open={editmodalOpen}
        handleClose={modalHandleClose}
        label="Edit Degree"
        type="text"
        textboxlabel="Degree Name"
        id="editDegreeName"
        name="name"
        value={editValue.name}
        onChangeHandle={editChangeHandler}
        buttonlabel="Update Degree"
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
            Are you sure you want to delete this degree?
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

export default Degrees;
