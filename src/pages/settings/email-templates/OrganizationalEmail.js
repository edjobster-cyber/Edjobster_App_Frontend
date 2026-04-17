import React, { useState, useEffect } from 'react';
import MUIDataTable from 'mui-datatables';
import {
  Typography,
  Button,
  Stack,
  useMediaQuery,
  useTheme,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VerifiedIcon from '@mui/icons-material/Verified';
import { Close } from '@mui/icons-material';
import { useDeleteOrganizationalEmailMutation, useGetOrganizationalEmailsQuery, useVerifyOrganizationalEmailMutation } from '../../../redux/services/settings/OrganizationalEmailService';
import { showToast } from '../../../utils/toast';
import OrganizationalEmailModal from './OrganizationalEmailModal';
import Iconify from '../../../components/Iconify';
import ConfirmationDialog from '../../main/ConfirmationDialog';
// import ConfirmationDialog from './pages/main/ConfirmationDialog';
// import Iconify from '../Iconify';
// import OrganizationalEmailModal from './OrganizationalEmailModal';
// import ConfirmationDialog from '../../pages/main/ConfirmationDialog';
// import { showToast } from '../../utils/toast';
// import {
//   useGetOrganizationalEmailsQuery,
//   useDeleteOrganizationalEmailMutation,
//   useVerifyOrganizationalEmailMutation,
// } from '../../redux/services/settings/OrganizationalEmailService';

const OrganizationalEmail = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [viewData, setViewData] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  
  const { data, isLoading, refetch } = useGetOrganizationalEmailsQuery();
  const [deleteOrganizationalEmail, { isLoading: isDeleting }] = useDeleteOrganizationalEmailMutation();
  const [verifyOrganizationalEmail, { isLoading: isVerifying }] = useVerifyOrganizationalEmailMutation();

  // Extract the actual data array from the response
  const tableData = Array.isArray(data?.data) ? data.data : [];

  useEffect(() => {
    refetch();
  }, [refetch]);

  const handleAddNew = () => {
    setEditData(null);
    setModalOpen(true);
  };

  const handleEdit = (rowData) => {
    setEditData(rowData);
    setModalOpen(true);
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setDeleteConfirmOpen(true);
  };

  const handleView = (rowData) => {
    setViewData(rowData);
    setViewDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteOrganizationalEmail(deleteId).unwrap();
      showToast('success', 'Organizational email deleted successfully');
      refetch();
    } catch (error) {
      showToast('error', error?.data?.message || 'Failed to delete organizational email');
    } finally {
      setDeleteConfirmOpen(false);
      setDeleteId(null);
    }
  };

  const handleVerify = async (id) => {
    try {
      await verifyOrganizationalEmail(id).unwrap();
      showToast('success', 'Verification email sent successfully');
      refetch();
    } catch (error) {
      showToast('error', error?.data?.message || 'Failed to send verification email');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    };
    return new Date(dateString).toLocaleString(undefined, options);
  };

  const columns = [
    {
      name: 'email',
      label: 'Email',
      options: {
        filter: true,
        sort: true,
        setCellProps: () => ({ style: { maxWidth: '200px' } }),
      },
    },
    {
      name: 'name', // This is correct based on your API response
      label: 'Display Name',
      options: {
        filter: true,
        sort: true,
        setCellProps: () => ({ style: { maxWidth: '200px' } }),
      },
    },
    // {
    //   name: 'status',
    //   label: 'Status',
    //   options: {
    //     filter: true,
    //     sort: true,
    //     customBodyRender: (value) => (
    //       <Chip
    //         label={value === 'verified' ? 'Verified' : 'Pending'}
    //         color={value === 'verified' ? 'success' : 'warning'}
    //         size="small"
    //         icon={value === 'verified' ? <VerifiedIcon /> : null}
    //       />
    //     ),
    //   },
    // },
    // {
    //   name: 'created_by',
    //   label: 'Created By',
    //   options: {
    //     filter: true,
    //     sort: true,
    //     customBodyRender: (value) => value?.name || 'N/A',
    //   },
    // },
    {
      name: 'created_at',
      label: 'Created Date',
      options: {
        filter: true,
        sort: true,
        customBodyRender: (value) => formatDate(value),
      },
    },
    {
      name: 'updated_at',
      label: 'Last Modified',
      options: {
        filter: true,
        sort: true,
        customBodyRender: (value) => formatDate(value),
      },
    },
    {
      name: 'actions',
      label: 'Actions',
      options: {
        filter: false,
        sort: false,
        customBodyRenderLite: (dataIndex) => {
          const rowData = tableData[dataIndex];
          if (!rowData) return null;

          return (
            <Stack direction="row" spacing={1}>
              <IconButton
                size="small"
                color="primary"
                onClick={() => handleView(rowData)}
                title="View"
              >
                <VisibilityIcon />
              </IconButton>
              
              <IconButton
                size="small"
                color="primary"
                onClick={() => handleEdit(rowData)}
                title="Edit"
              >
                <EditIcon />
              </IconButton>
              
              <IconButton
                size="small"
                color="error"
                onClick={() => handleDelete(rowData.id)}
                title="Delete"
              >
                <DeleteIcon />
              </IconButton>
              
              {/* {rowData.status !== 'verified' && (
                <LoadingButton
                  size="small"
                  variant="outlined"
                  onClick={() => handleVerify(rowData.id)}
                  loading={isVerifying}
                  title="Send Verification"
                >
                  Verify
                </LoadingButton>
              )} */}
            </Stack>
          );
        },
      },
    },
  ];

  const options = {
    filterType: 'dropdown',
    responsive: 'standard',
    filter: true,
    download: true,
    print: true,
    rowsPerPage: 10,
    rowsPerPageOptions: [10, 20, 30],
    viewColumns: true,
    selectableRows: 'none',
  };

  // Show loading state
  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography variant="h4" color="textPrimary">
            Organizational Email
          </Typography>
          <IconButton size="small" title="Help">
            <HelpOutlineIcon />
          </IconButton>
        </Stack>
        <Button
          variant="contained"
          onClick={handleAddNew}
          startIcon={<Iconify icon="eva:plus-fill" />}
          sx={{ minWidth: '200px' }}
        >
          Add Organizational Email
        </Button>
      </Stack>

      <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
        Organizational Email lets you send notifications and updates from a branded email address 
        (e.g., notifications@yourdomain.com), enhancing professionalism and maintaining privacy.
      </Typography>

      <Typography 
        variant="body2" 
        sx={{ 
          mb: 3, 
          p: 1, 
          backgroundColor: 'warning.light', 
          borderRadius: 1,
          color: 'warning.dark'
        }}
      >
        Email addresses must be verified before being used.
      </Typography>

      <MUIDataTable
        title="Organizational Emails"
        data={tableData}
        columns={columns}
        options={options}
      />

      <OrganizationalEmailModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editData={editData}
        refetch={refetch}
      />
      
      {/* <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h5">Delete Organizational Email</Typography>
          <IconButton
            aria-label="close"
            onClick={() => setDeleteConfirmOpen(false)}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
            }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button onClick={confirmDelete} color="error">Delete</Button>
        </DialogActions>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this organizational email? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
      </Dialog> */}
      <ConfirmationDialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Delete"
        message="Are you sure you want to delete the selected Organizational Email?"
        onConfirm={confirmDelete}
      />

      {/* View Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ position: 'relative', paddingRight: '50px' }}>
          <Typography variant="h5">Organizational Email Details</Typography>
          <IconButton
            aria-label="close"
            onClick={() => setViewDialogOpen(false)}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.08)',
              },
            }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {viewData && (
            <Stack spacing={2}>
              <div>
                <Typography variant="subtitle2" color="textSecondary">
                  Email Address:
                </Typography>
                <Typography variant="body1">{viewData.email}</Typography>
              </div>
              
              <div>
                <Typography variant="subtitle2" color="textSecondary">
                  Display Name:
                </Typography>
                <Typography variant="body1">{viewData.name}</Typography>
              </div>
              
              <div>
                <Typography variant="subtitle2" color="textSecondary">
                  Status:
                </Typography>
                <Chip
                  label={viewData.status === 'verified' ? 'Verified' : 'Pending'}
                  color={viewData.status === 'verified' ? 'success' : 'warning'}
                  size="small"
                />
              </div>
              
              {viewData.signature && (
                <div>
                  <Typography variant="subtitle2" color="textSecondary">
                    Signature:
                  </Typography>
                  <div 
                    dangerouslySetInnerHTML={{ __html: viewData.signature }}
                    style={{ 
                      border: '1px solid #e0e0e0', 
                      padding: '10px', 
                      borderRadius: '4px',
                      backgroundColor: '#f9f9f9'
                    }}
                  />
                </div>
              )}
            </Stack>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default OrganizationalEmail;