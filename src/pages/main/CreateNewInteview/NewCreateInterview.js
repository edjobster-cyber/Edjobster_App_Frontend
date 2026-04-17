import React, { useEffect, useState, useRef } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Stack,
  Button,
  TextField,
  FormLabel,
  Typography,
  Card,
  Grid,
  Autocomplete,
  useMediaQuery,
  Box,
  CircularProgress,
  FormHelperText
} from '@mui/material';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import ReactQuill from 'react-quill';
import { Select as AntSelect } from 'antd';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import dayjs from 'dayjs';
// eslint-disable-next-line import/no-unresolved
import { showToast } from 'src/utils/toast';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { useTheme } from '@mui/material/styles';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { ArrowBack } from '@mui/icons-material';
import { skipToken } from '@reduxjs/toolkit/dist/query';
import moment from 'moment-timezone';
// eslint-disable-next-line import/no-unresolved
import PhoneInput from 'react-phone-input-2';
import { useGetInterviewerDetailsQuery } from '../../../redux/services/settings/interviewContact';
import FileUploadComponent from '../../../components/FileUploadComponent';
import { useGetJobListQuery } from "../../../redux/services/jobs/JobListService";
import { useGetEmailTamplateQuery, useGetEmailTemplateByIdQuery } from '../../../redux/services/settings/EmailTamplateService';
import { useGetUsersApiQuery } from '../../../redux/services/settings/UserService';
import { useGetLocationQuery } from "../../../redux/services/settings/LocationService";
import { useGetCandidateListQuery } from '../../../redux/services/candidate/CandidateServices';
import { useAddInterviewMutation, useGetInterviewDetailsQuery, useUpdateInterviewMutation } from "../../../redux/services/interview/InterviewServices"
import Back from "../../../assets/images/back.svg"
import { useGetModulesTypesDetailsQuery } from '../../../redux/services/settings/ModuleService';
import ConfirmationDialog from '../ConfirmationDialog';
import StyledTimePicker from './StyledTimePicker';
import AddNewContact from '../../settings/contacts/components/AddNewContact';
import { useCreateContactMutation } from '../../../redux/services/settings/contactService';


