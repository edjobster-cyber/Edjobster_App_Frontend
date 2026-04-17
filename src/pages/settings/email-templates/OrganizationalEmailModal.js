import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  TextField,
  Typography,
  IconButton,
  useMediaQuery,
  useTheme,
  Grid,
  Box,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import CloseIcon from '@mui/icons-material/Close';
import { useAddOrganizationalEmailMutation, useUpdateOrganizationalEmailMutation } from '../../../redux/services/settings/OrganizationalEmailService';
import RichTextEditer from '../../../components/Rich-text-editer/RichTextEditer';
import { showToast } from '../../../utils/toast';
// import RichTextEditer from '../Rich-text-editer/RichTextEditer';
// import { showToast } from '../../utils/toast';
// import {
//   useAddOrganizationalEmailMutation,
//   useUpdateOrganizationalEmailMutation,
// } from '../../redux/services/settings/OrganizationalEmailService';

const OrganizationalEmailModal = ({ 
  open, 
  onClose, 
  editData = null, 
  refetch 
}) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    signature: '',
  });
  
  const [errors, setErrors] = useState({});
  
  const [addOrganizationalEmail, { isLoading: isAdding }] = useAddOrganizationalEmailMutation();
  const [updateOrganizationalEmail, { isLoading: isUpdating }] = useUpdateOrganizationalEmailMutation();
  
  const isEditing = Boolean(editData);
  const isLoading = isAdding || isUpdating;

  useEffect(() => {
    if (editData) {
      setFormData({
        name: editData.name || '',
        email: editData.email || '',
        signature: editData.signature || '',
      });
    } else {
      setFormData({
        name: '',
        email: '',
        signature: '',
      });
    }
    setErrors({});
  }, [editData, open]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleSignatureChange = (content) => {
    setFormData(prev => ({
      ...prev,
      signature: content
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Display name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        signature: formData.signature,
      };

      if (isEditing) {
        await updateOrganizationalEmail({
          id: editData.id,
          ...payload
        }).unwrap();
        showToast('success', 'Organizational email updated successfully');
      } else {
        await addOrganizationalEmail(payload).unwrap();
        showToast('success', 'Organizational email added successfully');
      }
      
      refetch();
      onClose();
    } catch (error) {
      const errorMessage = error?.data?.message || 'An error occurred';
      showToast('error', errorMessage);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      email: '',
      signature: '',
    });
    setErrors({});
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullScreen={fullScreen}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        <Typography variant="h4">
          {isEditing ? 'Update Organizational Email' : 'Add Organizational Email address'}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Display Name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                error={Boolean(errors.name)}
                helperText={errors.name}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Registered Email Address"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                error={Boolean(errors.email)}
                helperText={errors.email}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="body1" sx={{ mb: 1 }}>
                Signature
              </Typography>
              <Box sx={{ border: '1px solid #e0e0e0', borderRadius: 1 }}>
                <RichTextEditer
                  body={formData.signature}
                  onChange={handleSignatureChange}
                  variableData={[]} // Add variable data if needed
                />
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ padding: 2 }}>
          <Button onClick={handleClose} variant="outlined">
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            variant="contained"
            loading={isLoading}
          >
            {isEditing ? 'Update' : 'Send notification'}
          </LoadingButton>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default OrganizationalEmailModal;