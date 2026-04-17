import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, CircularProgress, Container, LinearProgress, useMediaQuery } from '@mui/material';
import Card from '@mui/material/Card';
import { ArrowBack, InfoOutlined } from '@mui/icons-material';
import Button from '@mui/material/Button';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Grid from '@mui/material/Grid';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/styles';
import FillDetails from './job-stepper-components/FillDetails';
import SelectJobBoards from './job-stepper-components/SelectJobBoards';
import Publish from './job-stepper-components/Publish';
import AvailableJobsModel from '../../../components/Mains/AvilableJobsModel';
import JobPreViewModel from '../../../components/Mains/JobPreViewModel';
import { showToast } from '../../../utils/toast';
import { jobAction, setFieldErrors, clearFieldErrors } from '../../../redux/job/JobReducer';
import { setJobList } from '../../../redux/job/JobListReducer';
import { useAddJobMutation, useUpdateJobMutation, useGetJobQuery, useGetJobeDetailsQuery, useGetTemplateJobsDetailsQuery } from '../../../redux/services/jobs/JobServices';
import Back from '../../../assets/images/back.svg';
import { usePublishDraftSaveJobMutation, useGetDraftSaveJobDetailsQuery } from '../../../redux/services/jobs/JobListService';
import { useGetModulesTypesDetailsQuery } from '../../../redux/services/settings/ModuleService';
import ConfirmationDialog from '../ConfirmationDialog';
import SelectAssessment from './job-stepper-components/SelectAssessment';
import CustomTooltip from '../../../components/CustomTooltip';

function getSteps(isEditMode) {
  if (isEditMode) {
    return ['Fill Details'];
  }
  return ['Fill Details', 'Select Assessment', 'Select Job Boards', 'Publish'];
}

function getStepContent(step, isEditMode, webformData, job, editJobType) {
  if (isEditMode) {
    return <FillDetails moduleData={webformData} />;
  }
  switch (step) {
    case 0:
      return <FillDetails moduleData={webformData} />;
    case 1:
      return <SelectAssessment jobData={job} editJobType={editJobType} />;
    case 2:
      return <SelectJobBoards />;
    case 3:
      return <Publish moduleData={webformData} />;
    default:
      return 'Unknown step';
  }
}