function NewCreateInterview(props) {
  const firstFieldRef = useRef(null);

  const location = useLocation();

  const { jobsId, job, candidate } = location.state || {};

  const { id } = useParams();
  const isEdit = Boolean(id);
  const today = new Date();
  const navigate = useNavigate();
  const [addInterview, addInterviewInfo] = useAddInterviewMutation();
  const [updateInterview, updateInterviewInfo] = useUpdateInterviewMutation();
  const [FieldErrors, setFieldErrors] = useState({})
  const { data: interviewData, refetch: interviewDataRefetch, isLoading: isInterviewDataLoading } = useGetInterviewDetailsQuery(id, { skip: !isEdit });
  // console.log(interviewData);
  const { data: webformData, refetch: webformDataRefetch, isLoading: isWebformLoading } = useGetModulesTypesDetailsQuery("interview");

  const label = { inputProps: { 'aria-label': 'Mode' } };
  const [value, setValue] = useState(dayjs(Date.now()));
  const handleChange = (e) => {
    if (e) {
      setValue(dayjs(e));
    } else {
      setValue(dayjs());
    }
    // Check for changes when date changes
    setTimeout(() => {
      setHasFormChanges(checkFormChanges(formData, initialFormData));
    }, 0);
  };
  const [startTime, setStartTime] = useState(dayjs(Date.now()));
  const [endTime, setEndTime] = useState(dayjs(Date.now()));
  const [emailTemplateId, setEmailTemplateId] = useState(skipToken);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelAction, setCancelAction] = useState('cancel'); // 'cancel' or 'refresh'
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('add');
  const [particularData, setParticularData] = useState(null);
  const [stageApidata, setStageApiData] = useState(null);
  const [AddContact, AddContactInfo] = useCreateContactMutation();
  const [hasFormChanges, setHasFormChanges] = useState(false);
  const [initialFormData, setInitialFormData] = useState(null);
  const [jobCandidates, setJobCandidates] = useState([]);
  const [interviewerHelperText, setInterviewerHelperText] = useState('');
  const [candidateHelperText, setCandidateHelperText] = useState('');
  const { data: emailTemplateDetails, refetch: emailTemplateDetailsRefetch } = useGetEmailTemplateByIdQuery(emailTemplateId);
  const handleChangeStartTime = (e) => {
    if (e) {
      setStartTime(dayjs(e));
    } else {
      setStartTime(dayjs());
    }
    // Check for changes when start time changes
    setTimeout(() => {
      setHasFormChanges(checkFormChanges(formData, initialFormData));
    }, 0);
  };

  // Focus the first field when component mounts
  useEffect(() => {
    if (firstFieldRef.current) {
      firstFieldRef.current.focus();
    }
  }, []);

  const handleChangeEndTime = (e) => {
    if (e) {
      setEndTime(dayjs(e));
    } else {
      setEndTime(dayjs());
    }
    // Check for changes when end time changes
    setTimeout(() => {
      setHasFormChanges(checkFormChanges(formData, initialFormData));
    }, 0);
  };

  const modules = {
    toolbar: [
      [{ 'font': [] }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'align': [] }],
      [{ 'color': [] }, { 'background': [] }],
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

  const state = {
    comments: ''
  }

  const { data: jobData, refetch: jobDataRefetch } = useGetJobListQuery()
  const { data: emailTemplateData, refetch: emailTemplateDataRefetch } = useGetEmailTamplateQuery()
  const { data: candidateData, refetch: candidateDataRefetch } = useGetCandidateListQuery()
  const { data: locationData, refetch: locationDataRefetch } = useGetLocationQuery()
  const { data: interviewerData, refetch: interviewerDataRefetch } = useGetInterviewerDetailsQuery()
  const theme = useTheme();
  const isMobile = useMediaQuery('(max-width:600px)');
  const [formData, setFormData] = useState({
    candidate: [],
    candidate_id: "",
    job_id: "",
    job: "",
    date: `${value.get("year")}-${String(value.get("month") + 1).padStart(2, 0)}-${String(value.get("date")).padStart(2, 0)}`,
    time_start: `${startTime.get("hour")}:${startTime.get("minutes")}:00`,
    time_end: `${endTime.get("hour")}:${endTime.get("minutes")}:00`,
    location_id: "",
    type: "",
    interviewers: [],
    email_temp_id: "",
    email_sub: "",
    email_msg: "",
    title: "",
    dynamic_interview_data: {
      'Reminder Settings': {
        select_reminders: []
      }
    },
  })
  useEffect(() => {
    if (isEdit) {
      interviewDataRefetch();
    }
    interviewerDataRefetch();
    jobDataRefetch();
    emailTemplateDataRefetch();
    candidateDataRefetch();
    locationDataRefetch();
    webformDataRefetch();
  }, [isEdit]);

  // Set initial form data for new forms (not edit mode)
  useEffect(() => {
    if (!isEdit && !initialFormData) {
      setInitialFormData(JSON.parse(JSON.stringify(formData)));
    }
  }, [isEdit, initialFormData, formData]);

  useEffect(() => {
    if (isEdit && interviewData) {
      const interview = interviewData.interview;

      // Normalize job id from multiple possible shapes (avoid nested ternary)
      let normalizedJobId = '';
      if (interview?.job && typeof interview.job === 'object') {
        normalizedJobId = interview.job.id;
      } else if (typeof interview?.job === 'number') {
        normalizedJobId = interview.job;
      } else if (interview?.dynamic_interview_data?.basic_info?.job?.id) {
        normalizedJobId = interview.dynamic_interview_data.basic_info.job.id;
      }

      // Normalize candidate ids from multiple possible shapes (array of ids/objects or single)
      let normalizedCandidateIds = [];
      if (Array.isArray(interview?.candidate)) {
        normalizedCandidateIds = interview.candidate.map(c => (typeof c === 'object' ? c.id : c)).filter(Boolean);
      } else if (interview?.candidate && typeof interview.candidate === 'object' && interview.candidate.id) {
        normalizedCandidateIds = [interview.candidate.id];
      } else if (typeof interview?.candidate === 'number') {
        normalizedCandidateIds = [interview.candidate];
      } else if (Array.isArray(interview?.dynamic_interview_data?.basic_info?.candidate)) {
        normalizedCandidateIds = interview.dynamic_interview_data.basic_info.candidate.map(c => c.id).filter(Boolean);
      }

      // Normalize interviewer ids (can be array of numbers or objects)
      let normalizedInterviewerIds = [];
      if (Array.isArray(interview?.interviewers)) {
        normalizedInterviewerIds = interview.interviewers.map(iv => (typeof iv === 'object' ? iv.id : iv)).filter(Boolean);
      } else if (Array.isArray(interview?.dynamic_interview_data?.interviewers?.interviewers)) {
        normalizedInterviewerIds = interview.dynamic_interview_data.interviewers.interviewers.map(iv => iv.id).filter(Boolean);
      }

      const editFormData = {
        candidate: normalizedCandidateIds,
        candidate_id: normalizedCandidateIds.length === 1 ? normalizedCandidateIds[0] : '',
        job_id: normalizedJobId || '',
        job: normalizedJobId || '',
        date: interview?.date,
        time_start: interview?.time_start,
        time_end: interview?.time_end,
        location_id: interview?.interview_location,
        type: interview?.type,
        interviewers: normalizedInterviewerIds,
        email_temp_id: interview?.email_temp,
        email_sub: interview?.email_sub,
        email_msg: interview?.email_msg,
        title: interview?.title,
        dynamic_interview_data: interview?.dynamic_interview_data || {},
      };

      // Set the dynamic form data with interview values
      if (webformData?.data) {
        webformData.data.forEach((form) => {
          form.form.forEach((section) => {
            section.fields.forEach((field) => {
              const fieldKey = field.name.toLowerCase().replace(/\s+/g, '_');

              // Map interview data to appropriate field keys
              let fieldValue = null;
              if (fieldKey === 'date' && interview?.schedule?.date) {
                fieldValue = interview.schedule.date;
              } else if (fieldKey === 'time_start' && interview?.time_start) {
                fieldValue = interview.time_start;
              } else if (fieldKey === 'time_end' && interview?.time_end) {
                fieldValue = interview.time_end;
              } else if (fieldKey === 'candidate') {
                // Prefer dynamic data if present, else fallback to normalized ids
                const dyn = interview?.dynamic_interview_data?.[section.name]?.[fieldKey] || interview?.dynamic_interview_data?.basic_info?.candidate;
                if (Array.isArray(dyn)) {
                  fieldValue = dyn.map(c => ({ id: c.id, name: c.name }));
                } else if (normalizedCandidateIds.length) {
                  // Map to array of objects; UI handles both pick list and multi select later
                  fieldValue = normalizedCandidateIds.map(id => ({ id, name: '' }));
                }
              } else if (fieldKey === 'job') {
                const dynJob = interview?.dynamic_interview_data?.[section.name]?.[fieldKey] || interview?.dynamic_interview_data?.basic_info?.job;
                const jobId = (dynJob && dynJob.id) ? dynJob.id : normalizedJobId;
                if (jobId) fieldValue = { id: jobId, name: dynJob?.name || '' };
              } else if (fieldKey === 'interview_location' && interview?.interview_location) {
                fieldValue = { id: interview.interview_location, name: '' };
              } else if (fieldKey === 'type' && interview?.type) {
                fieldValue = interview.type;
              } else if (fieldKey === 'interviewers') {
                const dynInterviewers = interview?.dynamic_interview_data?.[section.name]?.[fieldKey]
                  || interview?.dynamic_interview_data?.interviewers?.interviewers;
                if (Array.isArray(dynInterviewers)) {
                  fieldValue = dynInterviewers.map(iv => ({ id: (typeof iv === 'object' ? iv.id : iv), name: iv.name || '' }));
                } else if (normalizedInterviewerIds.length) {
                  fieldValue = normalizedInterviewerIds.map(id => ({ id, name: '' }));
                }
              } else if (fieldKey === 'email_temp_id' && interview?.email_temp) {
                fieldValue = { id: interview.email_temp, name: '' };
              } else if (fieldKey === 'email_sub' && interview?.email_sub) {
                fieldValue = interview.email_sub;
              } else if (fieldKey === 'email_msg' && interview?.email_msg) {
                fieldValue = interview.email_msg;
              } else if (fieldKey === 'title' && interview?.title) {
                fieldValue = interview.title;
              }

              // Set the field value in dynamic_interview_data
              if (fieldValue !== null) {
                editFormData.dynamic_interview_data = {
                  ...editFormData.dynamic_interview_data,
                  [section.name]: {
                    ...editFormData.dynamic_interview_data[section.name],
                    [fieldKey]: fieldValue
                  }
                };
              }
            });
          });
        });
      }

      setFormData(editFormData);
      // console.log(editFormData);

      const filteredCandidates = candidateData?.list?.filter(candidate =>
        candidate.job &&
        Array.isArray(candidate.job) &&
        candidate.job.some(job => job.id === formData.job_id)
      );
      setJobCandidates(filteredCandidates);

      setInitialFormData(JSON.parse(JSON.stringify(editFormData))); // Deep copy for comparison
      // setValue(dayjs(interview?.schedule?.date, "YYYY-MM-DD"));
      setStartTime(dayjs(interview?.time_start, "HH:mm:ss"));
      setEndTime(dayjs(interview?.time_end, "HH:mm:ss"));
    }
  }, [isEdit, interviewData, webformData, candidateData]);
  // Get reminder options from webform data
  const getReminderOptions = () => {
    if (!webformData?.data) return [];
    const matchedField = webformData.data
      .flatMap((form) => form.form || [])
      .flatMap((section) => section.fields || [])
      .find((field) => field.name === 'select_reminders' && field.type === 'Multiple Radio Select');

    return matchedField?.options || [];
  };

  useEffect(() => {
    if (!isEdit && webformData?.data) {
      const currentUserTimeZone = moment.tz.guess();
      let timeZoneSection = null;
      let timeZoneFieldName = null;
      const defaultFormData = {};

      webformData.data.forEach((form) => {
        form.form.forEach((section) => {
          section.fields.forEach((field) => {
            if (field.name === 'time_zone') {
              timeZoneSection = section.name;
              timeZoneFieldName = field.name;
            }

            // Set default values for Multiple Radio Select fields
            if (field.type === "Multiple Radio Select" && field.options && field.options.length > 0) {
              const fieldKey = field.name.toLowerCase().replace(/\s+/g, '_');
              if (!defaultFormData[section.name]) {
                defaultFormData[section.name] = {};
              }
              // Set all options as default selected
              defaultFormData[section.name][fieldKey] = [...field.options];
            }
          });
        });
      });

      // Update form data with timezone and default values
      setFormData(prev => {
        const newFormData = {
          ...prev,
          dynamic_interview_data: {
            ...prev.dynamic_interview_data,
            ...defaultFormData
          }
        };

        if (timeZoneSection && timeZoneFieldName) {
          newFormData.dynamic_interview_data[timeZoneSection] = {
            ...newFormData.dynamic_interview_data[timeZoneSection],
            [timeZoneFieldName]: { id: currentUserTimeZone, name: currentUserTimeZone }
          };
        }

        return newFormData;
      });
    }
  }, [isEdit, webformData]);

  useEffect(() => {
    if (jobsId && jobData && !formData.job_id) {
      const matchingJob = jobData.find(j => j.id === parseInt(jobsId, 10));
      setFormData(prev => ({
        ...prev,
        job_id: parseInt(jobsId, 10),
        job: parseInt(jobsId, 10),
        dynamic_interview_data: {
          ...prev.dynamic_interview_data,
          basic_info: {
            ...prev.dynamic_interview_data.basic_info,
            job: matchingJob
              ? { id: matchingJob.id, name: matchingJob.dynamic_job_data?.['Create Job']?.title || matchingJob.title || '' }
              : { id: parseInt(jobsId, 10), name: '' }
          }
        }
      }));
    }
  }, [jobsId, jobData, formData.job_id]);

  useEffect(() => {
    // Only proceed if haven't filled job and job exists in state
    if (
      job && job[0] && jobData &&
      (!formData.dynamic_interview_data?.basic_info?.job || !formData.job_id)
    ) {
      // Find correct job object in jobData (by id)
      const matchingJob = jobData.find(j => j.id === job[0].id);
      setFormData(prev => ({
        ...prev,
        job_id: matchingJob?.id || job[0].id,
        job: matchingJob?.id || job[0].id,
        dynamic_interview_data: {
          ...prev.dynamic_interview_data,
          basic_info: {
            ...prev.dynamic_interview_data?.basic_info,
            job: matchingJob
              ? { id: matchingJob.id, name: matchingJob.dynamic_job_data?.['Create Job']?.title || matchingJob.title || '' }
              : { id: job[0].id, name: job[0].title || '' }
          }
        }
      }));
      return; // Wait for job field to register before filling candidates!
    }

    // Once job is filled, if candidate in state and field empty, fill candidate
    if (
      candidate && candidate.id &&
      formData.dynamic_interview_data?.basic_info?.job &&
      (!formData.dynamic_interview_data?.basic_info?.candidate || !formData.candidate_id)
      && jobCandidates // loaded options
    ) {
      const matchingCandidate = jobCandidates.find(c => c.id === candidate.id);
      // Multi-select expects array
      setFormData(prev => ({
        ...prev,
        candidate_id: matchingCandidate?.id || candidate.id,
        dynamic_interview_data: {
          ...prev.dynamic_interview_data,
          basic_info: {
            ...prev.dynamic_interview_data?.basic_info,
            candidate: matchingCandidate
              ? [{ id: matchingCandidate.id, name: matchingCandidate.webform_candidate_data?.['Personal Details']?.first_name || '' }]
              : [{ id: candidate.id, name: candidate.webform_candidate_data?.['Personal Details']?.first_name || candidate.first_name || '' }]
          }
        }
      }));
    }
  }, [job, candidate, jobData, jobCandidates, formData]);


  // Function to check if form has changes
  const checkFormChanges = (currentData, initialData) => {
    if (!initialData) return false;
    return JSON.stringify(currentData) !== JSON.stringify(initialData);
  };

  const updateField = (fieldName, sectionName) => {
    // Clear field-level error when the user updates the field
    setFieldErrors(prev => {
      if (!prev || !sectionName) return prev || {};

      const sectionErrors = Array.isArray(prev[sectionName]) ? prev[sectionName] : [];
      if (!sectionErrors.includes(fieldName)) return prev;

      const nextSectionErrors = sectionErrors.filter(f => f !== fieldName);
      const next = { ...prev };
      if (nextSectionErrors.length === 0) {
        // remove empty section to keep object clean
        const { [sectionName]: _, ...rest } = next;
        return rest;
      }
      next[sectionName] = nextSectionErrors;
      return next;
    });
  }
  const clearFormData = () => {
    setParticularData(initialFormData);
  };
  const onSubmitHandler = async (value) => {
    const res = await AddContact(value);
    const api = res?.data?.code;
    if (api === 200) {
      showToast('success', value?.id ? 'Contact Updated Successfully' : 'Contact Added Successfully');
      // contactRefetch();
      clearFormData();
      await interviewerDataRefetch();
      setModalOpen(false);
    } else if (res?.error?.data?.code === 400) {
      showToast('error', res?.error?.data?.msg);
    } else {
      showToast('error', res?.error?.data?.message || 'Something went wrong');
    }
    // }
  };

  const handleChangeFormData = (name, value, sectionName = null, key = null) => {
    if (name === "email_template") {
      setEmailTemplateId(value)
      if (!value) {
        setFormData(prev => {
          const newFormData = {
            ...prev,
            dynamic_interview_data: {
              ...prev.dynamic_interview_data,
              [sectionName]: {
                ...prev.dynamic_interview_data[sectionName],
                [name]: { id: "", name: "" },
                email_sub: "",
                email_msg: ""
              }
            }
          };
          setTimeout(() => {
            setHasFormChanges(checkFormChanges(newFormData, initialFormData));
          }, 0);
          return newFormData;
        });
        return;
      }
    }

    // Handle dynamic selection/deselection of reminder options
    if (name === 'select_reminders') {
      setFormData(prev => {
        const currentReminders = prev.dynamic_interview_data?.['Reminder Settings']?.select_reminders || [];
        let newReminders;

        if (currentReminders.includes(value)) {
          // If value exists, remove it (toggle off)
          newReminders = currentReminders.filter(item => item !== value);
        } else {
          // If value doesn't exist, add it (toggle on)
          newReminders = [...currentReminders, value];
        }

        return {
          ...prev,
          dynamic_interview_data: {
            ...prev.dynamic_interview_data,
            'Reminder Settings': {
              ...(prev.dynamic_interview_data?.['Reminder Settings'] || {}),
              select_reminders: newReminders
            }
          }
        };
      });
      return;
    }
    if (name === "candidate") {
      setFormData((prev) => ({
        ...prev,
        candidate: value.map((item) => item.id),
      }));
    }
    if (name === "interviewers") {
      setFormData((prev) => ({
        ...prev,
        interviewers: value.map((item) => item.id),
      }));
    }
    updateField(name, sectionName)
    // Reset candidate selection when job changes
    if (name === "job") {
      setFormData(prev => {
        const newFormData = {
          ...prev,
          job: value,
          job_id: value,
          candidate_id: "",
          candidate: "",
          dynamic_interview_data: {
            ...prev.dynamic_interview_data,
            [sectionName]: {
              ...prev.dynamic_interview_data[sectionName],
              job: { id: value, name: key },
              candidate: null
            }
          }
        };
        // Check for changes after updating
        setTimeout(() => {
          setHasFormChanges(checkFormChanges(newFormData, initialFormData));
        }, 0);
        return newFormData;
      });
      return;
    }
    // Reset interview location, link, and mode when interview type changes
    if (name === "interview_type") {
      setFormData(prev => {
        const newFormData = {
          ...prev,
          dynamic_interview_data: {
            ...prev.dynamic_interview_data,
            [sectionName]: {
              ...prev.dynamic_interview_data[sectionName],
              [name]: value,
              interview_link: "",
              interview_location: null,
              mode_of_interview: ""
            }
          }
        };
        // Check for changes after updating
        setTimeout(() => {
          setHasFormChanges(checkFormChanges(newFormData, initialFormData));
        }, 0);
        return newFormData;
      });
      return;
    }
    const isSpecialField = ["candidate", "job", "email_template", "interview_location", "interviewers", "time_zone"].includes(name);
    setFormData(prev => {
      const newFormData = {
        ...prev,
        dynamic_interview_data: {
          ...prev.dynamic_interview_data,
          [sectionName]: {
            ...prev.dynamic_interview_data[sectionName],
            [name]: (isSpecialField && !Array.isArray(value))
              ? { id: value, name: key }
              : value
          }
        }
      };
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);
      return newFormData;
    });
    console.log("handleChangeFormData", value);
  };

  const stripHtmlTags = (str) => {
    if (!str) return '';
    return str.replace(/<\/?[^>]+(>|$)/g, "");
  };
  console.log("formData", formData);
  const handleSubmit = async () => {
    if (isValidateInterview()) {

      const emailTemplate = stripHtmlTags(formData.email_msg) || '';
      const placeholders = emailTemplate.match(/\${(.*?)}/g)?.map(ph => ph.replace(/\${|}/g, '').trim()) || [];
      // Ensure candidate is an array and add candidate_id if it exists
      if (formData.candidate_id && !formData.candidate.includes(formData.candidate_id)) {
        formData.candidate = [...formData.candidate, formData.candidate_id];
      }
      const payload = {
        ...formData,
        placeholders,
      };

      if (isEdit) {
        await updateInterview({ id, ...formData });
      } else {
        console.log("payload", payload);
        await addInterview(payload);
      }
    }
  };

  useEffect(() => {
    if (emailTemplateId !== skipToken && emailTemplateId) {
      emailTemplateDetailsRefetch();
      setFormData(prev => ({
        ...prev,
        dynamic_interview_data: {
          ...prev.dynamic_interview_data,
          "Interview Information": {
            ...prev.dynamic_interview_data["Interview Information"],
            "email_sub": emailTemplateDetails?.subject || '',
            'email_msg': emailTemplateDetails?.message || '',
          }
        }
      }));
    }
  }, [emailTemplateId, emailTemplateDetails, emailTemplateDetailsRefetch]);

 // Block browser refresh/close (default dialog will show)
     useEffect(() => {
       const handleBeforeUnload = (e) => {
         if (hasFormChanges) {
           e.preventDefault();
           e.returnValue = ''; // REQUIRED for Chrome
         }
       };
   
       window.addEventListener('beforeunload', handleBeforeUnload);
   
       return () => {
         window.removeEventListener('beforeunload', handleBeforeUnload);
       };
     }, [hasFormChanges]);
   
     // Custom dialog for F5 / Ctrl+R
    //  useEffect(() => {
    //    const handleKeyDown = (e) => {
    //      if (!hasFormChanges) return;
   
    //      if (
    //        e.key === 'F5' ||
    //        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'r')
    //      ) {
    //        e.preventDefault();
    //        setCancelDialogOpen(true);
    //      }
    //    };
   
    //    window.addEventListener('keydown', handleKeyDown);
   
    //    return () => {
    //      window.removeEventListener('keydown', handleKeyDown);
    //    };
    //  }, [hasFormChanges]);

  // Handle Add Interview Response
  useEffect(() => {
    if (addInterviewInfo.isSuccess) {
      showToast("success", "Interview added successfully");
      navigate("/dashboard/interviews", { replace: true });
    }
    if (addInterviewInfo.isError) {
      showToast("error", addInterviewInfo.error?.data?.msg || "Please fill all the details");
    }
  }, [addInterviewInfo, navigate]);

  // Handle Update Interview Response
  useEffect(() => {
    if (updateInterviewInfo.isSuccess) {
      showToast("success", "Interview updated successfully");
      navigate(-1, { replace: true });
    }
    if (updateInterviewInfo.isError) {
      showToast("error", updateInterviewInfo.error?.data?.msg || "Please fill all the details");
    }
  }, [updateInterviewInfo, navigate]);


  const handleCancel = () => {
    if (hasFormChanges) {
      setCancelAction('cancel');
      setCancelDialogOpen(true);
    } else {
      // Navigate back directly if no changes
      navigate(-1);
    }
  };

  const handleCancelConfirm = () => {
    setCancelDialogOpen(false);
    if (cancelAction === 'refresh') {
      window.location.reload();
    } else {
      // Navigate back or reset the form
      navigate(-1);
    }
  };

  const handleCancelClose = () => {
    setCancelDialogOpen(false);
  };
  const modalHandleClose = () => {
    setModalOpen(false);
  };
  // const required = {}
  // if (webformData?.data?.form) {
  //   webformData.data.form.forEach((form) => {
  //     if (form) {
  //       form.fields.forEach((field) => {
  //         if (field?.required) {
  //           if (!required[form.name]) {
  //             required[form.name] = []; // Initialize array if not exists
  //           }
  //           required[form.name].push(field.name); // Store required fields per section
  //         }
  //       });
  //     }
  //   });
  // }

  const required = {}
  const fieldLabels = {}
  if (webformData?.data) {
    webformData?.data?.forEach((form) => {
      form.form.forEach((secson) => {
        secson.fields.forEach((f) => {
          if (f.required) {
            if (!required[secson.name]) {
              required[secson.name] = []; // Initialize array if not exists
            }
            required[secson.name].push(f.name); // Store required fields per section
          }
          // Create field label mapping
          if (!fieldLabels[secson.name]) {
            fieldLabels[secson.name] = {};
          }
          fieldLabels[secson.name][f.name] = f.label;
        })
      });
    });
  }

  const isFieldVisible = (fieldName) => {
    const fieldKey = fieldName.toLowerCase().replace(/\s+/g, '_');
    const interviewType = formData?.dynamic_interview_data?.basic_info?.interview_type;

    if (fieldKey === "interview_link") {
      return interviewType === "Online";
    }
    if (fieldKey === "interview_location") {
      return interviewType === "Offline";
    }
    if (fieldKey === "mode_of_interview") {
      return !!interviewType;
    }
    return true;
  };

  const isValidateInterview = () => {
    let status = true;
    const Errors = {};
    console.log(required);

    Object.keys(required).forEach(section => {
      required[section].forEach(e => {
        if (!Errors[section]) {
          Errors[section] = [];
        }
        const normalized = String(e).toLowerCase().replace(/\s+/g, '_');

        // Skip validation if the field is currently hidden
        if (!isFieldVisible(e)) {
          return;
        }

        if (formData.dynamic_interview_data[section]) {
          const fieldValue = formData.dynamic_interview_data[section][e];
          const isEmpty = !fieldValue ||
            (typeof fieldValue === 'string' && fieldValue.trim() === '') ||
            (Array.isArray(fieldValue) && fieldValue.length === 0);
          if (isEmpty) {
            status = false;
            Errors[section].push(normalized);
            showToast('error', `Please fill ${e.replace('_', ' ').replace('resume_data', 'resume')}`);
          }
        } else {
          status = false;
          Errors[section].push(normalized);
          showToast('error', `Please fill ${e.replace('_', ' ').replace('resume_data', 'resume')}`);
        }
      });
    });
    setFieldErrors(Errors)
    return status;
  };


  const stackStyles = {
    height: '280px', // set the desired height here
  };

  const fieldStyles = {
    width: '100%',
    // maxWidth: '600px',
    margin: '0 auto'
  };


  const hasFieldError = (fieldName, sectionName) => {
    // Add defensive check for fieldErrors
    if (!FieldErrors || typeof FieldErrors !== 'object') {
      return false;
    }
    const transformedFieldName = fieldName.toLowerCase().replace(/\s+/g, '_');
    return FieldErrors[sectionName]?.includes(transformedFieldName) || false;
  };

  useEffect(() => {
    if (candidateData?.list && formData.job_id) {
      // Filter candidates based on job_id
      const filteredCandidates = candidateData.list.filter(candidate =>
        candidate.job &&
        Array.isArray(candidate.job) &&
        candidate.job.some(job => job.id === formData.job_id)
      );
      setJobCandidates(filteredCandidates);
    } else {
      setJobCandidates([]); // Clear candidates when no job is selected
    }
  }, [candidateData, formData.job_id]);

  if (isWebformLoading || isInterviewDataLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  const interviewModeOptions = {
    Online: ["Zoom", "Microsoft Teams", "Google Meet"],
    Offline: ["In-person"],
    Panel: ["Panel"],
    Other: ["Other"],
    Phone: ["Phone"]
  };


  return (
    <div>
      <Stack sx={{ display: "flex", flexDirection: "row", gap: "5%" }} ml="10%">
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
            {isEdit ? "Edit Interview" : "Create Interview"}
          </Typography>
        </div>
      </Stack>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Card sx={{ padding: '30px', width: "80%" }}>
          <Grid item xs={12}>
            <Box sx={{ flexGrow: 1 }}>
              <Grid container spacing={2}>
                {webformData?.data?.map((form) => (
                  (form.form || []).map((section) => (
                    <>
                      <Grid item xs={12}>
                        <Typography
                          variant="h5"
                          sx={{
                            width: "300px",
                            marginLeft: "6%",
                            marginTop: "2%",
                            backgroundColor: "transparent !important",
                          }}
                        >
                          {section.label}
                        </Typography>
                        <hr style={{ marginBottom: '4%', marginLeft: '6%', width: "88%" }} />
                      </Grid>
                      <Grid
                        container
                        // spacing={2}
                        sx={{
                          marginLeft: "auto",
                          marginRight: "auto",
                          maxWidth: isMobile ? "80%" : "86%",
                          justifyContent: "space-between",
                          gap: "10px"
                        }}
                      >
                        {section.fields.map((field) => {
                          const fieldKey = field.name.toLowerCase().replace(/\s+/g, '_');
                          const fieldValue = formData?.dynamic_interview_data?.[section.name]?.[fieldKey] || '';
                          const hasError = hasFieldError(field.name, section.name);
                          const errorMessage = hasError ? `${field.label || field.name} is required` : '';
                          const isVisible = isFieldVisible(field.name);

                          if (field.type === "Single Line") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <TextField
                                  inputRef={firstFieldRef}
                                  margin="dense"
                                  variant="outlined"
                                  fullWidth
                                  name={fieldKey}
                                  label={field.label || field.name}
                                  placeholder={field.placeholder}
                                  required={field.required}
                                  value={fieldValue}
                                  onChange={(e) => handleChangeFormData(fieldKey, e.target.value, section.name)}
                                  error={hasError}
                                  helperText={errorMessage}
                                  sx={{ marginBottom: "0px", marginTop: 0 }}
                                />
                              </Grid>
                            );
                          }
                          if (field.type === "Multi-Line") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <TextField
                                  multiline
                                  rows={4}
                                  margin="dense"
                                  variant="outlined"
                                  fullWidth
                                  name={fieldKey}
                                  label={field.label || field.name}
                                  placeholder={field.placeholder}
                                  required={field.required}
                                  value={fieldValue}
                                  onChange={(e) => handleChangeFormData(fieldKey, e.target.value, section.name)}
                                  error={hasError}
                                  helperText={errorMessage}
                                />
                              </Grid>
                            );
                          }
                          if (field.type === "Description") {
                            return (
                              <Grid item xs={12} sm={12} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <InputLabel id="demo-simple-select-standard-label" sx={{ mt: 2 }}>{field.label}</InputLabel>
                                <Box sx={{ minHeight: '327px', height: 'auto', border: hasFieldError(fieldKey, section.name) ? '2px solid red' : '1px solid #e0e0e0', }}>
                                  <ReactQuill
                                    // style={stackStyles}
                                    style={{ ...stackStyles, ...fieldStyles }}
                                    theme="snow"
                                    modules={modules}
                                    formats={formats}
                                    name={fieldKey}
                                    label={field.label}
                                    // value={formData.email_msg}
                                    required={field.required}
                                    error={hasError}
                                    helperText={errorMessage}
                                    onChange={(e) => handleChangeFormData(fieldKey, e, section.name)}
                                    value={fieldValue}
                                  />
                                </Box>
                                {hasError && (
                                  <FormHelperText sx={{ color: "red" }}>{errorMessage}</FormHelperText>
                                )
                                }
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                  <div style={{ fontSize: '14px' }}>
                                    Character Count: {fieldValue.length || 0}/9999
                                  </div>
                                </Box>
                              </Grid>
                            );
                          }
                          if (field.type === "Email") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <TextField
                                  sx={{ width: '90%' }}
                                  required={field.required}
                                  id={`field-${field.id}`}
                                  label={field.label}
                                  variant="outlined"
                                  placeholder={field.placeholder}
                                  type="email"
                                  name={fieldKey}
                                  value={fieldValue}
                                  onChange={(e) => handleChangeFormData(fieldKey, e.target.value, section.name)}
                                  error={hasError}
                                  helperText={errorMessage}
                                />
                              </Grid>
                            );
                          }
                          if (field.type === "Phone") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <FormControl variant="outlined" sx={{ width: '90%' }} error={hasError}>
                                  <InputLabel
                                    shrink
                                    sx={{
                                      transform: 'translate(0, -1.5px) scale(0.75)',
                                      transformOrigin: 'top left'
                                    }}
                                  >
                                    {field.label}
                                  </InputLabel>
                                  <PhoneInput
                                    country={'in'}
                                    required={field.required}
                                    onChange={(value) => handleChangeFormData(fieldKey, value, section.name)}
                                    inputStyle={{
                                      width: '100%',
                                      height: '32px',
                                      fontSize: '16px',
                                      borderTop: 'none',
                                      borderLeft: 'none',
                                      borderRight: 'none',
                                      borderBottom: hasError ? '1px solid #d32f2f' : '1px solid rgba(0, 0, 0, 0.42)',
                                      borderRadius: '0',
                                      backgroundColor: 'transparent',
                                    }}
                                    buttonStyle={{
                                      border: 'none',
                                      backgroundColor: 'transparent',
                                      padding: '0',
                                      borderRadius: '0'
                                    }}
                                    dropdownStyle={{
                                      width: '300px'
                                    }}
                                    containerStyle={{
                                      marginTop: '16px'
                                    }}
                                    searchPlaceholder="Search country..."
                                    placeholder=''
                                    specialLabel=""
                                    inputProps={{
                                      required: field.required,
                                    }}
                                    value={fieldValue}
                                  />
                                  {hasError && (
                                    <FormHelperText>{errorMessage}</FormHelperText>
                                  )}
                                </FormControl>
                              </Grid>
                            )
                          }
                          if (field.type === "Date") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                  <DesktopDatePicker
                                    label={field.label}
                                    required={field.required}
                                    disablePast
                                    inputFormat="YYYY-MM-DD"
                                    name={fieldKey}
                                    minDate={today}
                                    value={fieldValue ? dayjs(fieldValue) : null}
                                    onChange={(e) => {
                                      handleChange(e);
                                      if (e) {
                                        const date = dayjs(e);
                                        handleChangeFormData(fieldKey, `${date.get("year")}-${String(date.get("month") + 1).padStart(2, 0)}-${String(date.get("date")).padStart(2, 0)}`, section.name);
                                      } else {
                                        handleChangeFormData(fieldKey, "", section.name);
                                      }
                                    }}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        required={field.required}
                                        error={hasError}
                                        helperText={errorMessage}
                                        fullWidth
                                      />
                                    )}
                                  />
                                </LocalizationProvider>
                              </Grid>
                            )
                          }
                          if (field.type === "Time") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <Stack component="form" noValidate spacing={2} sx={{ width: "100%" }} label={field.label}>
                                  <TextField
                                    id={fieldKey}
                                    label={field.label}
                                    type="time"
                                    // value={timeValue}
                                    value={fieldValue}

                                    onChange={(e) => {
                                      const timeValue = e.target.value;
                                      handleChangeFormData(fieldKey, timeValue, section.name);
                                    }}
                                    required={field.required}
                                    error={hasError}
                                    helperText={errorMessage}
                                    InputLabelProps={{
                                      shrink: true,
                                    }}
                                    inputProps={{
                                      step: 300, // 5 min steps
                                    }}
                                  // sx={{
                                  //   ...fieldStyles,
                                  //   backgroundColor: "#fff",
                                  //   borderRadius: "10px",
                                  //   border: "1px solid #E0E0E0",
                                  //   // height: "40px",
                                  //   // width: "150px",
                                  //   marginRight: "10px",
                                  //   '& input': {
                                  //     borderRadius: "10px",
                                  //     height: "40px",
                                  //     padding: "0 10px",
                                  //     fontSize: "1rem",
                                  //     color: "#000",
                                  //   },
                                  // }}
                                  />
                                </Stack>
                              </Grid>
                            );
                          }
                          if (field.type === "Number") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <TextField
                                  autoFocus
                                  margin="dense"
                                  variant="outlined"
                                  fullWidth
                                  type="number"
                                  name={fieldKey}
                                  value={fieldValue}
                                  label={field.label || field.name}
                                  onChange={(e) => handleChangeFormData(fieldKey, e.target.value, section.name)}
                                  required={field.required}
                                  error={hasError}
                                  helperText={errorMessage}
                                />
                              </Grid>
                            );
                          }
                          if (field.type === "Checkbox") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                              <FormControlLabel
                                key={field.id}
                                error={hasError}
                                required={field.required}
                                control={
                                  <Checkbox
                                    checked={fieldValue || false}
                                    onChange={(e) => {
                                      const isChecked = e.target.checked;
                                      handleChangeFormData(fieldKey, isChecked, section.name);
                                      // If panel checkbox is unchecked, limit interviewers to only the first one
                                      if (field.name === 'panel' && !isChecked) {
                                        const interviewersSection = webformData?.data?.flatMap((form) => form.form || []).find((sec) => sec.fields?.some((f) => f.name === 'interviewers'));
                                        if (interviewersSection) {
                                          const currentInterviewers = formData?.dynamic_interview_data?.[interviewersSection.name]?.interviewers || [];
                                          if (Array.isArray(currentInterviewers) && currentInterviewers.length > 1) {
                                            // Keep only the first interviewer
                                            const firstInterviewer = currentInterviewers[0];
                                            handleChangeFormData('interviewers', [firstInterviewer], interviewersSection.name);
                                          }
                                        }
                                      }
                                    }}
                                  />
                                }
                                label={field.label}
                              >
                                {hasError && (
                                  <FormHelperText>{errorMessage}</FormHelperText>
                                )}
                              </FormControlLabel>
                              </Grid>
                            )
                          }
                          if (field.type === "Pick List") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <Autocomplete
                                  sx={{ minWidth: '100%' }}
                                  onOpen={(event) => {
                                    if (field.name.includes("candidate") && !formData.job_id) {
                                      showToast('error', 'Please select a job first');
                                    }
                                  }}
                                  options={(() => {
                                    if (field.name.includes("time_zone")) {
                                      return moment.tz.names().map(tz => ({ label: tz, value: tz }));
                                    }
                                    if (field.name.includes("candidate") && candidateData) {
                                      return (jobCandidates || []).map((item) => ({ label: `${item.first_name || ''} ${item.email ? `(${item.email})` : ''}`, value: item.id }));
                                    }
                                    if (field.name.includes("interview_location") && locationData) {
                                      return (locationData?.data || []).map((item) => ({ label: item?.address, value: item.id }));
                                    }
                                    if (field.name.includes("interviewers") && interviewerData) {
                                      // Build interviewer options and append the "+ Add Interviewer" action
                                      return [
                                        ...((interviewerData?.data || []).map((item) => ({ label: item?.name, value: item.id }))),
                                        { label: '+ Add Interviewer', value: 'add_interviewer' }
                                      ];
                                    }
                                    if (field.name.includes("email_template") && emailTemplateData) {
                                      return (emailTemplateData?.data || []).map((item) => ({ label: item?.name, value: item.id }));
                                    }
                                    if (field.name && field.name.includes("job") && jobData) {
                                      return jobData.map((job) => ({ label: job.dynamic_job_data?.['Create Job']?.title || job.title || 'N/A', value: job.id }));
                                    }
                                    if (field.name && field.name.includes("mode_of_interview")) {
                                      const interviewType =
                                        formData?.dynamic_interview_data?.basic_info?.interview_type;

                                      const options =
                                        interviewModeOptions[interviewType] || [];

                                      return options.map(option => ({
                                        label: option,
                                        value: option
                                      }));
                                    }

                                    return (field.options || []).map((option) => ({ label: option, value: option }));
                                  })()}
                                  getOptionLabel={(option) => option?.label || ''}
                                  isOptionEqualToValue={(option, value) => option.value === value.value}
                                  value={(() => {
                                    const current = ["candidate", "job", "email_template", "interview_location", "interviewers", "time_zone"].includes(field.name)
                                      ? fieldValue?.id || ''
                                      : fieldValue || '';
                                    const opts = (() => {
                                      if (field.name.includes("time_zone")) {
                                        const currentTimeZone = moment.tz.guess();
                                        return moment.tz.names().map(tz => ({ label: tz, value: tz, selected: tz === currentTimeZone }));
                                      }
                                      if (field.name.includes("candidate") && candidateData) return (jobCandidates || []).map((item) => ({ label: `${item.first_name || ''} ${item.email ? `(${item.email})` : ''}`, value: item.id }));
                                      if (field.name.includes("candidate") && candidateData) return (jobCandidates || []).map((item) => ({ label: `${item.first_name || ''} ${item.email ? `(${item.email})` : ''}`, value: item.id }));
                                      if (field.name.includes("interview_location") && locationData) return (locationData?.data || []).map((item) => ({ label: item?.address, value: item.id }));
                                      if (field.name.includes("interviewers") && interviewerData) return (interviewerData?.data || []).map((item) => ({ label: item?.name, value: item.id }));
                                      if (field.name.includes("email_template") && emailTemplateData) return (emailTemplateData?.data || []).map((item) => ({ label: item?.name, value: item.id }));
                                      if (field.name && field.name.includes("job") && jobData) return jobData.map((job) => ({ label: job.dynamic_job_data?.['Create Job']?.title || job.title || 'N/A', value: job.id }));
                                      return (field.options || []).map((option) => ({ label: option, value: option }));
                                    })();
                                    return opts.find((o) => o.value === current) || null;
                                  })()}
                                  onChange={(e, newOption) => {
                                    const selectedValue = newOption?.value || '';
                                    const selectedLabel = newOption?.label || '';
                                    if (["candidate", "job", "email_template", "interview_location", "interviewers"].includes(field.name)) {
                                      handleChangeFormData(fieldKey, selectedValue, section.name, selectedLabel);
                                    } else {
                                      handleChangeFormData(fieldKey, selectedValue, section.name);
                                    }
                                  }}
                                  error={hasError}
                                  helperText={errorMessage}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      label={field.label}
                                      variant="outlined"
                                      required={field.required}
                                      placeholder={`${field.label}`}
                                      onFocus={() => {
                                        if (field.name.includes('candidate') && !formData.job_id) {
                                          showToast('error', 'Please select a job first');
                                        }
                                      }}
                                      error={hasError}
                                      helperText={errorMessage}
                                    />
                                  )}
                                />
                              </Grid>
                            );
                          }
                          if (field.type === "Multi Select") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <Autocomplete
                                  multiple
                                  sx={{ width: '100%' }}
                                  options={(() => {
                                    let options = [];
                                    if (field.name.includes("interviewers") && interviewerData) {
                                      options = (interviewerData?.data || []).map((item) => ({ label: item?.name, value: item.id }));
                                      // Add 'Add Interviewer' option at the end
                                      return [...options, { label: '+ Add Interviewer', value: 'add_interviewer' }];
                                    }
                                    if (field.name.includes("job") && jobData) return (jobData || []).map((item) => ({ label: item?.dynamic_job_data?.['Create Job']?.title || item?.name, value: item.id }));
                                    if (field.name.includes("candidate") && candidateData) return (jobCandidates || []).map((item) => ({
                                      id: item.id,
                                      label: `${item.webform_candidate_data?.['Personal Details']?.first_name || ''} ${item.webform_candidate_data?.['Personal Details']?.last_name || ''} ${item.email ? `(${item.email})` : ''}`,
                                      value: item.id
                                    }));
                                    return (field.options || []).map((option) => ({ label: option, value: option }));
                                  })()}
                                  getOptionLabel={(option) => option?.label || ''}
                                  isOptionEqualToValue={(option, value) => option.value === value.value}
                                  value={(() => {
                                    const currentValues = Array.isArray(fieldValue) ? fieldValue.map(item => item.id) : [];
                                    const opts = (() => {
                                      if (field.name.includes("interviewers") && interviewerData) return (interviewerData?.data || []).map((item) => ({ label: item?.name, value: item.id }));
                                      if (field.name.includes("job") && jobData) return (jobData || []).map((item) => ({ label: item?.dynamic_job_data?.['Create Job']?.title || item?.name, value: item.id }));
                                      if (field.name.includes("candidate") && candidateData) return (jobCandidates || []).map((item) => ({
                                        id: item.id,
                                        label: `${item.webform_candidate_data?.['Personal Details']?.first_name || ''} ${item.email ? `(${item.email})` : ''}`,
                                        value: item.id
                                      }));
                                      return (field.options || []).map((option) => ({ label: option, value: option }));
                                    })();
                                    return opts.filter((o) => currentValues.includes(o.value));
                                  })()}
                                  onChange={(event, newValue, reason) => {
                                    // Check if 'Add Interviewer' was selected
                                    if (reason === 'selectOption' && newValue.some(option => option.value === 'add_interviewer')) {
                                      setModalType('add');
                                      setModalOpen(true);
                                      // Remove the 'Add Interviewer' option from the selected values
                                      const filteredValues = newValue.filter(option => option.value !== 'add_interviewer');
                                      const values = filteredValues.map(item => ({ id: item.value, name: item.label }));
                                      handleChangeFormData(fieldKey, values, section.name);
                                    } else {
                                      // For candidate field, if mode_of_interview is not 'In-person', only allow single selection
                                      // Also if interview_type is not 'Panel', only allow single selection and show helper text
                                      let valuesToProcess = newValue;
                                      if (field.name.includes("candidate")) {
                                        const modeOfInterview = formData?.dynamic_interview_data?.basic_info?.mode_of_interview;
                                        const interviewType = formData?.dynamic_interview_data?.basic_info?.interview_type;
                                        const currentCandidates = formData?.dynamic_interview_data?.[section.name]?.candidate || [];

                                        if (modeOfInterview !== 'In-person' && newValue.length > 1) {
                                          // Only keep the last selected candidate
                                          valuesToProcess = [newValue[newValue.length - 1]];
                                        }

                                        // Check interview_type !== 'Panel' and restrict to single candidate
                                        if (interviewType !== 'Panel' && currentCandidates.length >= 1 && newValue.length > currentCandidates.length) {
                                          // Prevent adding more candidates and show helper text
                                          setCandidateHelperText('Please select Panel interview type for multiple candidates');
                                          setTimeout(() => setCandidateHelperText(''), 3000);
                                          return;
                                        }
                                        setCandidateHelperText('');
                                      }
                                      // For interviewers field, if panel checkbox is not checked, only allow single selection
                                      if (field.name.includes("interviewers")) {
                                        const panelSection = webformData?.data?.flatMap((form) => form.form || []).find((sec) => sec.fields?.some((f) => f.name === 'panel'));
                                        const isPanelChecked = panelSection ? formData?.dynamic_interview_data?.[panelSection.name]?.panel : false;
                                        const currentInterviewers = formData?.dynamic_interview_data?.[section.name]?.interviewers || [];
                                        if (!isPanelChecked && currentInterviewers.length >= 1 && newValue.length > currentInterviewers.length) {
                                          // Prevent adding more interviewers and show helper text
                                          setInterviewerHelperText('Please select panel checkbox for multiple interviewers');
                                          setTimeout(() => setInterviewerHelperText(''), 3000);
                                          return;
                                        }
                                        setInterviewerHelperText('');
                                      }
                                      const values = valuesToProcess.map(item => ({ id: item.value, name: item.label }));
                                      handleChangeFormData(fieldKey, values, section.name);
                                    }
                                  }}
                                  renderOption={(props, option) => {
                                    if (option.value === 'add_interviewer') {
                                      return (
                                        <li {...props} style={{ color: '#2b6cee', fontWeight: 'bold' }}>
                                          {option.label}
                                        </li>
                                      );
                                    }
                                    return <li {...props}>{option.label}</li>;
                                  }}
                                  required={field.required}
                                  error={hasError}
                                  helperText={(function getHelperText() {
                                    if (field.name.includes("interviewers")) return interviewerHelperText || errorMessage;
                                    if (field.name.includes("candidate")) return candidateHelperText || errorMessage;
                                    return errorMessage;
                                  })()}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      label={field.label}
                                      placeholder={`${field.label}`}
                                      variant="outlined"
                                      error={hasError || (field.name.includes("interviewers") && !!interviewerHelperText) || (field.name.includes("candidate") && !!candidateHelperText)}
                                      required={field.required}
                                      helperText={(function getHelperText() {
                                        if (field.name.includes("interviewers")) return interviewerHelperText || errorMessage;
                                        if (field.name.includes("candidate")) return candidateHelperText || errorMessage;
                                        return errorMessage;
                                      })()}
                                    />
                                  )}
                                />
                              </Grid>
                            )
                          }
                          if (field.type === "Tags") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <FormControl variant="outlined" sx={{ width: '90%' }} required={field.required} error={hasError}>
                                  <InputLabel>{field.label}</InputLabel>
                                  <AntSelect
                                    mode="tags"
                                    style={{ width: '100%' }}
                                    placeholder={`${field.label}`}
                                    labelId={`select-${field.id}`}
                                    value={fieldValue || []}
                                    onChange={(value) => {
                                      handleChangeFormData(fieldKey, value, section.name);
                                    }}
                                    options={(() => {
                                      return field.options?.map(option => ({
                                        label: option,
                                        value: option
                                      })) || [];
                                    })()}
                                    tokenSeparators={[',']}
                                    allowClear
                                    showSearch
                                    filterOption={(input, option) =>
                                      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                    }
                                  />
                                  {hasError && (
                                    <FormHelperText>{errorMessage}</FormHelperText>
                                  )}
                                </FormControl>
                              </Grid>
                            )
                          }
                          if (field.type === "Currency") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <TextField
                                  sx={{ width: '90%' }}
                                  required={field.required}
                                  id={`field-${field.id}`}
                                  label={field.label}
                                  variant="outlined"
                                  placeholder={field.placeholder}
                                  name={fieldKey}
                                  value={fieldValue}
                                  onChange={(e) => handleChangeFormData(fieldKey, e.target.value, section.name)}
                                  error={hasError}
                                  helperText={errorMessage}
                                />
                              </Grid>
                            )
                          }
                          if (field.type === "Percent") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <TextField
                                  sx={{ width: '90%' }}
                                  required={field.required}
                                  id={`field-${field.id}`}
                                  label={field.label}
                                  variant="outlined"
                                  placeholder={field.placeholder}
                                  type="number"
                                  name={fieldKey}
                                  value={fieldValue}
                                  onChange={(e) => handleChangeFormData(fieldKey, e.target.value, section.name)}
                                  error={hasError}
                                  helperText={errorMessage}
                                />
                              </Grid>
                            )
                          }
                          if (field.type === "URL" || field.name === "interview_link") {
                            const modeOfInterview = formData?.dynamic_interview_data?.basic_info?.mode_of_interview;
                            const isValidUrl = (url) => {
                              if (!url) return true;
                              try {
                                const urlPattern = /^(https?:\/\/)[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#][^\s]*)?$/;
                                return urlPattern.test(url);
                              } catch {
                                return false;
                              }
                            };
                            const isValidMeetingLink = (url) => {
                              if (!url) return true;
                              // Validate based on mode_of_interview
                              if (modeOfInterview === 'Zoom') {
                                return /^(https?:\/\/)?(www\.)?(zoom\.us|us[0-9]*\.zoom\.us)/.test(url);
                              }
                              if (modeOfInterview === 'Microsoft Teams') {
                                return /^(https?:\/\/)?(www\.)?(teams\.live\.com|teams\.microsoft\.com)/.test(url);
                              }
                              if (modeOfInterview === 'Google Meet') {
                                return /^(https?:\/\/)?(meet\.google\.com)/.test(url);
                              }
                              // For other modes, just validate it's a valid URL
                              return isValidUrl(url);
                            };
                            let urlError = "";
                            if (fieldValue) {
                              if (!isValidUrl(fieldValue)) {
                                urlError = "Please enter a valid URL (e.g., https://example.com)";
                              } else if (modeOfInterview && ['Zoom', 'Microsoft Teams', 'Google Meet'].includes(modeOfInterview) && !isValidMeetingLink(fieldValue)) {
                                if (modeOfInterview === 'Zoom') {
                                  urlError = "Please enter a valid Zoom meeting link (e.g., https://zoom.us/...)";
                                } else if (modeOfInterview === 'Microsoft Teams') {
                                  urlError = "Please enter a valid Teams meeting link (e.g., https://teams.live.com/...)";
                                } else if (modeOfInterview === 'Google Meet') {
                                  urlError = "Please enter a valid Google Meet link (e.g., https://meet.google.com/...)";
                                }
                              }
                            }
                            const showError = hasError || !!urlError;
                            const displayErrorMessage = errorMessage || urlError;
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <TextField
                                  sx={{ width: '100%' }}
                                  required={field.required}
                                  id={`field-${field.id}`}
                                  label={field.label}
                                  variant="outlined"
                                  placeholder={field.placeholder}
                                  type="url"
                                  name={fieldKey}
                                  value={fieldValue}
                                  onChange={(e) => handleChangeFormData(fieldKey, e.target.value, section.name)}
                                  error={showError}
                                  helperText={displayErrorMessage}
                                />
                              </Grid>
                            )
                          }
                          if (field.type === "Lookup") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <TextField
                                  sx={{ width: '90%' }}
                                  required={field.required}
                                  id={`field-${field.id}`}
                                  label={field.label}
                                  variant="outlined"
                                  placeholder={field.placeholder}
                                  name={fieldKey}
                                  value={fieldValue}
                                  onChange={(e) => handleChangeFormData(fieldKey, e.target.value, section.name)}
                                  error={hasError}
                                  helperText={errorMessage}
                                />
                              </Grid>
                            )
                          }
                          if (field.type === "Formula") {
                            return (
                              <Grid item xs={12} sm={5.8} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <TextField
                                  sx={{ width: '90%' }}
                                  required={field.required}
                                  id={`field-${field.id}`}
                                  label={field.label}
                                  variant="outlined"
                                  placeholder={field.placeholder}
                                  name={fieldKey}
                                  value={fieldValue}
                                  onChange={(e) => handleChangeFormData(fieldKey, e.target.value, section.name)}
                                  error={hasError}
                                  helperText={errorMessage}
                                />
                              </Grid>
                            )
                          }
                          if (field.type === "Multiple Radio Select") {
                            return (
                              <Grid item xs={12} key={field.id} sx={{ display: isVisible ? "block" : "none" }}>
                                <FormControl component="fieldset" sx={{ width: '90%' }} required={field.required} error={hasError}>
                                  <FormLabel component="legend">{field.label}</FormLabel>
                                  <Box>
                                    {(field.options || []).map((option, index) => {
                                      const optionKey = `${fieldKey}_${index}`;
                                      const isChecked = Array.isArray(fieldValue) ? fieldValue.includes(option) : false;

                                      return (
                                        <FormControlLabel
                                          key={option}
                                          control={
                                            <Checkbox
                                              checked={isChecked}
                                              onChange={() => {
                                                // Delegate toggle behavior to centralized handler
                                                handleChangeFormData(fieldKey, option, section.name);
                                              }}
                                              name={option}
                                              sx={{
                                                color: '#ffffff',
                                                '&.Mui-checked': {
                                                  color: '#ffffff !important',
                                                  p: 0,
                                                  pr: 1,
                                                },
                                                '&.MuiCheckbox-root': {
                                                  padding: 0,
                                                  color: 'black'
                                                },
                                                // '&.MuiCheckbox-indeterminate': {
                                                //   color: '#ffffff',
                                                // },
                                              }}
                                            />
                                          }
                                          label={option}
                                          sx={{
                                            // m: 0.5,
                                            borderRadius: "9999px",
                                            px: 2,
                                            py: 0.5,
                                            fontSize: "0.9rem",
                                            cursor: "pointer",
                                            backgroundColor: isChecked ? "#1E73F2" : "#f5f5f5",
                                            color: isChecked ? "white" : "black",
                                            "&:hover": {
                                              borderColor: "#2b6cee80"
                                            },
                                            "& .MuiFormControlLabel-label": {
                                              cursor: "pointer",
                                              fontWeight: 500,
                                            },
                                            border: `2px solid ${isChecked ? "#2b6cee80" : "#ccc"}`,
                                          }}
                                        // onClick={() => {
                                        //   const currentValues = Array.isArray(fieldValue) ? fieldValue : [];
                                        //   const isSelected = currentValues.includes(option);
                                        //   const newValues = isSelected
                                        //     ? currentValues.filter((val) => val !== option)
                                        //     : [...currentValues, option];

                                        //   handleChangeFormData(fieldKey, newValues, section.name);
                                        // }}
                                        />
                                      );
                                    })}
                                  </Box>
                                  {hasError && (
                                    <FormHelperText>{errorMessage}</FormHelperText>
                                  )}
                                </FormControl>
                              </Grid>
                            );
                          }
                          return null;
                        })}
                      </Grid>
                    </>
                  ))))}
              </Grid >
            </Box>
          </Grid>
          <Grid container item xs={12} justifyContent="flex-end" sx={{ gap: 1, px: { md: 6 }, marginTop: 2 }}>
            <Button variant="outlined" type="button" onClick={handleCancel}
              size={isMobile ? "small" : "medium"}
              sx={{
                fontSize: isMobile ? '0.75rem' : '0.875rem',
                padding: isMobile ? '6px 12px' : '8px 16px',
                marginRight: '5px',

              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={addInterviewInfo.isLoading || updateInterviewInfo.isLoading}
              size={isMobile ? "small" : "medium"}
              sx={{
                fontSize: isMobile ? '0.75rem' : '0.875rem',
                padding: isMobile ? '6px 12px' : '8px 16px',
                marginRight: '5px',
                minWidth: '120px'
              }}
              startIcon={(addInterviewInfo.isLoading || updateInterviewInfo.isLoading) ?
                <CircularProgress size={16} color="inherit" /> : null
              }
            >
              {(() => {
                if (isEdit) {
                  return (addInterviewInfo.isLoading || updateInterviewInfo.isLoading) ? 'Updating...' : 'Update';
                }
                return (addInterviewInfo.isLoading || updateInterviewInfo.isLoading) ? 'Scheduling...' : 'Schedule';
              })()}
            </Button>
          </Grid>
        </Card >

      </div>
      <AddNewContact
        open={modalOpen}
        handleClose={modalHandleClose}
        textboxlabel={modalType === 'add' ? 'Add Contact' : 'Edit Contact'}
        id="contact"
        name="Add Contact"
        buttonLabel="Add Contact"
        onsubmit={onSubmitHandler}
        data={particularData}
        type={modalType}
        formstagedata={stageApidata}
      />
      <ConfirmationDialog
        open={cancelDialogOpen}
        onClose={handleCancelClose}
        title={cancelAction === 'refresh' ? "Refresh Page" : "Cancel Interview Creation"}
        message={cancelAction === 'refresh' ? "You have unsaved changes. Are you sure you want to refresh? All data will be lost." : "Do you want to cancel? All data will be lost."}
        onConfirm={handleCancelConfirm}
      />

      <AddNewContact
        open={modalOpen}
        handleClose={modalHandleClose}
        textboxlabel={modalType === 'add' ? 'Add Contact' : 'Edit Contact'}
        id="contact"
        name="Add Contact"
        buttonLabel="Add Contact"
        onsubmit={onSubmitHandler}
        data={particularData}
        type={modalType}
        formstagedata={stageApidata}
      />

    </div >
  )
}

export default NewCreateInterview