import React, { useEffect, useState } from 'react';

import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Stack,
  Button,
  TextField,
  CircularProgress,
  LinearProgress,
  Grid,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Input,
  Checkbox,
  Typography,
  Box,
  Card,
  Backdrop,
  useMediaQuery,
  FormControlLabel,
  Dialog,
  Autocomplete,
  Tooltip
} from '@mui/material';
import { Select as AntSelect } from 'antd';
import dayjs from 'dayjs';
import MenuItem from '@mui/material/MenuItem';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import DeleteIcon from '@mui/icons-material/Delete';
import { ArrowBack, CheckOutlined, CloseOutlined, CloudUpload } from '@mui/icons-material';
import Add from '@mui/icons-material/Add';
// eslint-disable-next-line import/no-unresolved
import { showToast } from 'src/utils/toast';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/material.css';
import currencyCodes from 'currency-codes';
import { skipToken } from '@reduxjs/toolkit/dist/query';
import { useDispatch, useSelector } from 'react-redux';
import {
  useAddCandidateMutation,
  useEditCandidateMutation,
  useGetCandidateByIdQuery,
} from '../../../redux/services/candidate/CandidateServices';
import {
  useGetCountryQuery,
  useGetStateQuery,
  useGetCityQuery,
} from '../../../redux/services/settings/CountryStateCityService';
import { useGetJobListQuery } from '../../../redux/services/jobs/JobListService';
import { useGetSkillListQuery, useGetSubjectListQuery } from '../../../redux/services/candidate/SkillServices';
import Back from '../../../assets/images/back.svg';
import { apiUrl } from '../../../utils/api';
import { useDegreeGetQuery } from '../../../redux/services/settings/DegreeService';
import { useDesignationGetQuery } from '../../../redux/services/settings/DesignationService';
import { useGetModulesTypesDetailsQuery } from '../../../redux/services/settings/ModuleService';
import ConfirmationDialog from '../ConfirmationDialog';
import Iconify from '../../../components/Iconify';
import CustomTooltip from '../../../components/CustomTooltip';


