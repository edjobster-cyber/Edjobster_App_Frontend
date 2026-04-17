import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { AutoAwesome as AutoAwesomeIcon } from '@mui/icons-material';
import ClearIcon from '@mui/icons-material/Clear';
import { useGenerateJobDescriptionMutation } from '../../redux/services/ai/AIService';
import { setFieldErrors, updateJobField } from '../../redux/job/JobReducer';
import { showToast } from '../../utils/toast';
import GenerateButton from './GenerateButton';
import CustomTooltip from '../CustomTooltip';
import InsufficientCreditsModal from '../common/InsufficientCreditsModal';
import { useCreditHistoryQuery } from '../../redux/services/settings/BillingService';
import { useGetCreditSubFeatureQuery } from '../../redux/services/settings/CreditsService';

const AIAssistButton = ({ sectionName }) => {
  const dispatch = useDispatch();
  const textValue = useSelector((state) => state.job.job);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [open, setOpen] = useState(false);
  const [openCreditModal, setOpenCreditModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Get credits for AI Assist feature
  const { data: creditsData, refetch: refetchCreditsData, error: creditsError } = useGetCreditSubFeatureQuery({ featureCode: 'AI_CREDITS', subFeatureCode: 'Generate_Job_Description' });
  const { data: creditHistory, isLoading: isCreditsLoading, refetch: refetchCreditHistory } = useCreditHistoryQuery();
  const availableCredits = creditHistory?.available_credit || 0;

  const [generateJobDescription] = useGenerateJobDescriptionMutation();

  // useEffect(() => {
  //   refetchCreditsData();
  // }, [openCreditModal]);

  const [formData, setFormData] = useState({
    jobTitle: '',
    exp_min: '',
    exp_max: '',
    salaryMin: '',
    salaryMax: '',
    department: '',
    skills: [],
    customPrompt: '',
    currency: '',
    educations: ''
  });

  const [newSkill, setNewSkill] = useState('');

  // Enhanced function to extract data from all sections of dynamic_job_data
  const extractFormData = useCallback(() => {
    if (!textValue?.dynamic_job_data) {
      return {
        jobTitle: '',
        exp_min: '',
        exp_max: '',
        salaryMin: '',
        salaryMax: '',
        department: '',
        skills: [],
        customPrompt: '',
        currency: '',
        educations: ''
      };
    }

    const extractedData = {
      jobTitle: '',
      exp_min: '',
      exp_max: '',
      salaryMin: '',
      salaryMax: '',
      department: '',
      skills: [],
      customPrompt: '',
      currency: '',
      educations: ''
    };

    // Loop through all sections to extract relevant data
    Object.values(textValue.dynamic_job_data).forEach(section => {
      if (!section) return;

      // Check if there's a nested description object
      // const descriptionData = section.description || {};

      // Extract Job Title (check multiple possible field names)
      if (section.job_title) extractedData.jobTitle = section.job_title;
      if (section.posting_title) extractedData.jobTitle = section.posting_title;
      if (section.title) extractedData.jobTitle = section.title;

      // Extract Work Experience - FIXED: Added proper exp_max extraction
      if (section.exp_min) extractedData.exp_min = section.exp_min.toString();
      if (section.exp_max) extractedData.exp_max = section.exp_max.toString();
      if (section.work_ex_min) extractedData.exp_min = section.work_ex_min.toString();
      if (section.work_ex_max) extractedData.exp_max = section.work_ex_max.toString();
      if (section.work_experience_min) extractedData.exp_min = section.work_experience_min.toString();
      if (section.work_experience_max) extractedData.exp_max = section.work_experience_max.toString();
      if (section.work_experience) {
        // Handle cases where work_experience is a string like "3-5 years"
        const expMatch = section.work_experience.match(/(\d+)-(\d+)/);
        if (expMatch) {
          extractedData.exp_min = expMatch[1];
          extractedData.exp_max = expMatch[2];
        }
      }

      // Extract Salary
      if (section.salary_minimum) extractedData.salaryMin = section.salary_minimum.toString();
      if (section.salary_min) extractedData.salaryMin = section.salary_min.toString();
      if (section.salary_maximum) extractedData.salaryMax = section.salary_maximum.toString();
      if (section.salary_max) extractedData.salaryMax = section.salary_max.toString();
      if (section.salary) extractedData.salaryMin = section.salary.toString();
      if (section.educations) extractedData.educations = section.educations.toString();
      if (section.currency) extractedData.currency = section.currency.toString();

      // Extract Department
      if (section.department) {
        if (typeof section.department === 'object' && section.department.name) {
          extractedData.department = section.department.name;
        } else if (typeof section.department === 'string') {
          extractedData.department = section.department;
        }
      }

      // Extract Skills/Speciality
      if (section.speciality) {
        if (Array.isArray(section.speciality)) {
          extractedData.skills = [...extractedData.skills, ...section.speciality];
        } else if (typeof section.speciality === 'string') {
          extractedData.skills.push(section.speciality);
        }
      }
      if (section.skills) {
        if (Array.isArray(section.skills)) {
          extractedData.skills = [...extractedData.skills, ...section.skills];
        } else if (typeof section.skills === 'string') {
          extractedData.skills.push(section.skills);
        }
      }
      if (section.required_skills) {
        if (Array.isArray(section.required_skills)) {
          extractedData.skills = [...extractedData.skills, ...section.required_skills];
        }
      }
    });

    // Remove duplicate skills
    extractedData.skills = [...new Set(extractedData.skills)];

    return extractedData;
  }, [textValue?.dynamic_job_data]);

  const isValidateAiAssistButton = () => {
    let status = true;
    const fieldErrors = { 'Create Job': [] };

    const fieldValue = textValue?.dynamic_job_data?.["Create Job"];
    if (!fieldValue) {
      // If no job data exists, mark all fields as missing
      fieldErrors["Create Job"].push("title", "department", "exp_min", "exp_max", "salary_min", "salary_max", "speciality", "currency", "educations");
      dispatch(setFieldErrors(fieldErrors));
      showToast("error", `Please fill Job Title`)
      return false;
    }

    if (!fieldValue.title) {
      fieldErrors["Create Job"].push("title");
      status = false;
      showToast("error", `Please fill Job Title`)
    }
    if (!fieldValue.department) {
      fieldErrors["Create Job"].push("department");
      status = false;
      showToast("error", `Please fill Department`)

    }
    if (!fieldValue.educations) {
      fieldErrors["Create Job"].push("educations");
      status = false;
      showToast("error", `Please fill Education`)

    }
    if (!fieldValue.exp_min) {
      fieldErrors["Create Job"].push("exp_min");
      status = false;
      showToast("error", `Please fill Min Exp`)

    }
    if (!fieldValue.exp_max) {
      fieldErrors["Create Job"].push("exp_max");
      status = false;
      showToast("error", `Please fill Max Exp`)

    }
    if (!fieldValue.salary_min) {
      fieldErrors["Create Job"].push("salary_min");
      status = false;
      showToast("error", `Please fill Min Salary`)

    }
    if (!fieldValue.salary_max) {
      fieldErrors["Create Job"].push("salary_max");
      status = false;
      showToast("error", `Please fill Max Salary`)

    }
    if (fieldValue.skills && fieldValue.skills.length === 0) {
      fieldErrors["Create Job"].push("speciality");
      status = false;
      showToast("error", `Please fill Skill`)

    }
    if (!fieldValue.currency) {
      fieldErrors["Create Job"].push("currency");
      status = false;
      showToast("error", `Please fill Currency`)

    }


    dispatch(setFieldErrors(fieldErrors));
    return status;
  }
  const handleOpen = async () => {
    try {
      if (!isValidateAiAssistButton()) {
        return;
      }

      // Check if user has enough credits
      // if (creditsError) {
      //   showToast('error', 'Failed to check available credits');
      //   return;
      // }

      if (isCreditsLoading) {
        showToast('info', 'Checking available credits...');
        return;
      }
      console.log("creditsData", creditsError);

      if (creditsData ? creditsData?.data?.is_available : !creditsError?.data?.is_available) {
        setOpenCreditModal(true);
        return;
      }

      // Only extract and populate form data if form is empty or modal is opening for first time
      if (!formData.jobTitle && !formData.department && formData.skills.length === 0) {
        const extractedData = extractFormData();
        setFormData(extractedData);
      }

      setOpen(true);
    } catch (error) {
      console.error('Error in handleOpen:', error);
      showToast('error', 'An error occurred while opening AI Assist');
    }
  };

  // Also update form data whenever textValue changes (real-time updates)
  // But only if form is empty to avoid overwriting user input
  useEffect(() => {
    if (open && textValue?.dynamic_job_data && !formData.jobTitle && !formData.department && formData.skills.length === 0) {
      const extractedData = extractFormData();
      setFormData(prev => ({
        ...prev,
        ...extractedData
      }));
    }
  }, [textValue?.dynamic_job_data, open, formData.jobTitle, formData.department, formData.skills.length, extractFormData]);

  const handleClose = () => {
    setOpen(false);
    setError('');
    // Only clear success state, keep form data until generation is successful
    if (success) {
      setSuccess(false);
      // Clear form data only after successful generation
      setFormData({
        jobTitle: '',
        exp_min: '',
        exp_max: '',
        salaryMin: '',
        salaryMax: '',
        department: '',
        skills: [],
        customPrompt: '',
        currency: '',
        educations: ''
      });
      setNewSkill('');
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  // const handleClearForm = () => {
  //   setFormData({
  //     jobTitle: '',
  //     exp_min: '',
  //     exp_max: '',
  //     salaryMin: '',
  //     salaryMax: '',
  //     department: '',
  //     skills: [],
  //     customPrompt: '',
  //     currency: '',
  //     educations: ''
  //   });
  //   setNewSkill('');
  //   setError('');
  //   setSuccess(false);
  // };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddSkill();
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError('');

    try {
      const payload = {
        job_title: formData.jobTitle,
        exp_min: formData.exp_min,
        exp_max: formData.exp_max,
        salary_min: formData.salaryMin,
        salary_max: formData.salaryMax,
        department: formData.department,
        skills: formData.skills,
        custom_prompt: formData.customPrompt,
        currency: formData.currency,
        educations: formData.educations
      };

      try {
        const result = await generateJobDescription(payload).unwrap();

        if (result && result.success && result.data) {
          showToast('success', 'Job description generated successfully!');
          // Create completely new state object
          const newJobData = JSON.parse(JSON.stringify(textValue || {}));

          // Ensure structure exists
          if (!newJobData.dynamic_job_data) {
            newJobData.dynamic_job_data = {};
          }
          if (!newJobData.dynamic_job_data[sectionName]) {
            newJobData.dynamic_job_data[sectionName] = {};
          }

          // Get existing description fields (safe fallback if undefined). Kept for possible future merges.
          // const existingDescription =
          //   newJobData?.dynamic_job_data?.[sectionName]?.description || {};

          // Merge API response with existing description (not needed currently)


          // console.log(updatedJobData)
          // Dispatch the new state
          // dispatch(jobAction(updatedJobData));
          dispatch(updateJobField({
            sectionName,
            fieldName: 'job_description',
            value: result.data.job_description || ''
          }));
          dispatch(updateJobField({
            sectionName,
            fieldName: 'requirements',
            value: result.data.requirements || ''
          }));
          dispatch(updateJobField({
            sectionName,
            fieldName: 'benefits',
            value: result.data.benefits || ''
          }));

          setSuccess(true);
          // Refresh credit history to sync header UI
          refetchCreditHistory();

          // Don't close modal immediately, let user see success message
          // User can close manually or it will close when they click close button
          // handleClose()
          setTimeout(() => handleClose(), 2000);

        } else {
          showToast('error', 'Unexpected response format from the server');
          console.error('Unexpected response format:', result);
        }
      } catch (error) {
        const errorMessage = error?.data?.message || error?.error || 'Failed to generate job description';
        showToast('error', errorMessage);
        console.error('Error generating job description:', error);
      }
    } catch (err) {
      setError(err?.data?.message || err?.message || 'Failed to generate job description. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const canGenerate = formData.jobTitle.trim() !== '';

  // Helper functions to avoid nested ternary expressions
  const getDialogMaxWidth = () => {
    if (isMobile) return "xs";
    if (isTablet) return "sm";
    return "md";
  };

  return (
    <>
      <CustomTooltip text="Generate with AI">
        <GenerateButton
          onClick={handleOpen}
          size={isMobile ? 'small' : 'medium'}
          label={isMobile ? 'AI Gen' : 'Generate JD'}
          credits={availableCredits}
          cost={1}
        />
      </CustomTooltip>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth={getDialogMaxWidth()}
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            height: isMobile ? '90vh' : '600px', // Fixed height for all devices
            maxHeight: isMobile ? '90vh' : '600px',
            minHeight: isMobile ? '90vh' : '600px',
            mt: isMobile ? 0 : 3,
            mx: isMobile ? 0 : 2,
            mb: isMobile ? 0 : 2,
            borderRadius: isMobile ? 0 : 1,
            display: 'flex',
            flexDirection: 'column'
          }
        }}
      >
        <DialogTitle sx={{
          padding: isMobile ? '16px' : '24px 24px 16px 24px',
          '& .MuiTypography-root': {
            fontSize: isMobile ? '1.1rem' : '1.25rem'
          }
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AutoAwesomeIcon sx={{
              color: success ? '#4caf50' : '#1976d2',
              fontSize: isMobile ? '1.2rem' : '1.5rem'
            }} />
            <Typography variant={isMobile ? "subtitle1" : "h6"}>
              {success ? '✅ AI Job Description Generator - Success!' : 'AI Job Description Generator'}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent
          sx={{
            flex: 1,
            overflowY: 'auto', // Enable vertical scroll for overflow
            padding: isMobile ? '16px' : '24px',
            paddingTop: isMobile ? '8px' : '16px'
          }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 2, fontSize: isMobile ? '0.875rem' : '1rem' }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2, fontSize: isMobile ? '0.875rem' : '1rem' }}>
              ✅ Job description generated successfully! Content has been added to your form.
            </Alert>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{
              fontSize: isMobile ? '0.875rem' : '1rem'
            }}>
              Fill in the key fields below to generate a comprehensive job description, requirements, and benefits.
              {Object.keys(textValue?.dynamic_job_data || {}).length > 0 && (
                <Typography variant="body2" color="primary" sx={{
                  mt: 1,
                  fontStyle: 'italic',
                  fontSize: isMobile ? '0.8rem' : '0.875rem'
                }}>
                  ✨ Fields are automatically populated from your form data
                </Typography>
              )}
            </Typography>
            {/* <Button
              size="small"
              variant="outlined"
              onClick={handleClearForm}
              sx={{
                fontSize: isMobile ? '0.75rem' : '0.875rem',
                padding: isMobile ? '4px 8px' : '6px 12px',
                minWidth: 'auto'
              }}
            >
              Clear Form
            </Button> */}
          </Box>

          <Grid container spacing={isMobile ? 1 : 2}>
            {/* Job Title */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Posting Title *"
                value={formData.jobTitle}
                onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                variant="outlined"
                placeholder="e.g., Senior Software Engineer"
                helperText={formData.jobTitle ? "✓ Auto-filled from form" : ""}
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />
            </Grid>

            {/* Department */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Department"
                value={formData.department}
                onChange={(e) => handleInputChange('department', e.target.value)}
                variant="outlined"
                placeholder="e.g., Engineering, Marketing"
                helperText={formData.department ? "✓ Auto-filled from form" : ""}
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />
            </Grid>

            {/* Work Experience */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Work Experience (Min Years)"
                type="number"
                value={formData.exp_min}
                onChange={(e) => handleInputChange('exp_min', e.target.value)}
                variant="outlined"
                placeholder="0"
                helperText={formData.exp_min ? "✓ Auto-filled from form" : ""}
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Work Experience (Max Years)"
                type="number"
                value={formData.exp_max}
                onChange={(e) => handleInputChange('exp_max', e.target.value)}
                variant="outlined"
                placeholder="10"
                helperText={formData.exp_max ? "✓ Auto-filled from form" : ""}
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />
            </Grid>

            {/* Salary */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Salary (Minimum)"
                type="number"
                value={formData.salaryMin}
                onChange={(e) => handleInputChange('salaryMin', e.target.value)}
                variant="outlined"
                placeholder="50000"
                helperText={formData.salaryMin ? "✓ Auto-filled from form" : ""}
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Salary (Maximum)"
                type="number"
                value={formData.salaryMax}
                onChange={(e) => handleInputChange('salaryMax', e.target.value)}
                variant="outlined"
                placeholder="80000"
                helperText={formData.salaryMax ? "✓ Auto-filled from form" : ""}
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Education"
                value={formData.educations}
                onChange={(e) => handleInputChange('educations', e.target.value)}
                variant="outlined"
                placeholder="Masters"
                helperText={formData.educations ? "✓ Auto-filled from form" : ""}
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Currency"
                value={formData.currency}
                onChange={(e) => handleInputChange('currency', e.target.value)}
                variant="outlined"
                placeholder="US Dollar"
                helperText={formData.currency ? "✓ Auto-filled from form" : ""}
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />
            </Grid>

            {/* Skills */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Add Required Skills"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={handleKeyPress}
                variant="outlined"
                placeholder="Type a skill and press Enter"
                helperText="Press Enter to add skills"
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />

              {formData.skills.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  <Typography variant="body2" color="text.secondary" sx={{
                    mb: 1,
                    fontSize: isMobile ? '0.8rem' : '0.875rem'
                  }}>
                    Required Skills {formData.skills.length > 0 && "(Auto-filled from form)"}:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: isMobile ? 0.5 : 1 }}>
                    {formData.skills.map((skill, index) => (
                      <Chip
                        key={index}
                        label={skill}
                        onDelete={() => handleRemoveSkill(skill)}
                        deleteIcon={<ClearIcon />}
                        variant="outlined"
                        size={isMobile ? "small" : "medium"}
                        color="primary"
                        sx={{
                          fontSize: isMobile ? '0.75rem' : '0.875rem',
                          height: isMobile ? '24px' : '32px'
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Grid>

            {/* Custom Prompt */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={isMobile ? 2 : 3}
                label="Additional Requirements (Optional)"
                value={formData.customPrompt}
                onChange={(e) => handleInputChange('customPrompt', e.target.value)}
                variant="outlined"
                placeholder="Add any specific requirements, company culture details, or special instructions..."
                size={isMobile ? "small" : "medium"}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  },
                  '& .MuiInputBase-input': {
                    fontSize: isMobile ? '0.875rem' : '1rem'
                  }
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{
          p: isMobile ? 2 : 3,
          pt: isMobile ? 1 : 1,
          flexDirection: isMobile ? 'column' : 'row',
          gap: isMobile ? 1 : 0
        }}>
          <Button
            onClick={handleClose}
            disabled={loading}
            fullWidth={isMobile}
            size={isMobile ? "small" : "medium"}
            sx={{
              fontSize: isMobile ? '0.875rem' : '1rem'
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            variant="contained"
            disabled={!canGenerate || loading || success}
            startIcon={loading ? <CircularProgress size={isMobile ? 14 : 16} color="inherit" /> : <AutoAwesomeIcon />}
            fullWidth={isMobile}
            size={isMobile ? "small" : "medium"}
            sx={{
              fontSize: isMobile ? '0.875rem' : '1rem'
            }}
          >
            {(() => {
              if (loading) return 'Generating...';
              if (success) return 'Generated Successfully!';
              return 'Generate Description';
            })()}
          </Button>
        </DialogActions>
      </Dialog>
      <InsufficientCreditsModal
        open={openCreditModal}
        onClose={() => setOpenCreditModal(false)}
        availableCredits={availableCredits}
        totalCredit={creditHistory?.total_credit}
        cost={creditsData?.data?.required_credit ? creditsData?.data?.required_credit : creditsError?.data?.required_credit}
      />
    </>
  );
};

export default AIAssistButton;

AIAssistButton.propTypes = {
  sectionName: PropTypes.string.isRequired,
};