const CreateJob = () => {
  const { editJobId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { editJobType, templateJobId, CloneJobid, draftJobId } = location.state || {};
  const isEditMode = Boolean(editJobId);
  const job = useSelector((state) => state.job.job);
  const { data: allJobs, refetch } = useGetJobQuery();
  const { data: jobData, refetch: getRefetch } = useGetJobeDetailsQuery(editJobId, { skip: !editJobId });
  const { data: CloneJobData, refetch: getCloneJobRefetch } = useGetJobeDetailsQuery(CloneJobid, { skip: !CloneJobid });
  const { data: TemplateJobData, refetch: getTemplateJobRefetch } = useGetTemplateJobsDetailsQuery(templateJobId, { skip: !templateJobId });
  const { data: DraftJobData, refetch: getDraftJobRefetch } = useGetDraftSaveJobDetailsQuery(draftJobId, { skip: !draftJobId });
  const { data: webformData, refetch: webformDataRefetch, isLoading: isWebformLoading } = useGetModulesTypesDetailsQuery("job_opening");
  const [addJobData, addJobDataInfo] = useAddJobMutation();
  const [updateJobData, updateJobDataInfo] = useUpdateJobMutation();
  const [publishTemplateJob, publishTemplateJobInfo] = usePublishDraftSaveJobMutation();
  const [modelOpen, setModelOpen] = useState(false);
  const [jobModelPublish, setJobModelPublish] = useState(false);
  const [activeStep, setActiveStep] = React.useState(0);
  const selectAssessmentRef = useRef(null);
  const jobRef = useRef(job);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [completed, setCompleted] = React.useState({});
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [isWeightageBarVisible, setIsWeightageBarVisible] = useState(true);
  const [weightagePercent, setWeightagePercent] = useState(0);
  const [initialJobData, setInitialJobData] = useState(null);

  const steps = getSteps();
  const globalUser = JSON.parse(localStorage.getItem("globalUser"));
  const isTrial = globalUser?.account?.is_trial && allJobs?.length > 0;

  const totalSteps = () => steps.length;

  const completedSteps = () => Object.keys(completed).length;

  const isLastStep = () => activeStep === totalSteps() - 1;

  const allStepsCompleted = () => completedSteps() === totalSteps();

  // Set default job boards if not already set

  useEffect(() => {
    if (!isEditMode && !editJobId && !draftJobId && !job.selectedPlatforms) {
      dispatch(jobAction({ ...job, selectedPlatforms: ['edjobster', 'talent'] }));
    }
  }, [dispatch, isEditMode, editJobId, draftJobId, job]);
  // console.log(activeStep, 'activeStep');
  const handleNext = async () => {
    if (activeStep === 0) {
      const status = isValidateUpdateJob()
      if (status) {
        // Clear field errors when validation passes
        dispatch(clearFieldErrors());
        const newActiveStep =
          isLastStep() && !allStepsCompleted() ? steps.findIndex((step, i) => !(i in completed)) : activeStep + 1;
        setActiveStep(newActiveStep);
      }
    }
    else if (activeStep === 1) {
      // Gate Next via child component's beforeNext
      if (selectAssessmentRef.current && typeof selectAssessmentRef.current.beforeNext === 'function') {
        const ok = await selectAssessmentRef.current.beforeNext();
        if (!ok) return;
      }
      const newActiveStep =
        isLastStep() && !allStepsCompleted() ? steps.findIndex((step, i) => !(i in completed)) : activeStep + 1;
      setActiveStep(newActiveStep);
    }
    else {
      console.log(job?.selectedPlatforms?.length >= 1);
      if (job?.selectedPlatforms?.length >= 1) {
        const newActiveStep =
          isLastStep() && !allStepsCompleted() ? steps.findIndex((step, i) => !(i in completed)) : activeStep + 1;
        setActiveStep(newActiveStep);
      }
      else {
        showToast("error", "at least 1 job board is mandatory to move forward and publish the job.");

      }
    }
  }

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  // Function to check if there are unsaved changes
  const hasUnsavedChanges = useCallback(() => {
    if (!initialJobData) return false;

    const currentData = {
      dynamic_job_data: job.dynamic_job_data || {},
      assessment: job.assessment,
      webform: job.webform
    };

    const initialData = {
      dynamic_job_data: initialJobData.dynamic_job_data || {},
      assessment: initialJobData.assessment,
      webform: initialJobData.webform
    };

    return JSON.stringify(currentData) !== JSON.stringify(initialData);
  }, [initialJobData, job]);

  // State for refresh confirmation dialog
  const [refreshDialogOpen, setRefreshDialogOpen] = useState(false);

  // Block browser refresh/close (default dialog will show)
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges()) {
        e.preventDefault();
        e.returnValue = ''; // REQUIRED for Chrome
        // setRefreshDialogOpen(true);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  const handleRefreshConfirm = () => {
    setRefreshDialogOpen(false);
    // Allow refresh by removing the beforeunload handler temporarily
    window.location.reload();
  };

  const handleRefreshCancel = () => {
    setRefreshDialogOpen(false);
  };

  const handleCancel = () => {
    if (hasUnsavedChanges()) {
      setCancelDialogOpen(true);
    } else {
      navigate(-1);
    }
  };

  const handleCancelConfirm = () => {
    setCancelDialogOpen(false);
    resetJobState();
    // Navigate back or reset the form
    navigate(-1);
  };

  const handleCancelClose = () => {
    setCancelDialogOpen(false);
  };

  const handleStep = (step) => () => {
    setActiveStep(step);
  };

  const resetJobState = () => {
    const textValue2 = {
      dynamic_job_data: {}
    };
    dispatch(jobAction(textValue2));
  };
  useEffect(() => {
    // Cleanup function to reset job state if no IDs are present
    if (!templateJobId && !CloneJobid && !editJobId) {
      resetJobState();
    }
  }, [templateJobId, CloneJobid, editJobId, dispatch]);

  const handleComplete = async () => {
    const newCompleted = completed;
    newCompleted[activeStep] = true;
    setCompleted(newCompleted);
    // handleNext();
    if (isValidateUpdateJob()) {
      if (editJobId) {
        const { id, ...jobWithoutId } = job;
        const updatedJob = { ...jobWithoutId, job_boards: job.selectedPlatforms || [] };
        await updateJobData({ id, updatedJob });
      }
      else {
        const { id, ...jobWithoutId } = job;
        const updatedJob = { ...jobWithoutId, published: true, job_boards: job.selectedPlatforms, draftJobId: DraftJobData?.data?.id || [] };
        await addJobData(updatedJob);
      }
    }
  };

  const handlePublishTemplateJob = async () => {
    try {
      // If we are on Select Assessment step, ensure assessment + webform are saved/selected first
      if (activeStep === 1 && selectAssessmentRef.current && typeof selectAssessmentRef.current.beforeNext === 'function') {
        const ok = await selectAssessmentRef.current.beforeNext();
        if (!ok) return; // user must complete/save assessment + webform
      }

      // Use the latest job snapshot after potential redux updates from SelectAssessment
      const currentJob = jobRef.current || job;

      // Only send id when saving an existing draft; creating from template/clone should omit id
      const payload = {
        ...(editJobType === 'draftJob' && draftJobId ? { id: draftJobId } : {}),
        assesment: currentJob?.assessment || currentJob?.assesment || undefined,
        webform: currentJob?.webform || undefined,
        dynamic_job_data: currentJob?.dynamic_job_data || {},
        published: false,
      };

      await publishTemplateJob(payload)
      // Optionally, refetch data or navigate to another page
    } catch (error) {
      console.log("error", error);
      showToast("error", "Failed to publish job!");
    }
  };


  useEffect(() => {
    // keep a live reference of job for async handlers
    jobRef.current = job;
  }, [job]);

  useEffect(() => {
    if (templateJobId && editJobType === 'templateJob') {
      getTemplateJobRefetch();
    } else if (CloneJobid && editJobType === 'cloneJob') {
      getCloneJobRefetch();
    } else if (draftJobId && editJobType === 'draftJob') {
      getDraftJobRefetch();
    }
    else if (editJobId) {
      getRefetch();
    }
  }, [editJobId, editJobType, CloneJobid, getRefetch, getTemplateJobRefetch, getCloneJobRefetch, getDraftJobRefetch]);

  useEffect(() => {
    let dataToUse;
    if (editJobType === 'templateJob') {
      dataToUse = TemplateJobData;
    } else if (editJobType === 'cloneJob') {
      dataToUse = CloneJobData;
    } else if (editJobType === 'draftJob') {
      dataToUse = DraftJobData?.data;
    } else {
      dataToUse = jobData;
    }

    if (dataToUse && (editJobId || templateJobId || CloneJobid || draftJobId)) {
      const jobPayload = {
        id: editJobId || templateJobId || CloneJobid || draftJobId,
        dynamic_job_data: dataToUse?.dynamic_job_data || {},
        assessment: dataToUse?.assesment || null,
        webform: dataToUse?.webform || null,
      };

      // Set initial job data for change tracking (deep copy)
      const initialData = {
        ...jobPayload,
        dynamic_job_data: JSON.parse(JSON.stringify(jobPayload.dynamic_job_data || {}))
      };

      setInitialJobData(initialData);
      dispatch(jobAction(jobPayload));
    } else if (!editJobId && !templateJobId && !CloneJobid && !draftJobId) {
      // For new job, set initial empty state
      const emptyState = {
        dynamic_job_data: {},
        assessment: null,
        webform: null
      };
      setInitialJobData(emptyState);
      dispatch(jobAction(emptyState));
    }
  }, [jobData, TemplateJobData, DraftJobData, CloneJobData, editJobId, draftJobId, editJobType, CloneJobid, templateJobId, dispatch]);

  useEffect(() => {
    if (addJobDataInfo.isSuccess) {
      showToast('success', 'Job created succesfully');
      const textValue1 = {
        dynamic_job_data: {},
      };
      dispatch(jobAction(textValue1));
      addJobDataInfo.reset();
      refetch();
      dispatch(setJobList(allJobs));
      navigate('/dashboard/jobs');
    }
    if (updateJobDataInfo.isSuccess) {
      showToast('success', 'update Job succesfully');
      const textValue1 = {
        dynamic_job_data: {},
      };
      dispatch(jobAction(textValue1));
      updateJobDataInfo.reset();
      refetch();
      dispatch(setJobList(allJobs));
      navigate(-1);
    }
    if (publishTemplateJobInfo.isSuccess) {
      const message = editJobType === 'draftJob' && draftJobId
        ? 'Draft job updated successfully.'
        : 'Draft job created successfully.';
      showToast('success', message);
      const textValue1 = {
        dynamic_job_data: {},
      };
      dispatch(jobAction(textValue1));
      publishTemplateJobInfo.reset();
      refetch();
      dispatch(setJobList(allJobs));
      navigate('/dashboard/jobs');
    }
    if (addJobDataInfo.isError) {
      showToast('error', addJobDataInfo.error.data.msg);
      addJobDataInfo.reset();
      refetch();
    }
    if (updateJobDataInfo.isError) {
      showToast('error', updateJobDataInfo.error.data.detail);
      updateJobDataInfo.reset();
      refetch();
    }
    if (publishTemplateJobInfo.isError) {
      showToast('error', publishTemplateJobInfo.error.data.detail);
      publishTemplateJobInfo.reset();
      refetch();
    }
  }, [addJobDataInfo.isSuccess, addJobDataInfo.isError, updateJobDataInfo.isSuccess, updateJobDataInfo.isError, publishTemplateJobInfo.isSuccess, publishTemplateJobInfo.isError, dispatch, addJobDataInfo, updateJobDataInfo, publishTemplateJobInfo, refetch, allJobs, navigate]);

  const handleReset = () => {
    setActiveStep(0);
    setCompleted({});
  };

  const required = React.useMemo(() => {
    const requiredFields = {};
    if (webformData?.data) {
      webformData.data.forEach((section) => {
        section.form.forEach((form) => {
          if (form) {
            form.fields.forEach((field) => {
              if (field?.required) {
                if (!requiredFields[form.name]) {
                  requiredFields[form.name] = [];
                }
                requiredFields[form.name].push(field.name);
              }
            });
          }
        });
      });
    }
    return requiredFields;
  }, [webformData?.data]);
  const stripHtmlTags = (html) => html
    ?.replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .trim();
  console.log("required", required);
  const isValidateUpdateJob = React.useCallback(() => {
    let status = true;
    const fieldErrors = {};

    Object.keys(required).forEach(section => {
      required[section].forEach(fieldName => {
        const transformedFieldName = fieldName.toLowerCase().replace(/\s+/g, '_');

        if (job.dynamic_job_data?.[section]) {
          let fieldValue = job.dynamic_job_data[section][transformedFieldName];

          if (fieldName === "description") {
            // Check if description object exists
            if (!fieldValue || typeof fieldValue !== 'object') {
              status = false;
              if (!fieldErrors[section]) {
                fieldErrors[section] = [];
              }
              fieldErrors[section].push("job_description");
              fieldErrors[section].push("requirements");
              fieldErrors[section].push("benefits");
            } else {
              fieldValue = Object.entries(fieldValue).reduce((acc, [key, value]) => {
                acc[key] = typeof value === 'string' ? stripHtmlTags(value) : value;
                return acc;
              }, {});

              // Initialize errors array for this section if not already
              if (!fieldErrors[section]) {
                fieldErrors[section] = [];
              }

              // Check for required description fields
              if (!fieldValue.benefits) {
                status = false;
                fieldErrors[section].push("benefits");
              }
              if (!fieldValue.job_description) {
                status = false;
                fieldErrors[section].push("job_description");
              }
              if (!fieldValue.requirements) {
                status = false;
                fieldErrors[section].push("requirements");
              }
            }
          }

          if (fieldName === "salary_min" || fieldName === "salary_max") {
            const rawSalaryMin = job?.dynamic_job_data[section].salary_min;
            const rawSalaryMax = job?.dynamic_job_data[section].salary_max;
            const salaryMin = Number(rawSalaryMin);
            const salaryMax = Number(rawSalaryMax);

            if (!Number.isNaN(salaryMin) && !Number.isNaN(salaryMax) && salaryMin > salaryMax) {
              status = false;
              if (!fieldErrors[section]) {
                fieldErrors[section] = [];
              }
              // fieldErrors[section].push("salary_min");
              fieldErrors[section].push("salary_max");
              showToast('error', `Minimum salary cannot be greater than maximum salary`);
            }
          }
          if (fieldName === "vacancies") {
            const vacancies = job?.dynamic_job_data[section]?.vacancies;
            if (Number(vacancies) === 0) {
              if (!fieldErrors[section]) {
                fieldErrors[section] = [];
              }
              fieldErrors[section].push("vacancies");
              showToast('error', 'Minimum 1 vacancy is required');
              status = false;
            }
          }

          if (fieldName === "exp_min" || fieldName === "exp_max") {
            const rawExpMin = job?.dynamic_job_data[section]?.exp_min;
            const rawExpMax = job?.dynamic_job_data[section]?.exp_max;
            const expMin = rawExpMin === '' ? NaN : Number(rawExpMin);
            const expMax = rawExpMax === '' ? NaN : Number(rawExpMax);

            // Clear previous errors for these fields
            if (fieldErrors[section]) {
              fieldErrors[section] = fieldErrors[section].filter(
                field => field !== 'exp_min' && field !== 'exp_max'
              );
            }

            // Check for empty/required fields
            if (rawExpMin === undefined || rawExpMin === '' || Number.isNaN(expMin)) {
              status = false;
              if (!fieldErrors[section]) {
                fieldErrors[section] = [];
              }
              fieldErrors[section].push("exp_min");
              if (fieldName === "exp_min") {
                showToast('error', 'Please enter minimum work experience');
              }
            }

            if (rawExpMax === undefined || rawExpMax === '' || Number.isNaN(expMax)) {
              status = false;
              if (!fieldErrors[section]) {
                fieldErrors[section] = [];
              }
              fieldErrors[section].push("exp_max");
              if (fieldName === "exp_max") {
                showToast('error', 'Please enter maximum work experience');
              }
              // Skip further validation if either field is invalid
              return status;
            }

            // Only proceed with range validation if both fields are valid numbers
            if (!Number.isNaN(expMin) && !Number.isNaN(expMax)) {
              if (expMin > expMax) {
                status = false;
                if (!fieldErrors[section]) {
                  fieldErrors[section] = [];
                }
                fieldErrors[section].push("exp_min");
                fieldErrors[section].push("exp_max");
                showToast('error', 'Minimum Work Experience cannot be greater than maximum Work Experience');
              }

              if (expMax > 35) {
                status = false;
                if (!fieldErrors[section]) {
                  fieldErrors[section] = [];
                }
                if (!fieldErrors[section].includes("exp_max")) {
                  fieldErrors[section].push("exp_max");
                  showToast('error', 'Maximum Work Experience cannot be greater than 35 years');
                }
              }
            }
          }

          else if (["department", "members", "owner", "pipeline", "speciality", "country", "state", "city"].includes(fieldName)) {
            // Initialize errors array for this section if not already
            if (!fieldErrors[section]) {
              fieldErrors[section] = [];
            }

            // For array fields (speciality and members)
            if (fieldName === "speciality" || fieldName === "members") {
              if (!fieldValue || fieldValue.length === 0) {
                status = false;
                fieldErrors[section].push(transformedFieldName);
                showToast('error', `Please fill ${fieldName.replace('_', ' ')}`);
              }
            }
            // For other special fields that have id property
            else if (!fieldValue?.id) {
              status = false;
              fieldErrors[section].push(transformedFieldName);
              showToast('error', `Please fill ${fieldName.replace('_', ' ')}`);
            }
          }

          else if (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
            status = false;
            // Track field errors
            if (!fieldErrors[section]) {
              fieldErrors[section] = [];
            }

            // Special handling for description field - add all sub-fields
            if (fieldName === "description") {
              fieldErrors[section].push("job_description");
              fieldErrors[section].push("requirements");
              fieldErrors[section].push("benefits");
            } else {
              fieldErrors[section].push(transformedFieldName);
            }
            showToast('error', `Please fill ${fieldName.replace('_', ' ')}`);
          }
        } else {
          status = false;
          // Track field errors
          if (!fieldErrors[section]) {
            fieldErrors[section] = [];
          }

          // Special handling for description field - add all sub-fields
          if (fieldName === "description") {
            fieldErrors[section].push("job_description");
            fieldErrors[section].push("requirements");
            fieldErrors[section].push("benefits");
          } else {
            fieldErrors[section].push(transformedFieldName);
          }
          showToast('error', `Please fill ${fieldName.replace('_', ' ')}`);
        }
      });
    });

    // Dispatch field errors to Redux store
    dispatch(setFieldErrors(fieldErrors));

    return status;
  }, [required, job.dynamic_job_data, dispatch]);

  const handleClose = () => {
    setModelOpen(false);
  };
  const handleJobClose = () => {
    setJobModelPublish(false)
  }

  const getButtonAction = () => {
    if (isEditMode) {
      return {
        onClick: handleComplete,
        text: 'Update'
      };
    }

    if (activeStep === steps.length - 1) {
      return {
        onClick: handleComplete,
        text: 'Publish'
      };
    }

    return {
      onClick: handleNext,
      text: 'Next'
    };
  };

  let jobTitle;

  if (editJobId) {
    jobTitle = 'Update';
  } else if (templateJobId) {
    jobTitle = 'Template';
  }
  else if (CloneJobid) {
    jobTitle = 'Clone';
  }
  else if (draftJobId) {
    jobTitle = 'Draft';
  } else {
    jobTitle = 'Create';
  }

  if (isWebformLoading) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (isTrial && !isEditMode) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <Typography variant="h6" sx={{ textAlign: "center" }}>
          You have reached the limit of free jobs. Please upgrade to a paid plan to create more jobs.
        </Typography>
      </Container>
    );
  }
  return (
    <>
      {activeStep === 1 && (
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 100,
            background: '#fff', // or your theme background
            display: isWeightageBarVisible ? 'none' : 'flex',
            justifyContent: "center",
            alignItems: 'center',
            borderBottom: '1px solid #eee', // optional: for visual separation
            pt: "76px",
            bgcolor: "#F2F2F2"
          }}
        >
          <Box display="flex" width="77%" alignItems="center" pl="20px" pb="15px" pr={{ md: "1%", lg: "23%", xl: "26%" }}>
            {(() => {
              const displayPercent = Number(weightagePercent) || 0;
              const percent = Math.min(100, Math.max(0, displayPercent));
              let progressColor = '#ffa726';
              if (displayPercent > 100) {
                progressColor = '#f44336';
              } else if (percent === 100) {
                progressColor = '#4caf50';
              }
              return (
                <>
                  <Typography sx={{ fontWeight: 600, fontSize: 13, mr: 0.5, whiteSpace: 'nowrap' }}>
                    Total Match Score Weightage
                  </Typography>
                  <CustomTooltip text="Total of all selected questions weightage should be 100% for best Match Score results." arrow>
                    <InfoOutlined sx={{ fontSize: 18, color: '#1976d2', cursor: 'pointer' }} />
                  </CustomTooltip>
                  <LinearProgress
                    variant="determinate"
                    value={percent}
                    sx={{
                      flex: 1,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: '#E0E0E0',
                      ml: 1,
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: progressColor,
                      },
                    }}
                  />
                  <Typography sx={{ ml: 1, fontWeight: 500, fontSize: 15, minWidth: 38 }}>{displayPercent}%</Typography>
                </>
              );
            })()}
          </Box>
        </Box>
      )}
      <Grid container spacing={2} padding={isMobile ? "" : "20px"} paddingLeft="10%" width="80%">
        <Grid item xs={12} sm={6} display="flex" >
          {/* <Grid item> */}
          {/* <Link to="/dashboard/jobs"
              onClick={resetJobState}
            >
              <img src={Back} alt="Go Back" />
            </Link> */}
          {/* <Button
              // variant="outlined"
              startIcon={<img src={Back} alt="Go Back" style={{ width: "22px", margin: "0px" }} />}
              onClick={handleCancel}
            >
            </Button> */}
          {/* <IconButton edge="start" color="inherit" aria-label="close" component={RouterLink} to="/dashboard/jobs">
              <CloseIcon />
            </IconButton> */}
          {/* </Grid> */}
          {/* <Grid item sx={{ ml: 2 }}>
            <Typography
              variant="h4"
              color="textPrimary"
              sx={{
                width: '300px',
                backgroundColor: 'transparent !important'
              }}
            >
              {jobTitle} job
            </Typography>
          </Grid> */}
          <div
            className="backbutton tt-back"
            onClick={handleCancel}
            style={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer"
            }}
            role="button"
            tabIndex={0}
            aria-label="Go back"
            onKeyDown={e => {
              if (e.key === "Enter" || e.key === " ") handleCancel();
            }}
          >
            <ArrowBack
              sx={{
                width: "22px",
                margin: "0px"
              }}
            />
            <Typography
              variant="h5"
              color="textPrimary"
              sx={{
                backgroundColor: 'transparent !important',
                // fontSize: "1.5rem",
              }}
            >
              {jobTitle} job
            </Typography>
          </div>
        </Grid>
        <Grid item xs={6} display="flex" justifyContent="right">
          {/* <Grid style={{ marginRight: 5 }}>
            <Button variant="contained" onClick={handleComplete} component={RouterLink} to="#">
              Save
            </Button>
          </Grid> */}
          {/* <Grid style={{ marginRight: 5 }}>
            <Button variant="contained" component={RouterLink} to="#" onClick={onJobPreviewModel}>
              Preview
            </Button>
          </Grid> */}
          {/* <Grid style={{ marginRight: 5 }}>
            <Button variant="contained" onClick={handleComplete}>
              Publish
            </Button>
          </Grid> */}
        </Grid>
      </Grid>
      {/* <Card style={{ padding: 20 }}>
        <div>
          <Stepper activeStep={activeStep}>
            {steps.map((label, index) => (
              <Step key={label}>
                <StepButton onClick={handleStep(index)} completed={completed[index]}>
                  {label}
                </StepButton>
              </Step>
            ))}
          </Stepper>

          <div>
            {allStepsCompleted() ? (
              <div>
                <Typography>All steps completed - you&apos;re finished</Typography>
                <Button onClick={handleReset}>Reset</Button>
              </div>
            ) : (
              <div>
                <Typography style={{ display: 'flex', justifyContent: 'center' }}>
                  {getStepContent(activeStep)}
                </Typography>

                <div style={{ display: 'flex', justifyContent: 'end' }}>
                  <Button disabled={activeStep === 0} onClick={handleBack} style={{ marginRight: '5px' }}>
                    Back
                  </Button>
                  {activeStep === steps.length - 1 ? (
                    <Button variant="contained" color="primary" onClick={handleComplete} style={{ marginRight: '5px' }}>
                      Publish
                    </Button>
                  ) : (
                    <Button variant="contained" color="primary" onClick={handleNext} style={{ marginRight: '5px' }}>
                      Next
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Card> */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Card style={{ padding: 20, width: "80%" }}>
          <div>
            <Stepper activeStep={activeStep} orientation={isMobile ? 'vertical' : 'horizontal'}>
              {getSteps(isEditMode).map((label, index) => (
                <Step key={label}>
                  <StepButton onClick={handleStep(index)} completed={completed[index]}>
                    {label}
                  </StepButton>
                </Step>
              ))}
            </Stepper>

            <div>
              {allStepsCompleted() ? (
                <div>
                  <Typography>All steps completed - you&apos;re finished</Typography>
                  <Button onClick={handleReset}>Reset</Button>
                </div>
              ) : (
                <div>
                  <Typography style={{ display: 'flex', justifyContent: 'center', marginTop: '25px' }}>
                    {activeStep === 1 ? (
                      <SelectAssessment
                        ref={selectAssessmentRef}
                        jobData={job}
                        editJobType={editJobType}
                        onWeightageVisibilityChange={(visible) => setIsWeightageBarVisible(visible)}
                        onWeightagePercentChange={(p) => setWeightagePercent(p)}
                      />
                    ) : (
                      getStepContent(activeStep, isEditMode, webformData, job, editJobType)
                    )}
                  </Typography>
                  <div style={{ display: 'flex', justifyContent: 'end', marginRight: '20px', marginTop: "10px" }}>

                    {!isEditMode && (
                      // <Button
                      //   onClick={activeStep === 0 ? handleCancel : handleBack}
                      //   style={{ marginRight: '5px' }}
                      // >
                      //   {activeStep === 0 ? 'Cancel' : 'Back'}
                      // </Button>
                      <Button
                        onClick={activeStep === 0 ? handleCancel : handleBack}
                        size={isMobile ? "small" : "medium"}
                        sx={{
                          fontSize: isMobile ? '0.75rem' : '0.875rem',
                          padding: isMobile ? '6px 12px' : '8px 16px',
                          marginRight: '5px',
                          border: '1px solid rgba(145, 158, 171, 0.24)',
                          minWidth: isMobile ? 96 : 100,

                        }}
                      >
                        {activeStep === 0 ? 'Cancel' : 'Back'}
                      </Button>
                    )}
                    {!isEditMode && (
                      <Button
                        variant="contained"
                        onClick={handlePublishTemplateJob}
                        size={isMobile ? "small" : "medium"}
                        sx={{
                          fontSize: isMobile ? '0.75rem' : '0.875rem',
                          padding: isMobile ? '6px 12px' : '8px 16px',
                          marginRight: '5px',

                        }}
                      >
                        Save As Draft
                      </Button>

                    )}
                    <Button
                      variant="contained"
                      onClick={getButtonAction().onClick}
                      size={isMobile ? "small" : "medium"}
                      sx={{
                        fontSize: isMobile ? '0.75rem' : '0.875rem',
                        padding: isMobile ? '6px 12px' : '8px 16px',
                        marginRight: '5px',
                        minWidth: isMobile ? 96 : 100,
                      }}
                    >
                      {getButtonAction().text}
                    </Button>
                    {/* <Button
                    variant="contained"
                    color="primary"
                    onClick={getButtonAction().onClick}
                    style={{ marginRight: '5px' }}
                  >
                    {getButtonAction().text}
                  </Button> */}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
      <AvailableJobsModel open={jobModelPublish} handleClose={handleJobClose} />
      <JobPreViewModel open={modelOpen} handleClose={handleClose} />
      <ConfirmationDialog
        open={cancelDialogOpen}
        onClose={handleCancelClose}
        title="Cancel Job Creation"
        message="Do you want to cancel? All data will be lost."
        onConfirm={handleCancelConfirm}
      />
      <ConfirmationDialog
        open={refreshDialogOpen}
        onClose={handleRefreshCancel}
        title="Refresh Page"
        message="You have unsaved changes. Are you sure you want to refresh? All data will be lost."
        onConfirm={handleRefreshConfirm}
      />
    </>
  );
};

export default CreateJob;