function NewcreateCandidate() {
  const dispatch = useDispatch();
  const { editCandidateId } = useParams();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:425px)');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [AddCandidate, AddCandidateInfo] = useAddCandidateMutation();
  const { data: candidateData, refetch: getRefetch, isLoading: isCandidateDataLoading, isUninitialized: isCandidateDataUninitialized } = useGetCandidateByIdQuery(editCandidateId, { skip: editCandidateId === undefined });
  const { data: skillData, refetch: getSkillDataRefetch } = useGetSkillListQuery()
  const { data: subjectData, refetch: getSubjectDataRefetch } = useGetSubjectListQuery()
  const { data: degreeData, refetch: getDegreeDataRefetch } = useDegreeGetQuery()
  const { data: designationData, refetch: getDesignationDataRefetch } = useDesignationGetQuery()
  const { data: webformData, refetch: webformDataRefetch, isLoading: isWebformLoading } = useGetModulesTypesDetailsQuery("candidate");
  const [touchedFields, setTouchedFields] = useState({});
  const [professionalStartDate, setProfessionalStartDate] = React.useState(null);
  const [professionalEndDate, setProfessionalEndDate] = React.useState(null);
  const [birthvalue, setbirthValue] = React.useState(null);
  const [admissionvalue, setadmissionValue] = React.useState(dayjs('2019-08-18'));
  const [graduationvalue, setgraduationValue] = React.useState(dayjs('2023-08-18'));
  const [showTextField, setShowTextField] = useState(false);
  const [experienceCount, setExperienceCount] = useState(1);
  const [experienceArray, setExperienceArray] = useState([]);
  const [educationArray, setEducationArray] = useState([]);
  const [fieldHidden, setfieldHidden] = useState(editCandidateId ? null : "None");
  const [isCurrentlyWorking, setIsCurrentlyWorking] = useState(false);
  const [FieldErrors, setFieldErrors] = useState({})
  const subjectOptions = candidateData?.subjects?.map(subject => ({
    label: subject,
    value: subject
  }));
  const [selected, setSelected] = useState(subjectOptions || []);
  const [professionalDegreeOptions, setProfessionalDegreeOptions] = useState([
    'B.Ed.',
    'D.Ed.',
    'Diploma',
    'B.E',
    'B.Arch',
    'MBBS',
    'Other',
  ]);
  const [educationalDegreeOptions, setEducationalDegreeOptions] = useState([
    'B.Ed.',
    'D.Ed.',
    'Diploma',
    'B.E',
    'B.Arch',
    'MBBS',
    'Other',
  ]);
  const [qualificationOptions, setQualificationOptions] = useState([
    'Secondary_School',
    'High_School',
    'Diploma',
    'Post_Graduate_Diploma',
    'Graduate',
    'Post_Graduate',
    'Doctorate',
  ]);
  const [educationBoardOptions, setEducationBoardOptions] = useState([
    'ICSE',
    'CBSE',
    'STATE_BOARD',
    'IGCSE',
    'IB',
    'OTHER',
    'NONE',
  ]);
  const [jobRoleOptions, setJobRoleOptions] = useState([
    'Teaching',
    'Administer',
    'Manager',
    'head_of_department',
    'Coordinator',
    'OTHER',
  ]);
  const [noticePeriodOptions, setNoticePeriodOptions] = useState([
    'Immediate joining',
    '15_days',
    '1_month',
    '2_months',
    '3_months',
    '4_months',
    '5_months',
    '6_months',
  ]);

  const [isCurrentJob, setIsCurrentJob] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [countryId, setCountryId] = useState(skipToken);
  const [stateId, setStateId] = useState(skipToken);
  const [cityId, setCityId] = useState();
  const [pendingStateName, setPendingStateName] = useState('');
  const [pendingCityName, setPendingCityName] = useState('');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [hasFormChanges, setHasFormChanges] = useState(false);
  const [initialFormData, setInitialFormData] = useState(null);
  const [refreshDialogOpen, setRefreshDialogOpen] = useState(false);


  const currencyList = currencyCodes.data.map(currency => ({
    code: currency.code,
    name: currency.currency
  }));

  const handleFieldTouch = (fieldName) => {
    setTouchedFields((prev) => ({ ...prev, [fieldName]: true }));
  };

  // Function to check if form has changes
  const checkFormChanges = (currentData, initialData) => {
    if (!initialData) return false;
    return JSON.stringify(currentData) !== JSON.stringify(initialData);
  };

  const handleCancel = () => {
    if (hasFormChanges) {
      setCancelDialogOpen(true);
    } else {
      // Navigate back directly if no changes
      navigate(-1);
    }
  };

  const handleCancelConfirm = () => {
    setCancelDialogOpen(false);
    // Navigate back or reset the form
    navigate(-1);
  };

  const handleCancelClose = () => {
    setCancelDialogOpen(false);
  };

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
  
  const handleRefreshConfirm = () => {
    setRefreshDialogOpen(false);
    window.location.reload();
  };

  const handleRefreshCancel = () => {
    setRefreshDialogOpen(false);
  };

  const initializeFieldData = (fields) =>
    fields.reduce((acc, field) => {
      const fieldName = (field.label || field.name || '')
        .toLowerCase()
        .replace(/\s+/g, '_');

      switch (field.type) {
        case 'Single Line':
        case 'Multi-Line':
        case 'Email':
        case 'Phone':
        case 'Pick List':
          acc[fieldName] = '';
          break;
        case 'Date':
          acc[fieldName] = null;
          break;
        case 'Number':
          acc[fieldName] = 0;
          break;
        case 'Multi Select':
          acc[fieldName] = [];
          break;
        case 'Checkbox':
          acc[fieldName] = false;
          break;
        default:
          acc[fieldName] = '';
      }

      return acc;
    }, {});

  const handleExperienceAddForm = (fields) => {
    setExperienceCount((prev) => prev + 1);

    const newExperienceEntry = initializeFieldData(fields);

    setExperienceArray((prev) => [...prev, newExperienceEntry]);

    setNewFormData((prev) => {
      const updatedArray = [...(prev.webform_candidate_data?.Experience || []), newExperienceEntry];
      const newFormData = {
        ...prev,
        webform_candidate_data: {
          ...prev.webform_candidate_data,
          Experience: updatedArray,
        },
      };
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);
      return newFormData;
    });
  };

  const handleExperienceRemoveForm = (idx) => {
    if (experienceArray.length <= 1) {
      alert('Cannot remove the last experience entry.');
      return;
    }

    const updatedArray = experienceArray.filter((_, index) => index !== idx);
    setExperienceArray(updatedArray);

    setNewFormData((prev) => {
      const newFormData = {
        ...prev,
        webform_candidate_data: {
          ...prev.webform_candidate_data,
          Experience: updatedArray,
        },
      };
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);
      return newFormData;
    });
  };

  const handleEducationAddForm = (fields) => {
    const newEducationEntry = initializeFieldData(fields);

    setEducationArray((prev) => [...prev, newEducationEntry]);

    setNewFormData((prev) => {
      const updatedArray = [...(prev.webform_candidate_data?.Education || []), newEducationEntry];
      const newFormData = {
        ...prev,
        webform_candidate_data: {
          ...prev.webform_candidate_data,
          Education: updatedArray,
        },
      };
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);
      return newFormData;
    });
  };

  const handleEducationRemoveForm = (idx) => {
    if (educationArray.length <= 1) {
      alert('Cannot remove the last education entry.');
      return;
    }

    const updatedArray = educationArray.filter((_, index) => index !== idx);
    setEducationArray(updatedArray);

    setNewFormData((prev) => {
      const newFormData = {
        ...prev,
        webform_candidate_data: {
          ...prev.webform_candidate_data,
          Education: updatedArray,
        },
      };
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);
      return newFormData;
    });
  };

  useEffect(() => {
    if (AddCandidateInfo.isError) {
      showToast('error', 'Error adding candidate, please fill all the details');
    }
    if (AddCandidateInfo.isSuccess) {
      showToast('success', 'Successfully added candidate');
      navigate('/dashboard/candidates');
    }
  }, [AddCandidateInfo, navigate]);

  // Prevent body scrolling when loading
  useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup function to restore scrolling when component unmounts
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isLoading]);


  const { data: jobData, refetch: jobDataRefetch } = useGetJobListQuery();

  const [newFormData, setNewFormData] = useState({
    // job: [2],
    job: [],
    first_name: '',
    middle_name: '',
    last_name: '',
    mobile: '',
    alternate_mobile: '',
    email: '',
    alternate_email: '',
    gender: '',
    marital_status: '',
    bachlor_degree: '',
    professional_degree: '',
    date_of_birth: '',
    age: '',
    pincode: '',
    street: '',
    city: '',
    state: '',
    country: '',
    exp_years: '',
    highest_qualification: '',
    current_job_title: '',
    cur_employer: '',
    professional_certificate: '',
    curriculum_board: '',
    fun_area: '',
    professional_start_date: '',
    professional_end_date: '',
    currently_working: false,
    subjects: [],
    skills: [],
    notice_period: '',
    resume: null,
    certificate: '',
    cover_letter: '',
    pipeline_stage: '',
    pipeline_stage_status: '',
    user_experiences: [],
    user_educations: [],
    headline: '',
    summary: '',
    current_salary: '',
    expected_salary: '',
    salary_currency: '',
    webform_candidate_data: {}
  });

  const { data: countryData, refetch: countryDataRefetch } = useGetCountryQuery();
  const { data: stateData, refetch: stateDataRefetch } = useGetStateQuery(countryId);
  const { data: cityData, refetch: cityDataRefetch } = useGetCityQuery(stateId);
  const [updateCandidate, { isLoading: isUpdating, isError: isUpdateError, isSuccess: isUpdateSuccess }] = useEditCandidateMutation();

  useEffect(() => {
    if (candidateData) {

      let dateOfBirthDate = '';
      if (candidateData?.date_of_birth && candidateData?.date_of_birth.trim() !== '') {
        dateOfBirthDate = dayjs(candidateData?.date_of_birth, 'YYYY-MM-DD');
      }
      setbirthValue(dateOfBirthDate)

      setExperienceArray(candidateData?.webform_candidate_data?.Experience || []);
      setEducationArray(candidateData?.webform_candidate_data?.Education || []);
      setSelected(candidateData?.subjects?.map(subject => ({ label: subject, value: subject })) || []);

      let selectedCountry = null;
      if (countryId === skipToken) {
        selectedCountry = countryData?.countries?.find(country => country.id === candidateData?.webform_candidate_data?.Address?.country?.id);
        setCountryId(selectedCountry ? selectedCountry.id : skipToken);
      }
      else {
        selectedCountry = countryData?.countries?.find(country => country.id === countryId);
        setCountryId(selectedCountry ? selectedCountry.id : skipToken);
      }
      let selectedState = null;
      if (stateId === skipToken) {
        selectedState = stateData?.states?.find(state => state.id === candidateData?.webform_candidate_data?.Address?.state?.id);
        setStateId(selectedState ? selectedState.id : skipToken);
      }
      else {
        selectedState = stateData?.states?.find(state => state.id === stateId);
        setStateId(selectedState ? selectedState.id : skipToken);
      }

      const subjectSelections = candidateData?.subjects?.map(subjectId => {
        const subject = subjectData?.data?.find(s => s.id === subjectId);
        return {
          label: subject?.name || '',
          value: subjectId
        };
      }) || [];

      const professionalStartDate = candidateData?.professional_start_date ? dayjs(candidateData.professional_start_date) : null;
      const professionalEndDate = candidateData?.professional_end_date ? dayjs(candidateData.professional_end_date) : null;

      setProfessionalStartDate(professionalStartDate);
      setProfessionalEndDate(professionalEndDate);

      const editFormData = {
        job: candidateData?.job.map(job => job),
        first_name: candidateData?.first_name || '',
        middle_name: candidateData?.middle_name || '',
        last_name: candidateData?.last_name || '',
        mobile: candidateData?.mobile || '',
        alternate_mobile: candidateData?.alternate_mobile || '',
        email: candidateData?.email || '',
        alternate_email: candidateData?.alternate_email || '',
        gender: candidateData?.gender || '',
        marital_status: candidateData?.marital_status || '',
        bachlor_degree: candidateData?.bachlor_degree || '',
        professional_degree: candidateData?.professional_degree || '',
        date_of_birth: dateOfBirthDate ? dateOfBirthDate.format('YYYY-MM-DD') : '',
        age: dateOfBirthDate ? dayjs().diff(dateOfBirthDate, 'year') : '',
        pincode: candidateData?.pincode || '',
        street: candidateData?.street || '',
        country: selectedCountry ? selectedCountry.id : '',
        state: selectedState ? selectedState.id : '',
        city: candidateData?.city || '',
        exp_years: candidateData?.exp_years || '',
        highest_qualification: candidateData?.highest_qualification || '',
        current_job_title: candidateData?.current_job_title || '',
        cur_employer: candidateData?.cur_employer || '',
        professional_certificate: candidateData?.professional_certificate || '',
        curriculum_board: candidateData?.curriculum_board || '',
        fun_area: candidateData?.fun_area || '',
        professional_start_date: professionalStartDate ? professionalStartDate.format('YYYY-MM-DD') : '',
        professional_end_date: professionalEndDate ? professionalEndDate.format('YYYY-MM-DD') : '',
        currently_working: candidateData?.currently_working || false,
        subjects: subjectSelections,
        skills: candidateData?.skills || [],
        notice_period: candidateData?.notice_period || '',
        resume: candidateData?.resume || null,
        certificate: candidateData?.certificate || '',
        cover_letter: candidateData?.cover_letter || '',
        pipeline_stage: candidateData?.pipeline_stage || '',
        pipeline_stage_status: candidateData?.pipeline_stage_status || '',
        user_experiences: candidateData?.user_experiences || [],
        user_educations: candidateData?.user_educations || [],
        headline: candidateData?.headline || '',
        summary: candidateData?.summary || '',
        current_salary: candidateData?.current_salary || '',
        expected_salary: candidateData?.expected_salary || '',
        salary_currency: candidateData?.salary_currency || '',
        webform_candidate_data: candidateData?.webform_candidate_data || {}
      };
      setNewFormData(editFormData);
      setInitialFormData(JSON.parse(JSON.stringify(editFormData))); // Deep copy for comparison
      setIsCurrentJob(candidateData?.currently_working || false);
    }
  }, [candidateData, countryData, stateData, subjectData]);


  useEffect(() => {
    if (countryId !== skipToken) {
      stateDataRefetch();
    }
  }, [countryId]);

  // When state list arrives, resolve stateId from pendingStateName (set during resume upload)
  useEffect(() => {
    if (countryId !== skipToken && stateData?.states && pendingStateName) {
      const resolvedStateId = getIdByName(stateData.states, pendingStateName);
      if (resolvedStateId) {
        setStateId(resolvedStateId);
        // write into form data and webform candidate data if not already set
        setNewFormData(prev => {
          const next = { ...prev };
          // Find the sections that define a 'state' field in webform schema
          const dd = { ...(next.webform_candidate_data || {}) };
          if (Array.isArray(webformData?.data)) {
            webformData.data.forEach((form) => {
              if (Array.isArray(form.form)) {
                form.form.forEach(section => {
                  const hasState = Array.isArray(section.fields) && section.fields.some(f => {
                    const fieldName = f.name || f.label || '';
                    const normalizedName = fieldName.toLowerCase().replace(/\s+/g, '_');
                    return fieldName && fieldName.includes("state");
                  });
                  if (hasState) {
                    const sectionObj = { ...(dd[section.name] || {}) };
                    // Use the normalized field name that matches the form data structure
                    const normalizedFieldName = 'state'; // Since we're looking for state fields
                    sectionObj[normalizedFieldName] = { id: resolvedStateId, name: pendingStateName };
                    dd[section.name] = sectionObj;
                  }
                });
              }
            });
          }
          next.webform_candidate_data = dd;
          next.state = resolvedStateId;
          next.state_name = pendingStateName;
          return next;
        });
        setPendingStateName('');
      }
    }
  }, [countryId, stateData, pendingStateName, webformData]);

  useEffect(() => {
    if (stateId !== skipToken) {
      cityDataRefetch();
    }
  }, [stateId]);

  // When city list arrives, resolve cityId from pendingCityName (set during resume upload)
  useEffect(() => {
    if (stateId !== skipToken && cityData?.cities && pendingCityName) {
      const resolvedCityId = getIdByName(cityData.cities, pendingCityName);
      if (resolvedCityId) {
        setCityId(resolvedCityId);
        setNewFormData(prev => {
          const next = { ...prev };
          const dd = { ...(next.webform_candidate_data || {}) };
          if (Array.isArray(webformData?.data)) {
            webformData.data.forEach((form) => {
              if (Array.isArray(form.form)) {
                form.form.forEach(section => {
                  const hasCity = Array.isArray(section.fields) && section.fields.some(f => {
                    const fieldName = f.name || f.label || '';
                    const normalizedName = fieldName.toLowerCase().replace(/\s+/g, '_');
                    return fieldName && fieldName.includes("city");
                  });
                  if (hasCity) {
                    const sectionObj = { ...(dd[section.name] || {}) };
                    // Use the normalized field name that matches the form data structure
                    const normalizedFieldName = 'city'; // Since we're looking for city fields
                    sectionObj[normalizedFieldName] = { id: resolvedCityId, name: pendingCityName };
                    dd[section.name] = sectionObj;
                  }
                });
              }
            });
          }
          next.webform_candidate_data = dd;
          next.city = resolvedCityId;
          next.city_name = pendingCityName;
          return next;
        });
        setPendingCityName('');
      }
    }
  }, [stateId, cityData, pendingCityName, webformData]);

  useEffect(() => {
    countryDataRefetch();
  }, []);

  // Set initial form data for new candidates (not edit mode)
  useEffect(() => {
    if (!editCandidateId && !initialFormData && newFormData) {
      setInitialFormData(JSON.parse(JSON.stringify(newFormData)));
    }
  }, [editCandidateId, initialFormData, newFormData]);


  const [resume, setResume] = useState(null);
  const [resumeData, setResumeData] = useState({});

  const handleFileChanges = (event) => {
    const file = event.target.files[0];
    setResume(file);
    setNewFormData((prevForm) => {
      const newFormData = {
        ...prevForm,
        resume: file,
      };
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);
      return newFormData;
    });
  };

  useEffect(() => {
    if (resume) {
      if (webformDataRefetch) webformDataRefetch();
      setfieldHidden(null);
      handleUpload();
    }
  }, [resume]);

  // Helper to map "name" to "id"
  const getIdByName = (list, name) => {

    if (!list || !name) {
      return '';
    }

    if (!Array.isArray(list)) {
      return '';
    }

    const found = list.find((item) => {
      const itemName = item?.name?.toLowerCase().trim();
      const searchName = name?.toLowerCase().trim();
      const matches = itemName === searchName;
      return matches;
    });

    const result = found ? found.id : '';
    return result;
  };

  const handleUpload = () => {
    if (resume) {
      setIsLoading(true);
      setProgress(0);
      setNewFormData({});
      const formData = new FormData();
      formData.append('resume', resume);

      // Start fake progress counter
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90; // Stop at 90% until real completion
          }
          return Math.floor(prev + Math.random() * 15); // Random increment between 0-15%, rounded to integer
        });
      }, 200); // Update every 200ms

      // Use fetch with ReadableStream to handle Server-Sent Events
      fetch(apiUrl.candidateGenerateExtractResume, {
        method: 'POST',
        body: formData,
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          // Check if the response is SSE
          const contentType = response.headers.get('content-type');

          if (contentType && contentType.includes('text/event-stream')) {
            // Handle SSE response
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            const processStream = () => {
              reader.read().then(({ done, value }) => {
                if (done) {
                  // Stream is complete, check if we have final data
                  if (buffer.trim()) {
                    try {
                      const lines = buffer.split('\n');
                      lines.forEach(line => {
                        if (line.startsWith('data:')) {
                          const data = JSON.parse(line.slice(5));
                          // Check if this is the final result
                          if (data.ResumeFileName || data.Name) {
                            setResumeData(data);
                            processExtractedData(data);
                            setProgress(100);
                            setTimeout(() => {
                              setIsLoading(false);
                              setProgress(0);
                            }, 500);
                          }
                        }
                      });
                    } catch (error) {
                      console.error('Error processing final data:', error);
                      setIsLoading(false);
                      setProgress(0);
                    }
                  }
                  return;
                }

                const chunk = decoder.decode(value, { stream: true });
                buffer += chunk;

                // Process complete lines
                const lines = buffer.split('\n');
                buffer = lines.pop() || ''; // Keep incomplete line in buffer

                lines.forEach(line => {
                  if (line.startsWith('data:')) {
                    try {
                      const data = JSON.parse(line.slice(5));
                      // Check if this is the final result
                      if (data.ResumeFileName || data.Name) {
                        setResumeData(data);
                        processExtractedData(data);
                        setProgress(100);
                        setTimeout(() => {
                          setIsLoading(false);
                          setProgress(0);
                        }, 500);
                        // return; // Stop processing more data
                      }
                    } catch (error) {
                      console.log('Non-JSON line or parsing error:', line, error);
                    }
                  }
                });

                // Continue reading
                processStream();
              }).catch(error => {
                console.error('Stream reading error:', error);
                setIsLoading(false);
                setProgress(0);
              });
            };

            processStream();
          } else {
            // Handle regular JSON response
            return response.json();
          }
        })
        .then((data) => {
          if (data) {
            // This will only execute for non-SSE responses
            setResumeData(data);
            processExtractedData(data);
            setProgress(100);
            setTimeout(() => {
              setIsLoading(false);
              setProgress(0);
            }, 500);
          }
        })
        .catch((error) => {
          console.error('Fetch error:', error);
          setIsLoading(false);
          setProgress(0);
        });
    }
  };

  // Helper function to process extracted data
  const processExtractedData = (data) => {
    // for professional degree
    const dynamicProfessionalDegree = data.ProfessionalDegree;
    if (!professionalDegreeOptions.includes(dynamicProfessionalDegree)) {
      setProfessionalDegreeOptions((prevOptions) => [...prevOptions, dynamicProfessionalDegree]);
    }

    // for Highest Qualification Held
    let dynamicQualification = data.Qualification;
    if (dynamicQualification.length > 100) {
      dynamicQualification = dynamicQualification.substr(0, 90);
    }
    if (!qualificationOptions.includes(dynamicQualification)) {
      setQualificationOptions((prevOptions) => [...prevOptions, dynamicQualification]);
    }

    // Update the form data
    setNewFormData((prevFormData) => ({
      ...prevFormData,
      highest_qualification: dynamicQualification,
    }));

    // for Curriculum/Board
    const dynamicEducationBoard = data.Board;
    if (!educationBoardOptions.includes(dynamicEducationBoard)) {
      setEducationBoardOptions((prevOptions) => [...prevOptions, dynamicEducationBoard]);
    }

    // for Functional Area
    const dynamicJobRole = data.FunctionalArea;
    if (!jobRoleOptions.includes(dynamicJobRole)) {
      setJobRoleOptions((prevOptions) => [...prevOptions, dynamicJobRole]);
    }

    // for Notice Period
    const dynamicNoticePeriod = data.NoticePeriod;
    if (!noticePeriodOptions.includes(dynamicNoticePeriod)) {
      setNoticePeriodOptions((prevOptions) => [...prevOptions, dynamicNoticePeriod]);
    }

    // for Skills
    const extractedSkills = data.SegregatedSkill.map(skillObj => skillObj.Skill);

    // for Experience
    const newArray = data.SegregatedExperience.map((originalObject) => {
      let formattedStartDate = '';
      let formattedEndDate = '';

      if (originalObject.StartDate && originalObject.StartDate.trim() !== '') {
        formattedStartDate = dayjs(originalObject.StartDate, 'DD/MM/YYYY').format('YYYY-MM-DD');
      }

      if (originalObject.EndDate && originalObject.EndDate.trim() !== '') {
        formattedEndDate = dayjs(originalObject.EndDate, 'DD/MM/YYYY').format('YYYY-MM-DD');
      }
      return {
        employer: originalObject.Employer.EmployerName,
        job_profile: originalObject.JobProfile.FormattedName,
        job_description: originalObject.JobDescription,
        start_date: formattedStartDate,
        end_date: formattedEndDate
      };
    });
    setExperienceArray(newArray);


    // for Education
    const newArray1 = data?.SegregatedQualification.map((originalObject) => {
      let formattedStartDate = '';
      let formattedEndDate = '';

      if (originalObject.StartDate && originalObject.StartDate.trim() !== '') {
        formattedStartDate = dayjs(originalObject.StartDate, 'DD/MM/YYYY').format('YYYY-MM-DD');
      }

      if (originalObject.EndDate && originalObject.EndDate.trim() !== '') {
        formattedEndDate = dayjs(originalObject.EndDate, 'DD/MM/YYYY').format('YYYY-MM-DD');
      }
      const dynamicEducationDegree = originalObject.Degree.DegreeName;
      if (!educationalDegreeOptions.includes(dynamicEducationDegree)) {
        setEducationalDegreeOptions((prevOptions) => [...prevOptions, dynamicEducationDegree]);
      }
      return {
        school_name: originalObject.Institution.Name,
        education_degree: originalObject.Degree.DegreeName,
        education_specialization: originalObject.Degree.Specialization[0],
        start_date: formattedStartDate,
        end_date: formattedEndDate
      };
    });
    setEducationArray(newArray1)

    let dateOfBirthDate = '';

    if (data.DateOfBirth && data.DateOfBirth.trim() !== '') {
      dateOfBirthDate = dayjs(data.DateOfBirth, 'DD/MM/YYYY').format('YYYY-MM-DD');
    }
    setbirthValue(dateOfBirthDate)

    const age = dateOfBirthDate ? dayjs().diff(dayjs(dateOfBirthDate, 'YYYY-MM-DD'), 'year') : '';

    let streetData = data.Address?.[0]?.Street || '';
    if (streetData.length > 100) {
      streetData = streetData.substr(0, 90);
    }

    // Create a new object for dynamic webform data
    const updatedDynamicWebformData = {
      ...newFormData.webform_candidate_data,
    };

    if (Array.isArray(webformData?.data)) {

      webformData.data.forEach((form) => {
        form.form.forEach((secson) => {

          if (!updatedDynamicWebformData[secson.name]) {
            updatedDynamicWebformData[secson.name] = {};
          }

          if (Array.isArray(secson.fields)) {
            secson.fields.forEach((field) => {
              if (secson.name === "Experience") {
                if (!updatedDynamicWebformData[secson.name]) {
                  updatedDynamicWebformData[secson.name] = [];
                }

                if (data.SegregatedExperience && Array.isArray(data.SegregatedExperience)) {
                  const experienceEntries = data.SegregatedExperience.map((exp) => {
                    const formattedStartDate = exp.StartDate
                      ? dayjs(exp.StartDate, 'DD/MM/YYYY').format('YYYY-MM-DD')
                      : '';
                    const formattedEndDate = exp.EndDate
                      ? dayjs(exp.EndDate, 'DD/MM/YYYY').format('YYYY-MM-DD')
                      : '';

                    return {
                      name_of_company: exp.Employer?.EmployerName || '',
                      designation: exp.JobProfile?.FormattedName || '',
                      job_responsibilities: exp?.JobDescription || '',
                      from_date: formattedStartDate,
                      to_date: formattedEndDate,
                    };
                  });

                  // Update both the array state and form data
                  setExperienceArray(experienceEntries);
                  updatedDynamicWebformData[secson.name] = experienceEntries;
                }
              }

              if (secson.name === "Education") {
                if (!updatedDynamicWebformData[secson.name]) {
                  updatedDynamicWebformData[secson.name] = [];
                }

                if (data.SegregatedQualification && Array.isArray(data.SegregatedQualification)) {
                  const educationEntries = data.SegregatedQualification.map((edu) => {
                    const formattedStartDate = edu.StartDate
                      ? dayjs(edu.StartDate, 'DD/MM/YYYY').format('YYYY-MM-DD')
                      : '';
                    const formattedEndDate = edu.EndDate
                      ? dayjs(edu.EndDate, 'DD/MM/YYYY').format('YYYY-MM-DD')
                      : '';

                    return {
                      school_name: edu.Institution?.Name || '',
                      education_degree: edu.Degree?.DegreeName || '',
                      education_specialization: edu.Degree?.Specialization?.[0] || '',
                      start_date: formattedStartDate,
                      end_date: formattedEndDate,
                    };
                  });

                  // Update both the array state and form data
                  setEducationArray(educationEntries);
                  updatedDynamicWebformData[secson.name] = educationEntries;
                }
              }

              if (field.name === "first_name") {
                updatedDynamicWebformData[secson.name][field.name] = data.Name?.FirstName || '';
              } else if (field.name === "middle_name") {
                updatedDynamicWebformData[secson.name][field.name] = data.Name?.MiddleName || '';
              } else if (field.name === "last_name") {
                updatedDynamicWebformData[secson.name][field.name] = data.Name?.LastName || '';
              } else if (field.name === "email") {
                updatedDynamicWebformData[secson.name][field.name] = data.Email[0]?.EmailAddress || '';
              } else if (field.name === "alternate_email") {
                updatedDynamicWebformData[secson.name][field.name] = data.Email[1]?.EmailAddress || '';
              } else if (field.name === "mobile") {
                updatedDynamicWebformData[secson.name][field.name] = data.PhoneNumber[0]?.FormattedNumber || '';
              } else if (field.name === "alternate_mobile") {
                updatedDynamicWebformData[secson.name][field.name] = data.PhoneNumber[1]?.FormattedNumber || '';
              } else if (field.name === "date_of_birth") {
                updatedDynamicWebformData[secson.name][field.name] = data.DateOfBirth || '';
              } else if (field.name === "age") {
                updatedDynamicWebformData[secson.name][field.name] = data.DateOfBirth ? dayjs().diff(dayjs(data.DateOfBirth, 'YYYY-MM-DD'), 'year') : '';
              } else if (field.name === "gender") {
                updatedDynamicWebformData[secson.name][field.name] = data.Gender || '';
              } else if (field.name === "marital_status") {
                updatedDynamicWebformData[secson.name][field.name] = data.MaritalStatus || '';
              } else if (field.name === "exp_years") {
                updatedDynamicWebformData[secson.name][field.name] = data.YearsOfExperience || '';
              } else if (field.name === "highest_qualification") {
                updatedDynamicWebformData[secson.name][field.name] = data.HighestQualification || '';
              } else if (field.name === "current_employer") {
                updatedDynamicWebformData[secson.name][field.name] = data.CurrentEmployer || '';
              } else if (field.name === "current_job_title") {
                updatedDynamicWebformData[secson.name][field.name] = data.CurrentJobTitle || '';
              } else if (field.name === "degrees") {
                updatedDynamicWebformData[secson.name][field.name] = data.ProfessionalDegree || '';
              } else if (field.name === "curriculum_board") {
                updatedDynamicWebformData[secson.name][field.name] = data.CurriculumBoard || '';
              } else if (field.name === "functional_area") {
                updatedDynamicWebformData[secson.name][field.name] = data.FunctionalArea || '';
              } else if (field.name === "notice_period") {
                updatedDynamicWebformData[secson.name][field.name] = data.NoticePeriod || '';
              } else if (field.name === "street") {
                updatedDynamicWebformData[secson.name][field.name] = data.Address?.[0]?.Street || '';
              } else if (field.name === "pincode") {
                updatedDynamicWebformData[secson.name][field.name] = data.Address?.[0]?.ZipCode || '';
              } else if (field.name === "skill") {
                updatedDynamicWebformData[secson.name][field.name] = data.SegregatedSkill.map(skill => skill.Skill) || '';
              } else if (field.name === "headline") {
                updatedDynamicWebformData[secson.name][field.name] = data.JobProfile || '';
              } else if (field.name === "summary") {
                updatedDynamicWebformData[secson.name][field.name] = data.Summary || '';
              } else if (field.name === "current_salary") {
                updatedDynamicWebformData[secson.name][field.name] = data.CurrentSalary?.Amount || '';
              } else if (field.name === "expected_salary") {
                updatedDynamicWebformData[secson.name][field.name] = data.ExpectedSalary?.Amount || '';
              } else if (field.name === "salary_currency") {
                updatedDynamicWebformData[secson.name][field.name] = data.SalaryCurrency || '';
              } else if (field.name === "professional_start_date") {
                updatedDynamicWebformData[secson.name][field.name] = data.ProfessionalStartDate || '';
              } else if (field.name === "professional_end_date") {
                updatedDynamicWebformData[secson.name][field.name] = data.ProfessionalEndDate || '';
              } else if (field.name === "currently_working") {
                updatedDynamicWebformData[secson.name][field.name] = data.CurrentlyWorking || '';
              } else if (field.name === "subjects") {
                updatedDynamicWebformData[secson.name][field.name] = data.Subject || '';
              }
            });
          }
        })
      });
    } else {
      console.log("webformData.data.form is not an array or is undefined.");
    }

    // Country/State/City extracted from resume
    const countryName = data.Address?.[0]?.Country || '';
    const stateName = data.Address?.[0]?.State || '';
    const cityName = data.Address?.[0]?.City || '';

    // Resolve country id from name and update selection (triggers state refetch)
    const countryIdValue = getIdByName(countryData?.countries, countryName);
    setCountryId(countryIdValue);

    // Update the dynamic webform data for country
    if (Array.isArray(webformData?.data)) {
      webformData.data.forEach((form) => {
        if (Array.isArray(form.form)) {
          form.form.forEach((section) => {
            if (!updatedDynamicWebformData[section.name]) {
              updatedDynamicWebformData[section.name] = {};
            }
            if (Array.isArray(section.fields)) {
              section.fields.forEach((field) => {
                const fieldName = field.name?.toLowerCase().replace(/\s+/g, '_');
                if (fieldName === 'country') {
                  if (countryIdValue) {
                    updatedDynamicWebformData[section.name][fieldName] = {
                      id: countryIdValue,
                      name: countryName
                    };
                  } else {
                    // If no ID found, store just the name
                    updatedDynamicWebformData[section.name][fieldName] = countryName;
                  }
                }
              });
            }
          });
        }
      });
    }

    setNewFormData({
      ...newFormData,

      first_name: data?.Name?.FirstName || '',
      middle_name: data?.Name?.MiddleName || '',
      last_name: data?.Name?.LastName || '',
      email: data?.Email[0]?.EmailAddress || '',
      mobile: data?.PhoneNumber[0]?.FormattedNumber || '',
      date_of_birth: dateOfBirthDate,
      age,
      gender: data?.Gender || '',
      marital_status: data?.MaritalStatus || '',
      exp_years: '',
      cur_employer: data?.CurrentEmployer || '',
      current_job_title: '',
      professional_degree: '',
      highest_qualification: dynamicQualification || '',
      curriculum_board: dynamicEducationBoard || '',
      fun_area: dynamicJobRole || '',
      notice_period: dynamicNoticePeriod || '',
      street: streetData || '',
      country: countryIdValue,
      country_name: countryName,
      state: '',
      city: '',
      pincode: data.Address?.[0]?.ZipCode || '',
      skills: extractedSkills || '',
      user_experiences: newArray,
      user_educations: newArray1,
      headline: data.JobProfile,
      summary: data.Summary,
      webform_candidate_data: updatedDynamicWebformData
    });

    // Defer state and city resolution to effects once their lists load
    setPendingStateName(stateName);
    setPendingCityName(cityName);
  };

  // const handleFileChange = (event) => {
  //   const pdfFile = event.target.files[0];
  //   setNewFormData((prevForm) => ({
  //     ...prevForm,
  //     professional_certificate: pdfFile,
  //   }));
  //   // const reader = new FileReader();

  //   // reader.onload = () => {
  //   //   setFile(reader.result);
  //   // };

  //   // reader.readAsArrayBuffer(pdfFile);
  // };

  const handleCoverLetterFileChange = (e) => {
    const file = e.target.files[0];

    setNewFormData((prevForm) => {
      const newFormData = {
        ...prevForm,
        cover_letter: file,
      };
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);
      return newFormData;
    });
  }

  const handleCertificateFileChange = (e) => {
    const file = e.target.files[0];

    setNewFormData((prevForm) => {
      const newFormData = {
        ...prevForm,
        certificate: file,
      };
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);
      return newFormData;
    });
  }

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

  const isValidateCandidate = () => {
    let status = true;
    const Errors = {};


    // const emailRegExp = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    // const phoneRegExp = /^\+?\d{10,14}$/;

    if (!newFormData.resume) {
      status = false;
      showToast('error', 'Please fill Resume');
    }

    Object.keys(required).forEach(section => {
      required[section].forEach(e => {

        if (newFormData.webform_candidate_data[section]) {
          const fieldValue = newFormData.webform_candidate_data[section][e];
          let isEmpty = false;
          if (!Errors[section]) {
            Errors[section] = [];
          }

          // Special handling for country, state, city fields (stored as objects)
          if (['country', 'state', 'city'].includes(e)) {
            isEmpty = !fieldValue || !fieldValue.id || fieldValue.id === '';
          } else {
            // Regular field validation
            isEmpty =
              fieldValue === undefined ||
              fieldValue === null ||
              (typeof fieldValue === 'string' && fieldValue.trim() === '') ||
              (Array.isArray(fieldValue) && fieldValue.length === 0) ||
              (typeof fieldValue === 'object' && !Array.isArray(fieldValue) && Object.keys(fieldValue).length === 0);
          }

          if (isEmpty) {
            status = false;
            const fieldLabel = fieldLabels[section]?.[e] || e.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
            Errors[section].push(e);
            showToast('error', `Please fill ${fieldLabel}`);
          }
        }
        else {
          if (!Errors[section]) {
            Errors[section] = [];
          }
          Errors[section].push(e);
          status = false;
          const fieldLabel = fieldLabels[section]?.[e] || e.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
          showToast('error', `Please fill ${fieldLabel}`);
        }
      })
    });
    setFieldErrors(Errors)
    return status;
  };

  useEffect(() => {
    if (!isCandidateDataUninitialized) {
      getRefetch();
    }
    if (getSkillDataRefetch) getSkillDataRefetch();
    if (getSubjectDataRefetch) getSubjectDataRefetch();
    if (getDesignationDataRefetch) getDesignationDataRefetch();
    if (getDegreeDataRefetch) getDegreeDataRefetch();
  }, [getRefetch, getSkillDataRefetch, getSubjectDataRefetch, getDesignationDataRefetch, getDegreeDataRefetch]);

  // Auto-update pipeline_stage and pipeline_stage_status based on job selection
  useEffect(() => {
    if (newFormData.job && newFormData.job.length > 0 && newFormData.pipeline_stage !== 'Screening') {
      // When job(s) are selected - set to Screening status  
      setNewFormData(prev => ({
        ...prev,
        pipeline_stage: 'Screening',
        pipeline_stage_status: 'Associated'
      }));
    }

    if ((!newFormData.job || newFormData.job.length === 0) && newFormData.pipeline_stage !== 'Applied') {
      // When no job is selected - set to Applied status
      setNewFormData(prev => ({
        ...prev,
        pipeline_stage: 'Applied',
        pipeline_stage_status: 'Applied'
      }));
    }
    const allSections = webformData?.data ? webformData.data.flatMap((module) => module.form || []) : [];
    const experienceSection = allSections.find((section) => section.name === "Experience");
    const educationSection = allSections.find((section) => section.name === "Education");

    if (educationArray.length === 0 && educationSection?.fields) {
      handleEducationAddForm(educationSection.fields);
    }
    if (experienceArray.length === 0 && experienceSection?.fields) {
      handleExperienceAddForm(experienceSection.fields);
    }
  }, [newFormData.job, newFormData.pipeline_stage, webformData?.data, handleExperienceAddForm, handleEducationAddForm]);


  const convertDataToFormData = async (data) => {
    // const bDate = new Date(newFormData.date_of_birth).toISOString().slice(0, 10);
    // const truncatedQualification = newFormData.highest_qualification.substr(0, 90);

    const formData = new FormData();

    // Append the JSON data as a field
    // newFormData.job.forEach((jobId) => {
    //   formData.append('job', jobId);
    // });
    if (Array.isArray(newFormData.job)) {
      newFormData.job.forEach((jobId) => {
        formData.append('job', jobId);
      });
    } else if (newFormData.job) {
      formData.append('job', newFormData.job);
    }
    formData.append('first_name', newFormData.first_name);
    formData.append('middle_name', newFormData.middle_name);
    formData.append('last_name', newFormData.last_name);
    formData.append('mobile', newFormData.mobile);
    formData.append('alternate_mobile', newFormData.alternate_mobile);
    formData.append('email', newFormData.email);
    formData.append('alternate_email', newFormData.alternate_email);
    formData.append('gender', newFormData.gender);
    formData.append('marital_status', newFormData.marital_status);
    formData.append('bachlor_degree', newFormData.bachlor_degree);
    formData.append('professional_degree', newFormData.professional_degree);
    // formData.append('date_of_birth', bDate);
    formData.append('age', newFormData.age);
    formData.append('pincode', newFormData.pincode);
    formData.append('state', newFormData.state);
    formData.append('country', newFormData.country);
    formData.append('city', newFormData.city);
    formData.append('street', newFormData.street);
    formData.append('exp_years', newFormData.exp_years);
    // formData.append('highest_qualification', truncatedQualification);
    formData.append('current_job_title', newFormData.current_job_title);
    formData.append('cur_employer', newFormData.cur_employer);
    formData.append('curriculum_board', newFormData.curriculum_board);
    formData.append('fun_area', newFormData.fun_area);
    formData.append('professional_start_date', newFormData.professional_start_date);
    formData.append('professional_end_date', newFormData.professional_end_date);
    formData.append('currently_working', newFormData.currently_working);
    // formData.append('subjects', JSON.stringify(newFormData.subjects));
    formData.append('notice_period', newFormData.notice_period);
    if (newFormData.skills && newFormData.skills.length > 0) {
      newFormData.skills.forEach(skillId => {
        formData.append('skills', skillId);
      });
    }
    if (newFormData.subjects && newFormData.subjects.length > 0) {
      newFormData.subjects.forEach(subject => {
        if (subject && subject.value) {
          formData.append('subjects', subject.value);
        }
      });
    }
    formData.append('pipeline_stage_status', newFormData.pipeline_stage_status);
    formData.append('pipeline_stage', newFormData.pipeline_stage);
    formData.append('headline', newFormData.headline);
    formData.append('summary', newFormData.summary);
    formData.append('current_salary', newFormData.current_salary);
    formData.append('expected_salary', newFormData.expected_salary);
    formData.append('salary_currency', newFormData.salary_currency);
    // Append files
    formData.append('professional_certificate', newFormData.professional_certificate);
    // formData.append('resume', newFormData.resume);
    // formData.append('cover_letter', newFormData?.cover_letter);
    // formData.append('certificate', newFormData?.certificate);
    if (newFormData?.cover_letter instanceof File) {
      formData.append('cover_letter', newFormData.cover_letter);
    }
    if (newFormData?.certificate instanceof File) {
      formData.append('certificate', newFormData.certificate);
    }
    if (newFormData?.resume instanceof File) {
      formData.append('resume', newFormData.resume);
    }
    formData.append('user_experiences', JSON.stringify(newFormData.user_experiences));
    formData.append('user_educations', JSON.stringify(newFormData.user_educations));
    formData.append('webform_candidate_data', JSON.stringify(newFormData.webform_candidate_data));
    await AddCandidate(formData);
  };


  const convertEditDataToFormData = async (data) => {
    const formData = new FormData();
    const truncatedQualification = newFormData.highest_qualification.substr(0, 90);

    // if (newFormData?.job?.length === 0) {
    //   throw new Error("Job field cannot be empty");
    // }
    // newFormData.job.forEach((jobId) => {
    //   formData.append('job', jobId);
    // });
    formData.append('first_name', newFormData.first_name);
    formData.append('middle_name', newFormData.middle_name);
    formData.append('last_name', newFormData.last_name);
    formData.append('mobile', newFormData.mobile);
    formData.append('alternate_mobile', newFormData.alternate_mobile);
    formData.append('email', newFormData.email);
    formData.append('alternate_email', newFormData.alternate_email);
    formData.append('gender', newFormData.gender);
    formData.append('marital_status', newFormData.marital_status);
    formData.append('bachlor_degree', newFormData.bachlor_degree);
    formData.append('professional_degree', newFormData.professional_degree);
    formData.append('date_of_birth', newFormData.date_of_birth);
    formData.append('age', newFormData.age);
    formData.append('pincode', newFormData.pincode);
    formData.append('state', newFormData.state);
    formData.append('country', newFormData.country);
    formData.append('city', newFormData.city);
    formData.append('street', newFormData.street);
    formData.append('exp_years', newFormData.exp_years);
    formData.append('highest_qualification', truncatedQualification);
    formData.append('current_job_title', newFormData.current_job_title);
    formData.append('cur_employer', newFormData.cur_employer);
    formData.append('curriculum_board', newFormData.curriculum_board);
    formData.append('fun_area', newFormData.fun_area);
    formData.append('professional_start_date', newFormData.professional_start_date);
    formData.append('professional_end_date', newFormData.professional_end_date);
    formData.append('currently_working', newFormData.currently_working);
    // formData.append('subjects', JSON.stringify(newFormData.subjects));
    formData.append('notice_period', newFormData.notice_period);
    formData.append('pipeline_stage_status', newFormData.pipeline_stage_status);
    formData.append('pipeline_stage', newFormData.pipeline_stage);
    formData.append('headline', newFormData.headline);
    formData.append('summary', newFormData.summary);
    formData.append('current_salary', newFormData.current_salary);
    formData.append('expected_salary', newFormData.expected_salary);
    formData.append('salary_currency', newFormData.salary_currency);
    // Append files
    formData.append('professional_certificate', newFormData.professional_certificate);
    // formData.append('resume', newFormData.resume);
    // formData.append('cover_letter', newFormData?.cover_letter);
    // formData.append('certificate', newFormData?.certificate);
    if (newFormData?.cover_letter instanceof File) {
      formData.append('cover_letter', newFormData.cover_letter);
    }
    if (newFormData?.certificate instanceof File) {
      formData.append('certificate', newFormData.certificate);
    }
    // if (newFormData?.professional_certificate instanceof File) {
    //   formData.append('professional_certificate', newFormData.professional_certificate);
    // }
    if (newFormData.skills && newFormData.skills.length > 0) {
      newFormData.skills.forEach(skillId => {
        formData.append('skills', skillId);
      });
    }
    if (newFormData.subjects && newFormData.subjects.length > 0) {
      newFormData.subjects.forEach(subject => {
        if (subject && subject.value) {
          formData.append('subjects', subject.value);
        }
      });
    }
    formData.append('user_experiences', JSON.stringify(newFormData.user_experiences));
    formData.append('user_educations', JSON.stringify(newFormData.user_educations));
    formData.append('webform_candidate_data', JSON.stringify(newFormData.webform_candidate_data));

    return formData
  };
  const hasFieldError = (fieldName, sectionName) => {
    // Add defensive check for fieldErrors
    if (!FieldErrors || typeof FieldErrors !== 'object') {
      return false;
    }
    const transformedFieldName = fieldName.toLowerCase().replace(/\s+/g, '_');
    return FieldErrors[sectionName]?.includes(transformedFieldName) || false;
  };

  const handleFormChange = (index, fieldName, value, sectionName) => {
    if (sectionName === 'Experience') {
      const updatedArray = [...experienceArray];
      updatedArray[index] = {
        ...updatedArray[index],
        [fieldName]: value
      };
      setExperienceArray(updatedArray);
      
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);

    } else if (sectionName === 'Education') {
      const updatedArray = [...educationArray];
      updatedArray[index] = {
        ...updatedArray[index],
        [fieldName]: value
      };
      setEducationArray(updatedArray);
      
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(newFormData, initialFormData));
      }, 0);

    }
  };

  useEffect(() => {
    setNewFormData(prev => ({
      ...prev,
      webform_candidate_data: {
        ...prev.webform_candidate_data,
        Education: educationArray
      }
    }));
    setNewFormData(prev => ({
      ...prev,
      webform_candidate_data: {
        ...prev.webform_candidate_data,
        Experience: experienceArray
      }
    }));
  }, [educationArray, experienceArray]);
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
  const handleChangenewFormData = (name, value, sectionName = null, key = null) => {
    // normalize the incoming field name
    const fieldName = name.toLowerCase().replace(/\s+/g, '_');

    updateField(fieldName, sectionName)
    setNewFormData(prev => {
      // 1) start with your previous state, updating any top‑level keys you also need
      const next = {
        ...prev,
        [fieldName]: value
      };

      // 2) if this belongs to a dynamic section, update that too
      if (sectionName) {
        // clone existing webform data
        const dd = { ...(prev.webform_candidate_data || {}) };
        // ensure this section object exists
        const sectionObj = { ...(dd[sectionName] || {}) };

        // for country, state, city store {id, name}, otherwise scalar
        if (['country', 'state', 'city'].includes(fieldName)) {
          sectionObj[fieldName] = { id: value, name: key };
        } else if (fieldName === 'date_of_birth') {
          sectionObj[fieldName] = value;
          sectionObj.age = value ? dayjs().diff(dayjs(value), 'year') : '';
        } else if (fieldName === 'currently_working') {
          sectionObj[fieldName] = value;
          setIsCurrentlyWorking(value);
        } else {
          sectionObj[fieldName] = value;
        }

        // re‐assign the section and put back into next.webform_candidate_data
        dd[sectionName] = sectionObj;
        next.webform_candidate_data = dd;
      }
      
      // Check for changes after updating
      setTimeout(() => {
        setHasFormChanges(checkFormChanges(next, initialFormData));
      }, 0);
      
      return next;
    });
  };

  // Add this useEffect to log changes and ensure updates
  // useEffect(() => {
  //   console.log('newFormData updated:', newFormData);
  // }, [newFormData]);

  const handleSubmit = async () => {
    console.log(FieldErrors);
    if (editCandidateId) {
      setIsUpdate(true);
    }

    if (!isValidateCandidate()) {
      showToast('error', 'Please fill all required fields correctly.');
      return;
    }

    if (editCandidateId) {
      handleUpdateCandidate();
    } else {
      convertDataToFormData(newFormData);
    }
  };

  const handleUpdateCandidate = async () => {
    const formData = await convertEditDataToFormData(newFormData);

    updateCandidate({ data: formData, id: editCandidateId })
      .unwrap()
      .then(response => {
        showToast('success', 'Candidate updated successfully');
        setIsUpdate(false);
        navigate(-1);
      })
      .catch(error => {
        console.error('PUT request failed:', error);
        showToast('error', 'Error updating candidate');
      });
  };
  // function handleSubject(e) {
  //   if (e.target.value === "Other") {
  //     setShowTextField(true);
  //   }
  //   let selectedSubjects = [...newFormData.subjects];
  //   if (e.target.checked) {
  //     selectedSubjects.push(e.target.value);
  //   } else {
  //     selectedSubjects = selectedSubjects.filter((item) => item !== e.target.value);
  //   }
  //   handleChangenewFormData('subjects', selectedSubjects);
  // }

  // function handleCertificates(e) {
  //   const selectedCerti = [...newFormData.professional_certificate];
  //   const { name, value } = e.target;
  //   setNewFormData({
  //     ...newFormData,
  //     [name]: value,
  //   });
  //   handleChangenewFormData('professional_certificate');
  // }

  const extractFileName = (url) => {
    if (typeof url === 'string') {
      const parts = url.split('/');
      return parts[parts.length - 1];
    }
    // Handle the case where url is not a string (e.g., null, undefined, or another type)
    // You can return a default value or handle it according to your requirements.
    return null; // or throw an error, return an empty string, etc.
  };

  const data = webformData?.data;

  const flattenData = {};

  // Use Object.entries to iterate over the data object
  if (data) {
    // Assuming data is an array of modules
    data.forEach(module => {
      module.form.forEach(section => {
        section.fields.forEach(field => {
          // flattenData[field.name] = ''; // Initialize with empty string or existing value
        });
      });
    });
  }

  if (isCandidateDataLoading || isWebformLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (

    <Box style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap' }}>
      <Backdrop
        sx={{
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: 'rgba(0, 0, 0, 0.85)'
        }}
        open={isLoading}
      >
        <Box sx={{
          width: 450,
          textAlign: 'center',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderRadius: 4,
          padding: 5,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.3)'
        }}>
          <Typography variant="h4" sx={{ mb: 3, color: '#1976d2', fontWeight: 'bold', backgroundColor: 'transparent !important' }}>
            Processing Resume...
          </Typography>
          <Typography variant="h3" sx={{ mb: 3, color: '#1976d2', fontWeight: 'bold', backgroundColor: 'transparent !important' }}>
            {progress}%
          </Typography>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 16,
              borderRadius: 8,
              backgroundColor: '#e3f2fd',
              '& .MuiLinearProgress-bar': {
                borderRadius: 8,
                backgroundColor: '#1976d2',
                boxShadow: '0 0 20px rgba(25, 118, 210, 0.4)'
              }
            }}
          />
          <Typography variant="body1" sx={{ mt: 3, color: '#666', fontWeight: 500, backgroundColor: 'transparent !important' }}>
            Please wait while we extract information from your resume
          </Typography>
        </Box>
      </Backdrop>
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ marginTop: 1, width: { md: "80%" } }}>
        <Grid item xs={12} md={8}>
          <div
            className="backbutton tt-back"
            onClick={handleCancel}
            style={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              justifyContent: "flex-start"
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
              {editCandidateId ? 'Update' : 'Create'} Candidate
            </Typography>
          </div>
        </Grid>

      </Grid>
      <Card sx={{ marginTop: '1%', padding: '10px', marginBottom: '100px', width: "80%" }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography
              variant="h5"
              sx={{
                width: '300px',
                // marginBottom: '2%',
                marginLeft: '6%',
                marginTop: '3%',
                backgroundColor: 'transparent !important'
              }}
            >
              Resume
            </Typography>
            <Box component="hr" sx={{ marginBottom: { xs: '10%', sm: '10%', md: '4%' }, marginLeft: '6%', width: '88%' }} />

            <Grid
              container
              spacing={2}
              sx={{
                marginLeft: "auto",
                marginRight: "auto",
                maxWidth: isMobile ? "80%" : "60%",
              }}
            >
              {/* <Grid item>
                  <InputLabel>Resume</InputLabel>
                </Grid> */}
              {/* <Grid item xs={12} sm={6} sx={{ marginTop: 1 }} md={4}>
                  <Input
                    type="file"
                    sx={{ width: '100%' }}
                    required
                    accept=".pdf,.doc,.docx"
                    aria-describedby="my-helper-text"
                    id="upload-resume"
                    label="Upload Resume"
                    variant="standard"
                    onChange={handleFileChanges}
                  />
                </Grid> */}
              <Box
                sx={{
                  width: "95%",
                  border: "2px dashed #d3d3d3",
                  borderRadius: 3,
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "0.3s",
                  "&:hover": {
                    borderColor: "#7C3AED", // purple hover like your design
                  },
                }}
              >
                <input
                  accept=".pdf,.doc,.docx"
                  id="resume-upload"
                  type="file"
                  style={{ display: "none" }}
                  onChange={handleFileChanges}
                />

                <label htmlFor="resume-upload" style={{ cursor: "pointer" }}>
                  <Box display="flex" flexDirection="column" alignItems="center">
                    <CloudUpload sx={{ fontSize: 50, color: "gray" }} />
                    {resume ? (
                      <Typography variant="body1" sx={{ mt: 1, fontWeight: 500 }}>
                        {resume.name}
                      </Typography>
                    ) : (
                      <>
                        <Typography variant="body1" color="textSecondary">
                          Click to upload
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          PDF, DOC, DOCX
                        </Typography>
                      </>
                    )}
                  </Box>
                </label>
              </Box>
              {/* <Grid item>
              <Button variant="contained" size="small" disabled={!resume} onClick={handleUpload}>
                Upload Resume
              </Button>
            </Grid> */}
              {newFormData.resume && typeof newFormData.resume === 'string' && (
                <>
                  <Grid item>
                    <a href={newFormData.resume} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                      <Button variant="contained" size="small">
                        View Current Resume
                      </Button>
                    </a>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ marginTop: 1 }} md={4}>
                    <TextField
                      sx={{ width: '100%' }}
                      variant="standard"
                      value={extractFileName(newFormData.resume)}
                      InputProps={{ readOnly: true }}
                    />
                  </Grid>
                </>
              )}
            </Grid>
          </Grid>
        </Grid>

        <Grid container spacing={2} display={fieldHidden}>
          {Array.isArray(data) &&
            data.map((module) =>
              module.form.map((section) => {
                if (section.name === "Experience" || section.name === "Education") {
                  return (
                    <Grid item xs={12} key={section.id}>
                      <Grid display="flex" justifyContent="space-between">
                        <Typography
                          variant="h5"
                          sx={{
                            width: '300px',
                            // marginBottom: '2%',
                            marginLeft: '6%',
                            marginTop: '2%',
                            backgroundColor: 'transparent !important'
                          }}
                        >
                          {section.label}
                        </Typography>
                        
                      </Grid>
                      <hr style={{ marginBottom: '4%', marginLeft: '6%', width: "88%" }} />

                      {/* render one sub-form per entry */}
                      {(section.name === "Experience" ? experienceArray : educationArray).map((entry, idx) => (
                        <Grid
                          container
                          spacing={2}
                          key={idx}
                          sx={{
                            p: 2,
                            // mb: 2,
                            marginLeft: 'auto',
                            marginRight: 'auto',
                            maxWidth: isMobile ? '80%' : '86%',
                            display: 'flex',
                            flexDirection: 'column',
                            flexWrap: 'wrap',
                            background: "rgb(249 250 252)",
                            marginBottom: '6%',
                            borderRadius: "16px"
                          }}
                        >
                          <Grid style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h6" sx={{ backgroundColor: "transparent !important" }}>
                              {section.name === "Experience" ? `Experience ${idx + 1}` : `Education ${idx + 1}`}
                            </Typography>
                            <CustomTooltip text={`Remove ${section.name}`} >
                              <Button
                                sx={{
                                  gap: 1,
                                  backgroundColor: 'transparent',
                                  '&:hover': {
                                    backgroundColor: 'transparent',
                                    '& .delete-icon': { color: 'error.main' }
                                  }
                                }}
                                onClick={() => {
                                  if (section.name === "Experience") {
                                    handleExperienceRemoveForm(section.name === "Experience" ? idx : ``);
                                  } else {
                                    handleEducationRemoveForm(section.name === "Education" ? idx : ``);
                                  }
                                }}
                              >
                                <Iconify 
                                  icon="eva:trash-2-outline" 
                                  width={24} 
                                  height={24} 
                                  className="delete-icon"
                                  sx={{ color: '#808080' }} 
                                />
                              </Button>
                            </CustomTooltip>
                          </Grid>
                          <Grid style={{ display: 'flex', flexWrap: 'wrap' }}>
                            {Array.isArray(section.fields) && section.fields.map((field) => {
                              const fieldName = field?.name ? field.name.toLowerCase().replace(/\s+/g, '_') : '';
                              const value = section.name === 'Experience'
                                ? (experienceArray[idx]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || '')
                                : (educationArray[idx]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || '');

                              return (
                                <Grid item xs={12} sm={6} sx={{ marginTop: 1 }} key={field.id}>
                                  {field.type === 'Single Line' && (
                                    <TextField
                                      sx={{ width: '90%' }}
                                      required={field.required}
                                      fullWidth
                                      variant="outlined"
                                      label={field.label}
                                      name={field.name} // Direct use of field.name for consistency
                                      value={value}
                                      onChange={(e) =>
                                        handleFormChange(
                                          idx,
                                          field.name.toLowerCase().replace(/\s+/g, '_'),
                                          e.target.value,
                                          section.name
                                        )
                                      }
                                      error={hasFieldError(field.name, section.name)}
                                      helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                    />
                                  )}
                                  {field.type === 'Multi-Line' && (
                                    <TextField
                                      sx={{ width: '90%' }}
                                      required={field.required}
                                      fullWidth
                                      variant="outlined"
                                      label={field.label}
                                      name={field.name} // Direct use of field.name for consistency
                                      multiline
                                      rows={4}
                                      value={value}
                                      onChange={(e) =>
                                        handleFormChange(
                                          idx,
                                          field.name.toLowerCase().replace(/\s+/g, '_'),
                                          e.target.value,
                                          section.name
                                        )
                                      }
                                      error={hasFieldError(field.name, section.name)}
                                      helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                    />
                                  )}
                                  {field.type === 'Date' && (
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                      <DesktopDatePicker
                                        label={field.label}
                                        inputFormat="YYYY-MM-DD"
                                        value={value ? dayjs(value) : null}
                                        onChange={(newValue) =>
                                          handleFormChange(
                                            idx,
                                            field.name.toLowerCase().replace(/\s+/g, '_'),
                                            newValue ? newValue.format('YYYY-MM-DD') : '',
                                            section.name
                                          )
                                        }
                                        renderInput={(params) => <TextField {...params} sx={{ width: '90%' }} variant="outlined" required={field.required}
                                          error={hasFieldError(field.name, section.name)}
                                          helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                        />}
                                      />
                                    </LocalizationProvider>
                                  )}
                                </Grid>
                              );
                            })}
                          </Grid>
                        </Grid>
                      ))}
                      <Grid
                          sx={{
                            marginLeft: 'auto',
                            marginRight: 'auto',
                            maxWidth: isMobile ? '80%' : '85%',
                            display:"flex",
                            justifyContent:"flex-end"
                          }}
                        >
                      <Button
                          variant="outlined"
                          startIcon={<Add />}
                          size={isMobile ? "small" : "medium"}
                          sx={{
                            borderColor: '#1976d2',
                            color: '#1976d2',
                            fontSize: isMobile ? '0.75rem' : '0.875rem',
                            padding: isMobile ? '6px 12px' : '8px 16px',
                            // marginRight: '6%',
                            marginTop: '10px',
                            '&:hover': {
                              borderColor: '#115293',
                              backgroundColor: 'rgba(25, 118, 210, 0.04)'
                            }
                          }}
                          onClick={() => {
                            if (section.name === "Experience") {
                              handleExperienceAddForm(section.fields);
                            } else {
                              handleEducationAddForm(section.fields);
                            }
                          }}
                        >
                          Add {section.name}
                        </Button>
                      </Grid>
                    </Grid>
                  );
                }

                // Render all other sections
                return (
                  <Grid item xs={12} key={section.id}>
                    <Typography
                      variant="h5"
                      sx={{
                        width: "300px",
                        // marginBottom: "2%",
                        marginLeft: "6%",
                        marginTop: "2%",
                        backgroundColor: "transparent !important",
                      }}
                    >
                      {section.label}
                    </Typography>
                    <hr style={{ marginBottom: '4%', marginLeft: '6%', width: "88%" }} />
                    <Grid
                      container
                      spacing={2}
                      sx={{
                        marginLeft: "auto",
                        marginRight: "auto",
                        maxWidth: isMobile ? "80%" : "86%",
                      }}
                    >
                      {section.fields.map((field) => (
                        <Grid item xs={12} sm={6} sx={{ marginTop: 1 }} key={field.id}>
                          {field.type === "Single Line" && (
                            <TextField
                              sx={{ width: "90%" }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              name={field.label.toLowerCase().replace(/\s+/g, '_')}
                              error={hasFieldError(field.name, section.name)}
                              helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                              value={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                              onChange={(e) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                            />
                          )}
                          {field.type === "Multi-Line" && (
                            <TextField
                              sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              multiline
                              rows={4}
                              name={field.label.toLowerCase().replace(/\s+/g, '_')}
                              value={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                              onChange={(e) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                              error={hasFieldError(field.name, section.name)}
                              helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                            />
                          )}
                          {field.type === "Email" && (
                            <TextField
                              sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              type="email"
                              name={field.label.toLowerCase().replace(/\s+/g, '_')}
                              value={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                              onChange={(e) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                              error={hasFieldError(field.name, section.name)}
                              helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                            />
                          )}
                          {field.type === "Phone" && (
                            <FormControl variant="outlined" sx={{ width: '90%' }} error={hasFieldError(field.name, section.name)}>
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
                                onChange={(value) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), value, section.name)}
                                error={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                inputStyle={{
                                  width: '100%',
                                  height: '32px',
                                  fontSize: '16px',
                                  borderTop: 'none',
                                  borderLeft: 'none',
                                  borderRight: 'none',
                                  borderBottom: hasFieldError(field.name, section.name) ? '1px solid rgba(255, 0, 0, 0.42)' : '1px solid rgba(0, 0, 0, 0.42)',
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
                                  onBlur: () => handleFieldTouch(field.name.toLowerCase().replace(/\s+/g, '_'))
                                }}
                                value={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                              />
                              {hasFieldError(field.name, section.name) && (
                                <FormHelperText>{`${field.label} is required`}</FormHelperText>
                              )}
                            </FormControl>
                          )}
                          {field.type === "Date" && (
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              <DesktopDatePicker
                                sx={{ width: '90%' }}
                                disableFuture
                                maxDate={field.name === 'date_of_birth' ? dayjs().subtract(20, 'year') : null}
                                defaultCalendarMonth={field.name === 'date_of_birth' ? dayjs().subtract(20, 'year') : dayjs()}
                                label={field.label}
                                inputFormat="YYYY-MM-DD"
                                value={
                                  newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')]
                                    ? dayjs(newFormData.webform_candidate_data[section.name][field.name.toLowerCase().replace(/\s+/g, '_')])
                                    : null
                                }
                                onChange={(newValue) => {
                                  const formattedDate = newValue ? newValue.format('YYYY-MM-DD') : '';
                                  handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), formattedDate, section.name);
                                }}
                                error={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                renderInput={(params) => <TextField {...params} sx={{ width: "90%" }} required={field.required}
                                  error={hasFieldError(field.name, section.name)}
                                  helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''} />}
                                disabled={field.name === 'professional_end_date' && isCurrentlyWorking}
                              />
                            </LocalizationProvider>
                          )}
                          {field.type === "Number" && (
                            <TextField
                              sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              type="text"
                              inputProps={{
                                inputMode: 'numeric',
                                pattern: '[0-9]*',
                                onInput: (e) => {
                                  e.target.value = e.target.value.replace(/[^0-9]/g, '');
                                }
                              }}
                              name={field.label.toLowerCase().replace(/\s+/g, '_')}
                              value={newFormData.webform_candidate_data?.[section.name]?.[field.name?.toLowerCase().replace(/\s+/g, '_')] || ''}
                              onChange={(e) => {
                                // Only update if the value is a number or empty
                                if (e.target.value === '' || !Number.isNaN(Number(e.target.value))) {
                                  handleChangenewFormData(
                                    field.name.toLowerCase().replace(/\s+/g, '_'), 
                                    e.target.value, 
                                    section.name
                                  );
                                }
                              }}
                              error={hasFieldError(field.name, section.name)}
                              helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                            />
                          )}
                          {field.type === "Checkbox" && (
                            <FormControl error={hasFieldError(field.name, section.name)}>
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || false}
                                    onChange={(e) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.checked, section.name)}
                                  />
                                }
                                label={field.label}
                              />
                              {hasFieldError(field.name, section.name) && (
                                <FormHelperText>{`${field.label} is required`}</FormHelperText>
                              )}
                            </FormControl>
                          )}
                          {field.type === "Pick List" && (
                            <Autocomplete
                              sx={{ width: '90%' }}
                              options={(() => {
                                if (field.name && field.name.includes("current_job_title") && designationData?.data) {
                                  return designationData.data.map((o) => ({ label: o.name, value: o.id }));
                                }
                                if (field.name && field.name.includes("job") && jobData) {
                                  return jobData.map((job) => ({
                                    label: job.dynamic_job_data?.['Create Job']?.title || job.title || 'N/A',
                                    value: job.id,
                                  }));
                                }
                                if (field.name && field.name.includes("skill") && skillData?.data) {
                                  return skillData.data.map((o) => ({ label: o.name, value: o.name }));
                                }
                                if (field.name && field.name.includes("degree") && degreeData?.data) {
                                  return degreeData.data.map((o) => ({ label: o.name, value: o.name }));
                                }
                                if (field.name && [
                                  'highest_qualification',
                                  'curriculum_board',
                                  'functional_area'
                                ].includes(field.name.toLowerCase().replace(/\s+/g, '_')) && field.options) {
                                  return (field.options || []).map((o) => ({ label: o, value: o }));
                                }
                                if (field.name && field.name.includes("currency") && currencyList) {
                                  return currencyList.map((o) => ({ label: `${o.name} (${o.code})`, value: o.name }));
                                }
                                if (field.name && field.name.includes("country") && countryData?.countries) {
                                  return countryData.countries.map((o) => ({ label: o.name, value: o.id }));
                                }
                                if (field.name && field.name.includes("state") && stateData?.states) {
                                  return stateData.states.map((o) => ({ label: o.name, value: o.id }));
                                }
                                if (field.name && field.name.includes("city") && cityData?.cities) {
                                  return cityData.cities.map((o) => ({ label: o.name, value: o.id }));
                                }
                                if (field.name && field.name.includes("subject") && subjectData?.data) {
                                  return subjectData.data.map((o) => ({ label: o.name, value: o.name }));
                                }
                                return (field.options || []).map((o) => ({ label: o, value: o }));
                              })()}
                              getOptionLabel={(option) => typeof option === 'string' ? option : (option?.label || '')}
                              isOptionEqualToValue={(option, value) => option.value === value.value}
                              value={(() => {
                                if (field.name && [
                                  'highest_qualification',
                                  'curriculum_board',
                                  'functional_area'
                                ].includes(field.name.toLowerCase().replace(/\s+/g, '_'))) {
                                  const current = newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || '';
                                  const opts = (field.options || []).map((o) => ({ label: o, value: o }));
                                  return opts.find((o) => o.value === current) || (current ? { label: current, value: current } : null);
                                }
                                const current = ['country', 'state', 'city'].includes(field.name.toLowerCase().replace(/\s+/g, '_'))
                                  ? newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')]?.id || ''
                                  : newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || '';
                                const opts = (() => {
                                  if (field.name && field.name.includes("current_job_title") && designationData?.data) return designationData.data.map((o) => ({ label: o.name, value: o.id }));
                                  if (field.name && field.name.includes("job") && jobData) return jobData.map((job) => ({ label: job.dynamic_job_data?.['Create Job']?.title || job.title || 'N/A', value: job.id }));
                                  if (field.name && field.name.includes("skill") && skillData?.data) return skillData.data.map((o) => ({ label: o.name, value: o.name }));
                                  if (field.name && field.name.includes("degree") && degreeData?.data) return degreeData.data.map((o) => ({ label: o.name, value: o.name }));
                                  if (field.name && field.name.includes("currency") && currencyList) return currencyList.map((o) => ({ label: `${o.name} (${o.code})`, value: o.name }));
                                  if (field.name && field.name.includes("country") && countryData?.countries) return countryData.countries.map((o) => ({ label: o.name, value: o.id }));
                                  if (field.name && field.name.includes("state") && stateData?.states) return stateData.states.map((o) => ({ label: o.name, value: o.id }));
                                  if (field.name && field.name.includes("city") && cityData?.cities) return cityData.cities.map((o) => ({ label: o.name, value: o.id }));
                                  if (field.name && field.name.includes("subject") && subjectData?.data) return subjectData.data.map((o) => ({ label: o.name, value: o.name }));
                                  return (field.options || []).map((o) => ({ label: o, value: o }));
                                })();
                                return opts.find((o) => o.value === current) || null;
                              })()}
                              onChange={(e, newOption) => {
                                if (field.name && [
                                  'highest_qualification',
                                  'curriculum_board',
                                  'functional_area'
                                ].includes(field.name.toLowerCase().replace(/\s+/g, '_'))) {
                                  let selectedValue = '';
                                  let selectedLabel = '';
                                  if (typeof newOption === 'string') {
                                    selectedValue = newOption;
                                    selectedLabel = newOption;
                                  } else if (newOption) {
                                    selectedValue = newOption.value;
                                    selectedLabel = newOption.label;
                                  }
                                  handleChangenewFormData(
                                    field.name.toLowerCase().replace(/\s+/g, '_'),
                                    selectedValue,
                                    section.name,
                                    selectedLabel
                                  );
                                } else {
                                  const selectedValue = newOption?.value || '';
                                  const selectedLabel = newOption?.label || '';
                                  handleChangenewFormData(
                                    field.name.toLowerCase().replace(/\s+/g, '_'),
                                    selectedValue,
                                    section.name,
                                    selectedLabel
                                  );
                                  if (field?.name?.includes('country')) {
                                    setCountryId(selectedValue);
                                    handleChangenewFormData('state', '', section.name, '');
                                    handleChangenewFormData('city', '', section.name, '');
                                  }
                                  if (field?.name?.includes('state')) {
                                    setStateId(selectedValue);
                                    handleChangenewFormData('city', '', section.name, '');
                                  }
                                }
                              }}
                              renderInput={(params) => (
                                <TextField {...params} label={field.label}
                                  placeholder={`Select ${field.label}`}
                                  required={field.required}
                                  error={hasFieldError(field.name, section.name)}
                                  helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                />
                              )}
                              {...(field.name && [
                                'highest_qualification',
                                'curriculum_board',
                                'functional_area'
                              ].includes(field.name.toLowerCase().replace(/\s+/g, '_')) ? { freeSolo: true } : {})}
                            />
                          )}
                          {field.type === "Multi Select" && (
                            <Autocomplete
                              multiple
                              sx={{ width: '90%' }}
                              id={`select-${field.id}`}
                              options={
                                (() => {
                                  if (field.name && field.name.includes("job") && jobData) {
                                    return jobData.map((job) => ({
                                      label: job.dynamic_job_data?.['Create Job']?.title || job.title || 'N/A',
                                      value: job.id,
                                    }));
                                  }
                                  if (field.name && field.name.includes("subject") && subjectData?.data) {
                                    return subjectData.data.map((option) => ({
                                      label: option.name,
                                      value: option.name,
                                    }));
                                  }
                                  return field.options?.map((option) => ({
                                    label: option,
                                    value: option,
                                  })) || [];
                                })()
                              }
                              value={
                                (() => {
                                  // Special handling for job field
                                  if (field.name === "job") {
                                    const selectedIds = newFormData.job || [];
                                    const options = jobData?.map((job) => ({
                                      label: job.dynamic_job_data?.['Create Job']?.title || job.title || 'N/A',
                                      value: job.id,
                                    })) || [];
                                    return options.filter(option => selectedIds.includes(option.value));
                                  }
                                  // Default behavior for other fields
                                  const selectedValues = newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || [];
                                  const options = (() => {
                                    if (field.name && field.name.includes("subject") && subjectData?.data) {
                                      return subjectData.data.map((option) => ({
                                        label: option.name,
                                        value: option.name,
                                      }));
                                    }
                                    return field.options?.map((option) => ({
                                      label: option,
                                      value: option,
                                    })) || [];
                                  })();
                                  return options.filter(option => selectedValues.includes(option.value));
                                })()
                              }
                              onChange={(event, newValue) => {
                                const selectedValues = newValue.map(item => item.value).filter(val => val !== '');

                                handleChangenewFormData(
                                  field.name.toLowerCase().replace(/\s+/g, '_'),
                                  selectedValues,
                                  section.name
                                );
                              }}
                              getOptionLabel={(option) => option?.label || ""}
                              isOptionEqualToValue={(option, value) => option.value === value.value}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label={field.label}
                                  placeholder={`Select ${field.label}`}
                                  required={field.required}
                                  error={hasFieldError(field.name, section.name)}
                                  helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                />
                              )}
                              noOptionsText="No options available"
                            />
                          )}
                          {field.type === "Tags" && (
                            <FormControl variant="outlined" sx={{ width: '90%' }} required={field.required}>
                              <AntSelect
                                className={`${hasFieldError(field.name, section.name) ? 'custom-placeholder-color error-placeholder' : 'custom-placeholder-color'} tags-select`}
                                mode="tags"
                                style={{
                                  width: '100%',
                                  height: 55,
                                  border: hasFieldError(field.name, section.name) ? '1px solid #FF4842' : undefined,
                                  borderRadius: 8,
                                }}
                                placeholder={field.required ? `${field.label} *` : field.label}
                                labelId={`select-${field.id}`}
                                value={
                                  newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || []
                                }
                                onChange={(value) => {
                                  handleChangenewFormData(
                                    field.name.toLowerCase().replace(/\s+/g, '_'),
                                    value, section.name
                                  );
                                }}
                                status={hasFieldError(field.name, section.name)}
                                helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                                options={(() => {
                                  // Determine which data source to use based on field name
                                  if (field.name?.includes('skill') && skillData?.data) {
                                    return skillData.data.map(option => ({
                                      label: option.name,
                                      value: option.name
                                    }));
                                  }
                                  // Default to field options if specified
                                  return field.options?.map(option => ({
                                    label: option,
                                    value: option
                                  })) || [];
                                })()}
                                tokenSeparators={[',']}
                                allowClear
                                showSearch
                                menuItemSelectedIcon={(
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                                    <CheckOutlined style={{ color: '#1677ff' }} />
                                    <CloseOutlined style={{ color: '#1677ff' }} />
                                  </span>
                                )}
                                filterOption={(input, option) =>
                                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                }
                              />
                              {hasFieldError(field.name, section.name) && (
                                <Typography variant="caption" sx={{ color: '#FF4842', fontSize: '12px', mt: '3px', mr: '14px', ml: '14px' }}>
                                  {field.label} is required
                                </Typography>
                              )}
                            </FormControl>
                          )}
                          {field.type === "Currency" && (
                            <TextField
                              sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              // type="text"
                              name={field.label.toLowerCase().replace(/\s+/g, '_')}
                              value={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                              onChange={(e) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                              error={hasFieldError(field.name, section.name)}
                              helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                            />
                          )}
                          {field.type === "Percent" && (
                            <TextField
                              sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              type="number"
                              name={field.name.toLowerCase().replace(/\s+/g, '_')} // Convert label to a valid name
                              value={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                              onChange={(e) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                              error={hasFieldError(field.name, section.name)}
                              helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                            />
                          )}
                          {field.type === "URL" && (
                            <TextField
                              sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              type="url"
                              name={field.label.toLowerCase().replace(/\s+/g, '_')} // Convert label to a valid name
                              value={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                              onChange={(e) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                              error={hasFieldError(field.name, section.name)}
                              helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                            />
                          )}
                          {field.type === "Lookup" && (
                            <TextField
                              sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              name={field.label.toLowerCase().replace(/\s+/g, '_')} // Convert label to a valid name
                              value={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                              onChange={(e) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                              error={hasFieldError(field.name, section.name)}
                              helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                            />
                          )}
                          {field.type === "Formula" && (
                            <TextField
                              sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              name={field.label.toLowerCase().replace(/\s+/g, '_')} // Convert label to a valid name
                              value={newFormData.webform_candidate_data?.[section.name]?.[field.name.toLowerCase().replace(/\s+/g, '_')] || ''}
                              onChange={(e) => handleChangenewFormData(field.name.toLowerCase().replace(/\s+/g, '_'), e.target.value, section.name)}
                              error={hasFieldError(field.name, section.name)}
                              helperText={hasFieldError(field.name, section.name) ? `${field.label} is required` : ''}
                            />
                          )}
                        </Grid>
                      ))}
                    </Grid>
                  </Grid>
                );
              })
            )}
        </Grid>

        <Grid item xs={12} display={fieldHidden} sx={{ marginBottom: 5 }}>
          <Typography
            variant="h5"
            sx={{
              width: '300px',
              marginBottom: '2%',
              marginLeft: '6%',
              marginTop: '2%',
              backgroundColor: 'transparent !important'
            }}
          >
            Attachment
          </Typography>
          <hr style={{ marginBottom: '4%', marginLeft: '6%', width: "88%" }} />
          <Grid
            container
            spacing={2}
            sx={{
              marginLeft: "auto",
              marginRight: "auto",
              maxWidth: isMobile ? "80%" : "90%",
            }}
          >
            <Grid item xs={12} sm={6} sx={{ marginTop: 1 }}>
              <InputLabel sx={{ textAlign: 'left' }}>Cover Letter</InputLabel>
              <Box
                sx={{
                  width: "95%",
                  border: "2px dashed #d3d3d3",
                  borderRadius: 3,
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "0.3s",
                  "&:hover": {
                    borderColor: "#7C3AED", // purple hover like your design
                  },
                }}
              >
                <Input
                  type="file"
                  sx={{ width: '90%' }}
                  required
                  aria-describedby="my-helper-text"
                  id="cover-letter-upload"
                  label="Upload Cover Letter"
                  variant="outlined"
                  name="cover_letter"
                  style={{ display: "none" }}
                  onChange={handleCoverLetterFileChange}
                />

                <label htmlFor="cover-letter-upload" style={{ cursor: "pointer" }}>
                  <Box display="flex" flexDirection="column" alignItems="center">
                    <CloudUpload sx={{ fontSize: 50, color: "gray" }} />
                    {newFormData?.cover_letter ? (
                      <Typography variant="body1" sx={{ mt: 1, fontWeight: 500 }}>
                        {newFormData?.cover_letter.name}
                      </Typography>
                    ) : (
                      <>
                        <Typography variant="body1" color="textSecondary">
                          Click to upload
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          PDF, DOC, DOCX
                        </Typography>
                      </>
                    )}
                  </Box>
                </label>
              </Box>
              {/* <Input
                  type="file"
                  sx={{ width: '90%' }}
                  required
                  aria-describedby="my-helper-text"
                  id="standard-required"
                  label="Upload Resume"
                  variant="outlined"
                  name="cover_letter"
                  onChange={handleCoverLetterFileChange}
                /> */}
              {/* <Typography>{extractFileName(newFormData?.cover_letter)}</Typography> */}
            </Grid>
            <Grid item xs={12} sm={6} sx={{ marginTop: 1 }}>
              <InputLabel sx={{ textAlign: 'left' }}>Certificate</InputLabel>
              <Box
                sx={{
                  width: "95%",
                  border: "2px dashed #d3d3d3",
                  borderRadius: 3,
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "0.3s",
                  "&:hover": {
                    borderColor: "#7C3AED", // purple hover like your design
                  },
                }}
              >
                <Input
                  type="file"
                  sx={{ width: '90%' }}
                  required
                  aria-describedby="my-helper-text"
                  id="certificate-upload"
                  label="Upload Certificate"
                  variant="outlined"
                  name="certificate"
                  style={{ display: "none" }}
                  onChange={handleCertificateFileChange}
                />

                <label htmlFor="certificate-upload" style={{ cursor: "pointer" }}>
                  <Box display="flex" flexDirection="column" alignItems="center">
                    <CloudUpload sx={{ fontSize: 50, color: "gray" }} />
                    {newFormData?.certificate ? (
                      <Typography variant="body1" sx={{ mt: 1, fontWeight: 500 }}>
                        {newFormData?.certificate.name}
                      </Typography>
                    ) : (
                      <>
                        <Typography variant="body1" color="textSecondary">
                          Click to upload
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          PDF, DOC, DOCX
                        </Typography>
                      </>
                    )}
                  </Box>
                </label>
              </Box>
              {/* <Input
                  type="file"
                  sx={{ width: '90%' }}
                  required
                  aria-describedby="my-helper-text"
                  id="standard-required"
                  label="Upload Resume"
                  variant="outlined"
                  name="certificate"
                  onChange={handleCertificateFileChange}
                /> */}
              {/* <Typography>{extractFileName(newFormData?.certificate)}</Typography> */}
            </Grid>
            <Grid item xs={12} sm={6} sx={{ marginTop: 1, display:"none" }}>
              <FormControl variant="outlined" sx={{ width: '90%' }}>
                <InputLabel id="status-select-label">Status</InputLabel>
                <Select
                  labelId="status-select-label"
                  value={newFormData?.pipeline_stage || ''}
                  name="pipeline_stage"
                  label="Status"
                  onChange={(e) => {
                    handleChangenewFormData(e?.target?.name, e?.target?.value);
                  }}
                >
                  <MenuItem value="Screening">Screening</MenuItem>
                  <MenuItem value="Applied">Applied</MenuItem>
                  <MenuItem value="Shortlisted">Shortlisted</MenuItem>
                  <MenuItem value="Interview">Interview</MenuItem>
                  <MenuItem value="Offered">Offered</MenuItem>
                  <MenuItem value="Hired">Hired</MenuItem>
                  <MenuItem value="Onboarded">Onboarded</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Grid>
        <Grid container item xs={12} justifyContent="flex-end" sx={{ gap: 1, px: { md: 6 }, paddingTop: fieldHidden ? "10px" : "" }}>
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
            disabled={fieldHidden}
            size={isMobile ? "small" : "medium"}
            sx={{
              fontSize: isMobile ? '0.75rem' : '0.875rem',
              padding: isMobile ? '6px 12px' : '8px 16px',
              marginRight: '5px',

            }}
          >
            {editCandidateId ? 'Update' : 'Create'} Candidate
          </Button>
          {/* <Button variant="contained" disabled={fieldHidden} onClick={handleSubmit}>
            {editCandidateId ? 'Update' : 'Create'} Candidate
          </Button> */}
        </Grid>
      </Card>
      <Box sx={{ height: '20px' }} />
      <Box
        sx={{
          position: 'fixed',
          bottom: 20,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          zIndex: 1000,
        }}
      >
        {/* <Button variant="contained" onClick={handleSubmit}>
          {editCandidateId ? 'Update' : 'Create'}
        </Button> */}
      </Box>
      <ConfirmationDialog
        open={cancelDialogOpen}
        onClose={handleCancelClose}
        title="Cancel Candidate Creation"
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
    </Box >
  );
}

export default NewcreateCandidate;
