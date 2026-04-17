import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Divider,
  CircularProgress
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useGetAttachmentCategoryQuery } from '../../redux/services/settings/EmailTamplateService';

const AttachmentCategoryModal = ({ open, handleClose, onSave, selectedCategory, selectedSubcategory }) => {
  const [tempCategory, setTempCategory] = useState(selectedCategory || '');
  const [tempSubcategory, setTempSubcategory] = useState(selectedSubcategory || '');
  const [loading, setLoading] = useState(false);

  // Fetch categories and subcategories from API
  const { data: attachmentData, isLoading: isLoadingAttachment, error: attachmentError } = useGetAttachmentCategoryQuery();

  const handleCategoryChange = (category) => {
    setTempCategory(category);
    setTempSubcategory(''); // Reset subcategory when category changes
  };

  const handleSubcategoryChange = (subcategory) => {
    setTempSubcategory(subcategory);
  };

  const handleSave = async () => {
    if (!tempCategory || !tempSubcategory) {
      return;
    }
    
    setLoading(true);
    try {
      await onSave({
        category: tempCategory,
        subcategory: tempSubcategory
      });
      handleClose();
    } catch (error) {
      console.error('Error saving attachment category:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setTempCategory(selectedCategory || '');
    setTempSubcategory(selectedSubcategory || '');
    handleClose();
  };

  // Extract categories and subcategories from API response
  const categories = attachmentData?.data?.categories || [];
  const subcategories = attachmentData?.data?.subcategories || [];

  // Find selected category and subcategory labels for display
  const selectedCategoryLabel = categories.find(cat => cat.value === tempCategory)?.label || tempCategory;
  const selectedSubcategoryLabel = subcategories.find(sub => sub.value === tempSubcategory)?.label || tempSubcategory;

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      maxWidth="md"
      fullWidth
      BackdropProps={{ style: { background: 'rgba(0, 0, 0, 0.5)' } }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h6" component="div">
          Attachment Category
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Select a category and subcategory for your attachment
        </Typography>
      </DialogTitle>
      
      <DialogContent dividers>
        {isLoadingAttachment && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
            <CircularProgress />
            <Typography variant="body2" sx={{ ml: 2 }}>
              Loading categories...
            </Typography>
          </Box>
        )}
        
        {attachmentError && !isLoadingAttachment && (
          <Box sx={{ textAlign: 'center', py: 6, color: 'error.main' }}>
            <Typography variant="body2">
              Error loading categories. Please try again.
            </Typography>
          </Box>
        )}
        
        {!isLoadingAttachment && !attachmentError && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Category Selection - Top Row */}
            <Box>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Category
              </Typography>
              <Grid container spacing={2}>
                {categories.map((category) => (
                  <Grid item xs={12} sm={6} md={3} key={category.value}>
                    <Card
                      sx={{
                        cursor: 'pointer',
                        border: tempCategory === category.value ? '2px solid #1976d2' : '1px solid #e0e0e0',
                        bgcolor: tempCategory === category.value ? '#f3f8ff' : 'inherit',
                        transition: 'all 0.2s ease',
                        height: '100%',
                        '&:hover': {
                          bgcolor: tempCategory === category.value ? '#f3f8ff' : '#f5f5f5',
                          borderColor: tempCategory === category.value ? '#1976d2' : '#bdbdbd'
                        }
                      }}
                      onClick={() => handleCategoryChange(category.value)}
                    >
                      <CardContent sx={{ py: 2, px: 2, '&:last-child': { pb: 2 }, textAlign: 'center' }}>
                        <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                          {category.label}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>

            {/* Subcategory Selection - Bottom Row */}
            <Box>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Subcategory
              </Typography>
              {tempCategory ? (
                <Grid container spacing={2}>
                  {subcategories.map((subcategory) => (
                    <Grid item xs={12} sm={6} md={4} key={subcategory.value}>
                      <Card
                        sx={{
                          cursor: 'pointer',
                          border: tempSubcategory === subcategory.value ? '2px solid #1976d2' : '1px solid #e0e0e0',
                          bgcolor: tempSubcategory === subcategory.value ? '#f3f8ff' : 'inherit',
                          transition: 'all 0.2s ease',
                          height: '100%',
                          '&:hover': {
                            bgcolor: tempSubcategory === subcategory.value ? '#f3f8ff' : '#f5f5f5',
                            borderColor: tempSubcategory === subcategory.value ? '#1976d2' : '#bdbdbd'
                          }
                        }}
                        onClick={() => handleSubcategoryChange(subcategory.value)}
                      >
                        <CardContent sx={{ py: 2, px: 2, '&:last-child': { pb: 2 }, textAlign: 'center' }}>
                          <Typography variant="body2">
                            {subcategory.label}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary', border: '1px dashed #e0e0e0', borderRadius: 1 }}>
                  <Typography variant="body2">
                    Please select a category first
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        )}

        {/* Selected Values Preview */}
        {tempCategory && tempSubcategory && (
          <Box sx={{ mt: 3, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Selected:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                label={`Category: ${selectedCategoryLabel}`}
                color="primary"
                variant="outlined"
              />
              <Chip
                label={`Subcategory: ${selectedSubcategoryLabel}`}
                color="secondary"
                variant="outlined"
              />
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleCancel} color="inherit">
          Cancel
        </Button>
        <LoadingButton
          onClick={handleSave}
          variant="contained"
          loading={loading}
          disabled={!tempCategory || !tempSubcategory || isLoadingAttachment}
        >
          Save
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default AttachmentCategoryModal; 