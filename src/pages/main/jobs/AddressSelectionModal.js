import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';

const AddressSelectionModal = ({ 
  open, 
  onClose, 
  jobAddressData, 
  onAddressSelect 
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          minHeight: '500px',
          maxHeight: '90vh',
          height: 'auto'
        }
      }}
    >
      <DialogTitle>
        <Typography variant="h6" component="div">
          Select Address
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ minHeight: '400px', maxHeight: '70vh' }}>
        {!jobAddressData?.data || jobAddressData.data.length === 0 ? (
          <Typography>No addresses available</Typography>
        ) : (
          <TableContainer
            component={Paper}
            sx={{
              maxHeight: 'calc(70vh - 120px)',
              minHeight: '300px',
              overflow: 'auto'
            }}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Address</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>City</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>State</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Country</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Pincode</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', backgroundColor: '#f5f5f5' }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobAddressData.data.map((address) => (
                  <TableRow key={address.id} hover sx={{ '&:hover': { backgroundColor: '#f9f9f9' } }}>
                    <TableCell sx={{ py: 2 }}>{address.name}</TableCell>
                    <TableCell sx={{ py: 2, maxWidth: '200px', wordBreak: 'break-word' }}>{address.address}</TableCell>
                    <TableCell sx={{ py: 2 }}>{address.city_name}</TableCell>
                    <TableCell sx={{ py: 2 }}>{address.state_name}</TableCell>
                    <TableCell sx={{ py: 2 }}>{address.country_name}</TableCell>
                    <TableCell sx={{ py: 2 }}>{address.pincode}</TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => onAddressSelect(address)}
                        sx={{
                          minWidth: 'auto',
                          px: 2,
                          textTransform: 'none',
                          borderRadius: 1
                        }}
                      >
                        Select
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddressSelectionModal;
