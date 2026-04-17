import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Typography,
  MenuItem,
  Select,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Grid,
  IconButton,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
  CardHeader,
  CardActions
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { ToastContainer } from 'react-toastify';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { showToast } from '../../../utils/toast';
import { useAddUnsubscribeLinkMutation, useGetUnsubscribeLinkQuery } from '../../../redux/services/settings/EmailTamplateService';
import { useLazyCheckFeatureAvailabilityQuery } from '../../../redux/services/feature/FeatureService';

const UnsubscribeEditor = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const mergeFields = [
    'Unsubscribe Link',
    'From Address',
    'Organization Information',
    'Organization Name',
    'Organization Description',
    'Website',
  ];


  const { data: unsubscribeLink, isLoading: unsubscribeLinkLoading, refetch: unsubscribeLinkRefetch } = useGetUnsubscribeLinkQuery();
  const [addUnsubscribeLink, { isLoading: addUnsubscribeLinkLoading }] = useAddUnsubscribeLinkMutation();
  const [triggerFeatureCheck, { data: featureData }] = useLazyCheckFeatureAvailabilityQuery();
  const [selectedField, setSelectedField] = useState('Unsubscribe Link');
  const [editorValue, setEditorValue] = useState();

  const textareaRef = useRef(null);

  useEffect(() => {
    unsubscribeLinkRefetch();
    triggerFeatureCheck("unsubscribe_link");
    // if (unsubscribeLink) {
    setEditorValue(unsubscribeLink?.body || `If you think this is SPAM and if you no longer want to receive these messages, please click this: \${Unsubscribe_Link}`);
    // }
  }, [unsubscribeLinkRefetch, triggerFeatureCheck]);

  const handleCopy = () => {
    const textToCopy = `\${${selectedField.replace(/\s/g, '_')}}`;
    navigator.clipboard.writeText(textToCopy);
    showToast("success", 'Copied to clipboard!');
  };

  const handleSave = async () => {
    try {
      const response = await addUnsubscribeLink({
        body: editorValue,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser")?.access}`
        }
      }).unwrap();

      if (response) {
        showToast("success", 'Unsubscribe link saved successfully!');
        unsubscribeLinkRefetch();
      }
    } catch (error) {
      showToast("error", error?.data?.message || error?.data?.detail || 'Failed to save unsubscribe link');
      console.error('Error saving unsubscribe link:', error);
    }
  };

  const modules = {
    toolbar: [
      [{ font: [] }],
      [{ size: ['small', false, 'large', 'huge'] }],
      ['bold', 'italic', 'underline'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ align: [] }],
      [{ color: [] }, { background: [] }],
      ['clean']
    ]
  };

  const formats = [
    'font',
    'size',
    'bold', 'italic', 'underline',
    'list', 'bullet',
    'align',
    'color', 'background'
  ];

  return (
    // <Card
    //   sx={{
    //     p: { xs: 2, md: 3 },
    //     m: 'auto',
    //     mt: 4,
    //     maxWidth: 1000,
    //     boxShadow: 3,
    //     borderRadius: 3,
    //     // backgroundColor: '#f9f9fc'
    //   }}
    // >
    <>
      <ToastContainer />
      <CardHeader
        title="Unsubscribe Editor"
        subheader="Unsubscribe link will show at the end of all outgoing messages except email alerts."
      />

      <CardContent>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Available Merge Fields</InputLabel>
              <Select
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                label="Available Merge Fields"
              >
                {mergeFields.map((field) => (
                  <MenuItem key={field} value={field}>
                    {field}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Merge Field Value"
              value={`\${${selectedField.replace(/\s/g, '_')}}`}
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleCopy}>
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                ),
              }}
              size="small"
            />
          </Grid>
        </Grid>

        <Box mt={4}>
          <Typography variant="h6" gutterBottom>
            Body
          </Typography>
          <Box
            sx={{
              border: '1px solid #ccc',
              borderRadius: 2,
              overflow: 'hidden',
              minHeight: 200,
              maxHeight: isMobile ? 300 : 400,
              '& .ql-editor': {
                minHeight: 200,
                fontSize: 16
              }
            }}
          >
            <ReactQuill
              theme="snow"
              modules={modules}
              formats={formats}
              value={editorValue}
              onChange={(value) => setEditorValue(value)}
              style={{ height: '100%' }}
            />
          </Box>
        </Box>
      </CardContent>

      <CardActions sx={{ justifyContent: 'flex-end', px: 3, pb: 3 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSave}
          disabled={addUnsubscribeLinkLoading || !featureData?.isAvailable}
        >
          {addUnsubscribeLinkLoading ? 'Saving...' : 'Save'}
        </Button>
      </CardActions>
    </>
    // </Card>
  );
};

export default UnsubscribeEditor;