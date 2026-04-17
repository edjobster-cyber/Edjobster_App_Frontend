import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Paper,
  Divider,
  Chip,
  IconButton,
  Tab,
  Tabs,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import CustomTooltip from './CustomTooltip';

const RJMSAnalysisDialog = ({ open = false, onClose = () => {}, rjmsData = [] }) => {
  const [activeTab, setActiveTab] = useState(0);
  
  if (!rjmsData?.length) return null;
  
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const getColorForScore = (score) => {
    if (score >= 90) return 'success';
    if (score >= 75) return 'info';
    if (score >= 50) return 'warning';
    return 'error';
  };

  const getVarianceColor = (variance) => {
    if (variance <= 10) return 'success';
    if (variance <= 25) return 'info';
    return 'error';
  };

  const getConsistencyColor = (consistency) => {
    if (consistency === 'Consistent') return 'success';
    if (consistency === 'Review Needed') return 'info';
    return 'error';
  };

  const renderAnalysis = (analysis, index) => {
    const { result } = analysis;
    const { sections, sms, rjms, variance, consistency } = result;
    
    return (
      <div key={index} hidden={activeTab !== index}>
        <Box mt={2} display="flex" gap={2} alignItems="center" mb={3}>
          {/* <Chip
            label={`SMS Score: ${sms}%`}
            color={getColorForScore(sms)}
            variant="outlined"
          /> */}
          <CustomTooltip text="Resume Job Match Score"  >
          <Chip
            label={`RJMS Score: ${rjms}%`}
            color={getColorForScore(rjms)}
            variant="outlined"
          />
          </CustomTooltip>
          {/* <Chip
            label={`SMS: ${sms}%`}
            color={getColorForScore(sms)}
            variant="outlined"
          /> */}
          <Chip
            label={`Variance: ${variance}%`}
            color={getVarianceColor(variance)}
            variant="outlined"
          />
          <Chip
            label={`Consistency: ${consistency}`}
            color={getConsistencyColor(consistency)}
            variant="outlined"
          />
          <Typography variant="caption" color="textSecondary" sx={{ ml: 'auto' }}>
            {new Date(analysis.created_at).toLocaleString()}
          </Typography>
        </Box>
        <Box display="flex" flexDirection="column" gap={3}>
          {sections && Object?.entries(sections)?.map(([key, section]) => (
            <Paper key={key} variant="outlined" sx={{ p: 2 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle1" sx={{ textTransform: 'capitalize' }}>
                  {key.replace(/_/g, ' ')}
                </Typography>
                <Chip
                  label={`${section.score}%`}
                  color={getColorForScore(section.score)}
                  size="small"
                />
              </Box>
              <Divider sx={{ my: 1 }} />
              <Box>
                {Array.isArray(section.explanation) ? (
                  <ul style={{ margin: 0, paddingLeft: 20 }}>
                    {section?.explanation?.map((item, idx) => (
                      <li key={idx}>
                        <Typography variant="body2">{item}</Typography>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Typography variant="body2">{section.explanation}</Typography>
                )}
              </Box>
            </Paper>
          ))}
        </Box>
      </div>
    );
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: { 
          height: '80vh',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column'
        }
      }}
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Ai Match Score</Typography>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            variant="scrollable"
            scrollButtons="auto"
            aria-label="RJMS Analysis Tabs"
          >
            {rjmsData.map((analysis, index) => (
              <Tab 
                key={index} 
                label={`${analysis.job_title}`} 
                id={`analysis-tab-${index}`}
                aria-controls={`analysis-tabpanel-${index}`}
              />
            ))}
          </Tabs>
        </Box>
        {rjmsData.map((analysis, index) => renderAnalysis(analysis, index))}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

RJMSAnalysisDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  rjmsData: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string,
    job_title: PropTypes.string,
    created_at: PropTypes.string,
    sms_score: PropTypes.number,
    result: PropTypes.shape({
      sms: PropTypes.number,
      rjms: PropTypes.number,
      variance: PropTypes.number,
      consistency: PropTypes.string,
      sections: PropTypes.objectOf(PropTypes.shape({
        score: PropTypes.number,
        explanation: PropTypes.oneOfType([
          PropTypes.string,
          PropTypes.arrayOf(PropTypes.string)
        ])
      }))
    })
  }))
};

export default RJMSAnalysisDialog;
