import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Select as AntSelect } from 'antd';
import { CloseOutlined, CheckOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { Autocomplete, CircularProgress, FormControlLabel, Typography, useMediaQuery, Dialog, DialogTitle, DialogContent, DialogActions, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Link } from '@mui/material';
import TextField from '@mui/material/TextField';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import Checkbox from '@mui/material/Checkbox';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import currencyCodes from 'currency-codes';
import FormControl from '@mui/material/FormControl';
import PhoneInput from 'react-phone-input-2';
import { DesktopDatePicker, LocalizationProvider } from '@mui/lab';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { skipToken } from '@reduxjs/toolkit/dist/query';
import { LocationCity } from '@mui/icons-material';
import { useGetLocationQuery } from '../../../../redux/services/settings/LocationService';
import { jobAction, setJobAddressData, setJobOwner, clearFieldErrors, setFieldErrors, updateJobField } from '../../../../redux/job/JobReducer';
import { useDegreeGetQuery } from '../../../../redux/services/settings/DegreeService';
import { useGetUsersApiQuery } from '../../../../redux/services/settings/UserService';
import { useDepartmentGetQuery } from '../../../../redux/services/settings/DepartmentService';
import { useGetStateQuery, useGetCityQuery, useGetCountryQuery } from '../../../../redux/services/settings/CountryStateCityService';
import { useGetPipelineQuery, useGetPipelineApiQuery } from '../../../../redux/services/settings/PipelineService';
import { useDesignationGetQuery } from '../../../../redux/services/settings/DesignationService';
import { useGetSkillListQuery } from '../../../../redux/services/candidate/SkillServices';
import AIAssistButton from '../../../../components/AIAssist/AIAssistButton';
import AddressSelectionModal from '../AddressSelectionModal';
import { showToast } from '../../../../utils/toast';

const FillDetails = (moduleData, isEditMode) => {
  const dispatch = useDispatch();
  const isMobile = useMediaQuery('(max-width:425px)');
  const [touchedFields, setTouchedFields] = useState({});
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [countryId, setCountryId] = useState(skipToken);
  const [stateId, setStateId] = useState(skipToken);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [currentAddressSection, setCurrentAddressSection] = useState(null);
  // const [textValue, setTextValue] = useState(/* initial value */);

  const textValue = useSelector((state) => state.job.job);
  const fieldErrors = useSelector((state) => state.job.fieldErrors); // Add this line

  // Track when initial data loading is complete
  React.useEffect(() => {
    if (textValue && textValue.dynamic_job_data) {
      const dataKeys = Object.keys(textValue.dynamic_job_data);
      const totalFields = dataKeys.reduce((total, section) => {
        return total + (textValue.dynamic_job_data[section] ? Object.keys(textValue.dynamic_job_data[section]).length : 0);
      }, 0);

      if (totalFields > 1) {
        // Allow changes after data is properly loaded
        setTimeout(() => {
          setIsInitialLoad(false);
        }, 500);
      } else if (totalFields === 1) {
        console.log('⚠️ Only description loaded, missing other fields');
      }
    }
  }, [textValue?.dynamic_job_data]);

  const { data: jobGetuserData, refetch: refetchUsers } = useGetUsersApiQuery();
  const { data: jobGetDepartmentData, refetch: refetchDepartments } = useDepartmentGetQuery();
  const { data: jobAddressData, refetch: refetchLocations } = useGetLocationQuery();
  const { data: jobGetPipelineApiData, refetch: refetchPipelines } = useGetPipelineApiQuery();
  const { data: jobDegreeData } = useDegreeGetQuery();
  const { data: jobGetPipelineData } = useGetPipelineQuery();
  const { data: jobGetDesignationData } = useDesignationGetQuery();
  const { data: skillsData, refetch: getSkillDataRefetch } = useGetSkillListQuery()
  const { data: countryData, refetch: countryDataRefetch } = useGetCountryQuery();
  const { data: stateData, refetch: stateDataRefetch } = useGetStateQuery(countryId);
  const { data: cityData, refetch: cityDataRefetch } = useGetCityQuery(stateId);

  useEffect(() => {
    refetchUsers();
    refetchDepartments();
    refetchLocations();
    refetchPipelines();
    getSkillDataRefetch();
  }, [refetchUsers, refetchDepartments, refetchLocations, refetchPipelines, getSkillDataRefetch]);

  useEffect(() => {
    if (jobAddressData) {
      dispatch(setJobAddressData(jobAddressData)); // Dispatch the full address data
    }
  }, [jobAddressData, dispatch]);

  useEffect(() => {
    if (jobGetuserData) {
      dispatch(setJobOwner(jobGetuserData)); // Dispatch the full address data
    }
  }, [jobGetuserData, dispatch]);

  useEffect(() => {
    if (countryId !== skipToken) {
      stateDataRefetch();
    }
  }, [countryId, stateDataRefetch]);

  useEffect(() => {
    if (stateId !== skipToken) {
      cityDataRefetch();
    }
  }, [stateId, cityDataRefetch]);

  useEffect(() => {
    countryDataRefetch();
  }, [countryDataRefetch]);

  // Add this new useEffect to initialize cascading dropdowns for edit mode
  useEffect(() => {
    if (textValue?.dynamic_job_data) {
      // Find sections that have country/state/city fields and initialize the cascading dropdowns
      Object.keys(textValue.dynamic_job_data).forEach((sectionName) => {
        const sectionData = textValue.dynamic_job_data[sectionName];

        // Initialize country -> state -> city cascade
        if (sectionData.country && typeof sectionData.country === 'object' && sectionData.country.id) {
          setCountryId(sectionData.country.id);

          // If state data exists, set stateId to trigger city fetch
          if (sectionData.state && typeof sectionData.state === 'object' && sectionData.state.id) {
            setStateId(sectionData.state.id);
          }
        }
      });
    }
  }, [textValue?.dynamic_job_data]);

  const modules = {
    toolbar: [
      [{ 'font': ['serif', 'sans-serif', 'monospace'] }], // Add more font options
      [{ 'size': ['small', false, 'large', 'huge'] }], // Add more size options if needed
      ['bold', 'italic', 'underline', 'strike'], // Add 'strike' for strikethrough
      [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }], // Add indent options
      [{ 'align': [] }], // Keep align options
      [{ 'color': [] }, { 'background': [] }], // Keep color and background options
      ['link'], // Add link, image, and video options
      ['clean'] // Keep clean option
    ]
  };
  const formats = [
    'font',
    'size',
    'bold', 'italic', 'underline', 'strike', // Add 'strike' for strikethrough
    'list', 'bullet', 'indent', // Add 'indent' for indentation
    'align',
    'color', 'background',
    'link'// Add 'link', 'image', 'video' for additional features
  ];

  const state = {
    comments: ''
  }

  const onInputChangeHandler = (name, value, sectionName = null, key = null) => {
    if (!sectionName) return;

    const fieldName = name.toLowerCase().replace(/\s+/g, '_');

    dispatch(updateJobField({
      sectionName,
      fieldName,
      value,
      key,
      jobGetuserData,
    }));
  };

  const currencyList = currencyCodes.data.map(currency => ({
    code: currency.code,
    name: currency.currency
  }));

  if (!textValue || !moduleData?.moduleData?.data) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  const handleFieldTouch = (fieldName) => {
    setTouchedFields((prev) => ({ ...prev, [fieldName]: true }));
  };

  const getSelectValue = (fieldName, sectionName) => {
    const transformedFieldName = fieldName.toLowerCase().replace(/\s+/g, '_');
    const isSpecialField = ["owner", "pipeline", "members", "department", "country", "state", "city"].includes(transformedFieldName);
    const fieldData = textValue?.dynamic_job_data?.[sectionName]?.[transformedFieldName];

    if (!fieldData) {
      return [];
    }

    if (isSpecialField) {
      if (Array.isArray(fieldData)) {
        return fieldData.map(item => item.id || item) || [];
      }
      if (typeof fieldData === 'object' && fieldData.id) {
        return [fieldData.id];
      }
    }

    if (Array.isArray(fieldData)) {
      return fieldData;
    }

    return [];
  };

  // Helper function to get single select value
  const getSingleSelectValue = (fieldName, sectionName) => {
    const transformedFieldName = fieldName.toLowerCase().replace(/\s+/g, '_');
    const isSpecialField = ["owner", "pipeline", "members", "department", "country", "state", "city"].includes(transformedFieldName);
    const fieldData = textValue?.dynamic_job_data?.[sectionName]?.[transformedFieldName];

    if (!fieldData) {
      return '';
    }

    if (isSpecialField) {
      if (typeof fieldData === 'object' && fieldData.id) {
        return fieldData.id;
      }
      if (Array.isArray(fieldData) && fieldData.length > 0) {
        return fieldData[0].id || fieldData[0];
      }
    }

    return fieldData;
  };

  // Handle opening address selection modal
  const handleUseClientAddress = (sectionName) => {
    setCurrentAddressSection(sectionName);
    setAddressModalOpen(true);
  };

  // Handle address selection from modal
  const handleAddressSelect = (selectedAddress) => {
    if (!currentAddressSection) {
      return;
    }

    // Create a completely new object to avoid extensibility issues
    const newJobData = JSON.parse(JSON.stringify(textValue || {}));

    // Ensure dynamic_job_data structure exists
    if (!newJobData.dynamic_job_data) {
      newJobData.dynamic_job_data = {};
    }
    if (!newJobData.dynamic_job_data[currentAddressSection]) {
      newJobData.dynamic_job_data[currentAddressSection] = {};
    }

    // Create new section data with address fields
    const newSectionData = {
      ...newJobData.dynamic_job_data[currentAddressSection],
      country: { id: selectedAddress.country_id, name: selectedAddress.country_name },
      state: { id: selectedAddress.state_id, name: selectedAddress.state_name },
      city: { id: selectedAddress.city_id, name: selectedAddress.city_name },
      pincode: selectedAddress.pincode,
      location: { id: selectedAddress.id, name: selectedAddress.name }
    };

    // Create new dynamic_job_data object
    newJobData.dynamic_job_data = {
      ...newJobData.dynamic_job_data,
      [currentAddressSection]: newSectionData
    };

    // Update the cascading dropdown states
    setCountryId(selectedAddress.country_id);
    setStateId(selectedAddress.state_id);

    // Dispatch the updated state
    dispatch(jobAction(newJobData));

    // Close modal
    setAddressModalOpen(false);
    setCurrentAddressSection(null);
  };

  // Add function to check if field has error
  const hasFieldError = (fieldName, sectionName) => {
    // Add defensive check for fieldErrors
    if (!fieldErrors || typeof fieldErrors !== 'object') {
      return false;
    }
    // Handle nested description fields
    if (fieldName === 'job_description' || fieldName === 'requirements' || fieldName === 'benefits') {
      const hasError = fieldErrors[sectionName]?.includes(fieldName) || false;
      if (hasError) {
        // console.log(`❌ Field error detected: ${fieldName} in ${sectionName}`);
      }
      return hasError;
    }

    const transformedFieldName = fieldName.toLowerCase().replace(/\s+/g, '_');
    return fieldErrors[sectionName]?.includes(transformedFieldName) || false;
  };

  // Add function to clear field error when user starts typing

  const clearFieldError = (fieldName, sectionName) => {
    // Add defensive check for fieldErrors
    if (!fieldErrors || typeof fieldErrors !== 'object') {
      return;
    }

    // Handle nested description fields
    if (fieldName === 'job_description' || fieldName === 'requirements' || fieldName === 'benefits') {
      if (fieldErrors[sectionName]?.includes(fieldName)) {
        const newFieldErrors = { ...fieldErrors };
        newFieldErrors[sectionName] = newFieldErrors[sectionName].filter(
          field => field !== fieldName
        );
        dispatch(setFieldErrors(newFieldErrors));
      }
      return;
    }

    const transformedFieldName = fieldName.toLowerCase().replace(/\s+/g, '_');
    if (fieldErrors[sectionName]?.includes(transformedFieldName)) {
      const newFieldErrors = { ...fieldErrors };
      newFieldErrors[sectionName] = newFieldErrors[sectionName].filter(
        field => field !== transformedFieldName
      );
      dispatch(setFieldErrors(newFieldErrors));
    }
  };

  return (
    <Box sx={{ marginTop: '1%', padding: {xs:"0px", sm:'10px'}, marginBottom: {xs:"80px",sm:'20px'}, width:"100%" }}>
      {/* <Container > */}
        <Box sx={{ flexGrow: 1 }}>
          <Grid container spacing={{xs:0, sm:2 }}>
            {moduleData?.moduleData?.data?.map((module, mIdx) =>
              module.form?.map((section, sIdx) => (
                <Grid item xs={12} key={section.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, mt: 2 }}>
                    <Typography
                      variant="h5"
                      sx={{
                        width: "300px",
                        // marginBottom: "2%",
                        marginLeft: "6%",
                        // marginTop: "2%",
                        backgroundColor: "transparent !important",
                      }}
                    >
                      {section.label}
                    </Typography>

                    {section.name === "Address Information" && (
                      <Button
                        variant="outlined"
                        startIcon={<LocationCity />}
                        onClick={() => handleUseClientAddress(section.name)}
                        size={isMobile ? "small" : "medium"}
                        sx={{
                          borderColor: '#1976d2',
                          color: '#1976d2',
                          fontSize: isMobile ? '0.75rem' : '0.875rem',
                          padding: isMobile ? '6px 12px' : '8px 16px',
                          marginRight: '6%',
                          '&:hover': {
                            borderColor: '#115293',
                            backgroundColor: 'rgba(25, 118, 210, 0.04)'
                          }
                        }}
                      >
                         Use Address
                      </Button>
                    )}
                    {section.name === "Description Information" && (
                      <Box sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: { sm: 'space-between' },
                        alignItems: { xs: 'stretch', sm: 'center' },
                        gap: 1,
                        height: { xs: 'auto', sm: '50px', md: '50px' },
                        marginRight: '6%'
                      }}>
                        <Typography variant="h6" sx={{ fontWeight: 500, color: 'text.primary' }}>
                          {/* {field.label}  */}
                        </Typography>
                        <AIAssistButton
                          sectionName={section.name}
                        // onGenerate={handleAIGenerate}
                        />
                      </Box>
                    )}
                  </Box>
                  <hr style={{ marginBottom: '4%', marginLeft: '6%', width: "88%" }} />
                  <Grid
                    // container  
                    spacing={{xs:0,sm:2}}
                    sx={{
                      marginLeft: "auto",
                      marginRight: "auto",
                      maxWidth: isMobile ? "80%" : "86%",
                      display:"flex",
                      flexWrap:"wrap",
                      gap:2
                    }}
                  >
                    {section.fields?.map((field, fIdx) => {
                      const key = `mod${mIdx}-sec${sIdx}-fld${fIdx}-${field.name}`;
                      const fieldName = field.name.toLowerCase().replace(/\s+/g, '_');
                      const fieldValue = textValue?.dynamic_job_data?.[section.name]?.[fieldName];
                      const sectionData = textValue?.dynamic_job_data?.[section.name];

                      // Special handling for Description type fields
                      let actualFieldValue = fieldValue;
                      if (field.type === "Description") {
                        // ENHANCED: Better actualFieldValue calculation for Description fields
                        // const 
                        //  = textValue?.dynamic_job_data?.[section.name];

                        // ALWAYS try nested structure first (this is the preferred way)
                        if (sectionData?.description && typeof sectionData.description === 'object') {
                          actualFieldValue = {
                            job_description: sectionData.description.job_description || '',
                            requirements: sectionData.description.requirements || '',
                            benefits: sectionData.description.benefits || ''
                          };
                        }

                        // Fallback to direct structure (for backward compatibility)
                        else if (sectionData && (sectionData.job_description || sectionData.requirements || sectionData.benefits)) {

                          actualFieldValue = {
                            job_description: sectionData.job_description || '',
                            requirements: sectionData.requirements || '',
                            benefits: sectionData.benefits || ''
                          };
                        }
                        // Initialize empty structure
                        else {

                          actualFieldValue = {
                            job_description: '',
                            requirements: '',
                            benefits: ''
                          };
                        }
                      }
                      if (field.type === "Single Line") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <TextField
                              autoFocus
                              margin="dense"
                              variant="outlined"
                              fullWidth
                              required={field.required}
                              name={field.name}
                              value={fieldValue || ''}
                              label={field.label}
                              onChange={(e) => onInputChangeHandler(fieldName, e.target.value, section.name)}
                              error={hasFieldError(fieldName, section.name)}
                              helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        );
                      }
                      if (field.type === "Multi-Line") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <TextField
                              rows={2}
                              multiline
                              autoFocus
                              margin="dense"
                              variant="outlined"
                              fullWidth
                              required={field.required}
                              name={field.name}
                              value={fieldValue || ''}
                              label={field.label}
                              onChange={(e) => onInputChangeHandler(fieldName, e.target.value, section.name)}
                              error={hasFieldError(fieldName, section.name)}
                              helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        );
                      }
                      if (field.type === "Email") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <TextField
                              // sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              type="email"
                              name={field.name}
                              value={fieldValue || ''}
                              onChange={(e) => onInputChangeHandler(fieldName, e.target.value, section.name)}
                              error={hasFieldError(fieldName, section.name)}
                              helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        );
                      }
                      if (field.type === "Phone") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <FormControl variant="outlined" sx={{ width: '90%' }}>
                              <InputLabel
                                shrink
                                sx={{ width: '100%' }}
                              >
                                {field.label}
                              </InputLabel>
                              <PhoneInput
                                country={'in'}
                                onChange={(value) => onInputChangeHandler(fieldName, value, section.name)}
                                inputStyle={{
                                  width: '100%',
                                  height: '32px',
                                  fontSize: '16px',
                                  borderTop: 'none',
                                  borderLeft: 'none',
                                  borderRight: 'none',
                                  borderBottom: hasFieldError(fieldName, section.name) ? '2px solid #d32f2f' : '1px solid rgba(0, 0, 0, 0.42)',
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
                                  onBlur: () => handleFieldTouch(fieldName)
                                }}
                                value={fieldValue || ''}
                              />
                              {hasFieldError(fieldName, section.name) && (
                                <Typography variant="caption" sx={{ color: '#d32f2f', fontSize: '12px', mt: 1 }}>
                                  {field.label} is required
                                </Typography>
                              )}
                            </FormControl>
                          </Grid>
                        )
                      }
                      if (field.type === "Date") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              <DesktopDatePicker
                                sx={{ width: '100%' }}
                                disableFuture
                                label={field.required ? `${field.label} *` : field.label}
                                inputFormat="YYYY-MM-DD"
                                value={
                                  fieldValue
                                    ? dayjs(fieldValue)
                                    : null
                                }
                                onChange={(newValue) => {
                                  const formattedDate = newValue ? newValue.format('YYYY-MM-DD') : '';
                                  onInputChangeHandler(fieldName, formattedDate, section.name);
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    error={hasFieldError(fieldName, section.name)}
                                    helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                                    sx={{ width: '90%' }}
                                  />
                                )}
                              />
                            </LocalizationProvider>
                          </Grid>
                        )
                      }
                      if (field.type === "Number") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <TextField
                              margin="dense"
                              variant="outlined"
                              fullWidth
                              required={field.required}
                              type="text"
                              inputMode="numeric"
                              inputProps={{
                                inputMode: 'numeric',
                                pattern: '[0-9]*',
                                onInput: (e) => {
                                  e.target.value = e.target.value.replace(/[^0-9]/g, '');
                                }
                              }}
                              name={field.name}
                              value={fieldValue || ''}
                              label={field.label}
                              onChange={(e) => {
                                // For vacancies field, don't allow values less than 1
                                if (field.name === 'vacancies' && e.target.value !== '' && Number(e.target.value) < 1) {
                                  showToast('error','Vacancies should be greater than 0')
                                  return; // Don't update if value is less than 1 for vacancies
                                }
                                // Only update if the value is a number or empty
                                if (e.target.value === '' || !Number.isNaN(Number(e.target.value))) {
                                  onInputChangeHandler(fieldName, e.target.value, section.name);
                                }
                              }}
                              error={hasFieldError(fieldName, section.name)}
                              helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        );
                      }
                      if (field.type === "Checkbox") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={fieldValue || false}
                                  onChange={(e) => onInputChangeHandler(fieldName, e.target.checked, section.name)}
                                  sx={{ width: '100%' }}
                                />
                              }
                              label={field.required ? `${field.label} *` : field.label}
                              sx={{ width: '100%' }}
                            />
                            {hasFieldError(fieldName, section.name) && (
                              <Typography variant="caption" sx={{ color: '#d32f2f', fontSize: '12px', mt: 1, display: 'block' }}>
                                {field.label} is required
                              </Typography>
                            )}
                          </Grid>
                        )
                      }
                      if (field.type === "Pick List") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <Autocomplete
                              options={(() => {
                                // Determine which data source to use based on field name
                                if (fieldName.includes("owner") && jobGetuserData) {
                                  return jobGetuserData?.list?.map((item) => ({
                                    id: item.account_id,
                                    label: item.first_name,
                                    value: item.account_id
                                  })) || [];
                                }
                                if (fieldName.includes("department") && jobGetDepartmentData) {
                                  return jobGetDepartmentData?.data?.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                if (fieldName.includes("members") && jobGetuserData) {
                                  return jobGetuserData?.list?.map((item) => ({
                                    id: item.account_id,
                                    label: item.first_name,
                                    value: item.account_id
                                  })) || [];
                                }
                                if (fieldName.includes("speciality") && skillsData?.data) {
                                  return skillsData?.data?.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.name
                                  })) || [];
                                }
                                if (fieldName.includes("location") && jobAddressData?.data) {
                                  return jobAddressData?.data?.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                if (fieldName.includes("pipeline") && jobGetPipelineData?.data) {
                                  return jobGetPipelineData?.data?.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                if (fieldName.includes("currency") && currencyList) {
                                  return currencyList?.map((item) => ({
                                    id: item.code,
                                    label: `${item.name} (${item.code})`,
                                    value: item.code
                                  })) || [];
                                }
                                if (fieldName.includes("country") && countryData?.countries) {
                                  return countryData.countries.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                if (fieldName.includes("state") && stateData?.states) {
                                  return stateData.states.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                if (fieldName.includes("city") && cityData?.cities) {
                                  return cityData.cities.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                // Fallback for field options
                                return field.options?.map((option) => ({
                                  id: option,
                                  label: option,
                                  value: option
                                })) || [];
                              })()}
                              getOptionLabel={(option) => option.label || ''}
                              isOptionEqualToValue={(option, value) => option.value === value}
                              value={(() => {
                                const currentValue = getSingleSelectValue(fieldName, section.name);
                                if (!currentValue) return null;

                                const options = (() => {
                                  if (fieldName.includes("owner") && jobGetuserData) {
                                    return jobGetuserData?.list?.map((item) => ({
                                      id: item.account_id,
                                      label: item.first_name,
                                      value: item.account_id
                                    })) || [];
                                  }
                                  if (fieldName.includes("department") && jobGetDepartmentData) {
                                    return jobGetDepartmentData?.data?.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  if (fieldName.includes("members") && jobGetuserData) {
                                    return jobGetuserData?.list?.map((item) => ({
                                      id: item.account_id,
                                      label: item.first_name,
                                      value: item.account_id
                                    })) || [];
                                  }
                                  if (fieldName.includes("speciality") && skillsData?.data) {
                                    return skillsData?.data?.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.name
                                    })) || [];
                                  }
                                  if (fieldName.includes("location") && jobAddressData?.data) {
                                    return jobAddressData?.data?.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  if (fieldName.includes("pipeline") && jobGetPipelineData?.data) {
                                    return jobGetPipelineData?.data?.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  if (fieldName.includes("currency") && currencyList) {
                                    return currencyList?.map((item) => ({
                                      id: item.code,
                                      label: `${item.name} (${item.code})`,
                                      value: item.code
                                    })) || [];
                                  }
                                  if (fieldName.includes("country") && countryData?.countries) {
                                    return countryData.countries.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  if (fieldName.includes("state") && stateData?.states) {
                                    return stateData.states.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  if (fieldName.includes("city") && cityData?.cities) {
                                    return cityData.cities.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  return field.options?.map((option) => ({
                                    id: option,
                                    label: option,
                                    value: option
                                  })) || [];
                                })();

                                return options.find(option => option.value === currentValue) || null;
                              })()}
                              onChange={(event, newValue) => {
                                const value = newValue ? newValue.value : '';
                                const label = newValue ? newValue.label : '';

                                // Handle cascading dropdowns
                                if (fieldName.includes("country")) {
                                  setCountryId(value);
                                  // Reset dependent fields when country changes
                                  onInputChangeHandler('state', '', section.name, '');
                                  onInputChangeHandler('city', '', section.name, '');
                                }

                                if (fieldName.includes("state")) {
                                  setStateId(value);
                                  // Reset dependent field when state changes
                                  onInputChangeHandler('city', '', section.name, '');
                                }

                                // Call main handler
                                onInputChangeHandler(fieldName, value, section.name, label);
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label={field.label}
                                  placeholder={(() => {
                                    if (fieldName.includes("department")) return "Select departments";
                                    if (fieldName.includes("currency")) return "Select currencies";
                                    if (fieldName.includes("owner")) return "Select owners";
                                    if (fieldName.includes("members")) return "Select members";
                                    if (fieldName.includes("speciality")) return "Select specialities";
                                    if (fieldName.includes("location")) return "Select locations";
                                    if (fieldName.includes("pipeline")) return "Select pipelines";
                                    if (fieldName.includes("country")) return "Select countries";
                                    if (fieldName.includes("state")) return "Select states";
                                    if (fieldName.includes("city")) return "Select cities";
                                    return `Select ${field.label?.toLowerCase() || 'options'}`;
                                  })()}
                                  variant="outlined"
                                  margin="dense"
                                  required={field.required}
                                  error={hasFieldError(fieldName, section.name)}
                                  helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                                  sx={{ width: '100%' }}
                                />
                              )}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        );
                      }
                      if (field.type === "Multi Select") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <Autocomplete
                              multiple
                              options={(() => {
                                // Determine which data source to use based on field name
                                if (fieldName.includes("owner") && jobGetuserData) {
                                  return jobGetuserData?.list?.map((item) => ({
                                    id: item.account_id,
                                    label: item.first_name,
                                    value: item.account_id
                                  })) || [];
                                }
                                if (fieldName.includes("department") && jobGetDepartmentData) {
                                  return jobGetDepartmentData?.data?.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                if (fieldName.includes("members") && jobGetuserData) {
                                  return jobGetuserData?.list?.map((item) => ({
                                    id: item.account_id,
                                    label: item.first_name,
                                    value: item.account_id
                                  })) || [];
                                }
                                if (fieldName.includes("speciality") && skillsData?.data) {
                                  return skillsData?.data?.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                if (fieldName.includes("location") && jobAddressData?.data) {
                                  return jobAddressData?.data?.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                if (fieldName.includes("pipeline") && jobGetPipelineData?.data) {
                                  return jobGetPipelineData?.data?.map((item) => ({
                                    id: item.id,
                                    label: item.name,
                                    value: item.id
                                  })) || [];
                                }
                                if (fieldName.includes("currency") && currencyList) {
                                  return currencyList?.map((item) => ({
                                    id: item.code,
                                    label: item.name,
                                    value: item.code
                                  })) || [];
                                }
                                // Fallback for field options
                                return field.options?.map((option) => ({
                                  id: option,
                                  label: option,
                                  value: option
                                })) || [];
                              })()}
                              getOptionLabel={(option) => option.label || ''}
                              isOptionEqualToValue={(option, value) => option.value === value}
                              value={(() => {
                                const currentValues = getSelectValue(fieldName, section.name);
                                if (!currentValues || currentValues.length === 0) return [];

                                const options = (() => {
                                  if (fieldName.includes("owner") && jobGetuserData) {
                                    return jobGetuserData?.list?.map((item) => ({
                                      id: item.account_id,
                                      label: item.first_name,
                                      value: item.account_id
                                    })) || [];
                                  }
                                  if (fieldName.includes("department") && jobGetDepartmentData) {
                                    return jobGetDepartmentData?.data?.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  if (fieldName.includes("members") && jobGetuserData) {
                                    return jobGetuserData?.list?.map((item) => ({
                                      id: item.account_id,
                                      label: item.first_name,
                                      value: item.account_id
                                    })) || [];
                                  }
                                  if (fieldName.includes("speciality") && skillsData?.data) {
                                    return skillsData?.data?.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  if (fieldName.includes("location") && jobAddressData?.data) {
                                    return jobAddressData?.data?.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  if (fieldName.includes("pipeline") && jobGetPipelineData?.data) {
                                    return jobGetPipelineData?.data?.map((item) => ({
                                      id: item.id,
                                      label: item.name,
                                      value: item.id
                                    })) || [];
                                  }
                                  if (fieldName.includes("currency") && currencyList) {
                                    return currencyList?.map((item) => ({
                                      id: item.code,
                                      label: item.name,
                                      value: item.code
                                    })) || [];
                                  }
                                  return field.options?.map((option) => ({
                                    id: option,
                                    label: option,
                                    value: option
                                  })) || [];
                                })();

                                return options.filter(option => currentValues.includes(option.value));
                              })()}
                              onChange={(event, newValue) => {
                                const values = newValue.map(item => item.value);
                                onInputChangeHandler(fieldName, values, section.name);
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label={field.label}
                                  placeholder={(() => {
                                    if (fieldName.includes("members")) return "Select Team Members";
                                    return `Select ${field.label?.toLowerCase() || 'options'}`;
                                  })()}
                                  variant="outlined"
                                  margin="dense"
                                  required={field.required}
                                  error={hasFieldError(fieldName, section.name)}
                                  helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                                  sx={{ width: '100%' }}
                                />
                              )}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        )
                      }
                      if (field.type === "Tags") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <FormControl variant="outlined" sx={{ mt: 1, minWidth: '100%' }}>
                              <AntSelect
                                className={`${hasFieldError(fieldName, section.name) ? 'custom-placeholder-color error-placeholder' : 'custom-placeholder-color'} tags-select`}
                                mode="tags"
                                style={{
                                  width: '100%',
                                  height: 55,
                                  border: hasFieldError(fieldName, section.name) ? '1px solid #FF4842' : undefined,
                                  borderRadius: 8,
                                }}
                                placeholder={field.required ? `${field.label} *` : field.label}
                                labelId={`select-${field.id}`}
                                value={textValue?.dynamic_job_data?.[section.name]?.[fieldName] || []}
                                onChange={(value) => {
                                  onInputChangeHandler(
                                    fieldName,
                                    value, section.name
                                  );
                                }}
                                options={(() => {
                                  // Determine which data source to use based on field name
                                  if (fieldName?.includes('speciality') && skillsData?.data) {
                                    return skillsData.data.map(option => ({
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
                              {hasFieldError(fieldName, section.name) && (
                                <Typography variant="caption" sx={{ color: '#FF4842', fontSize: '12px', mt: '3px', mr: '14px', ml: '14px' }}>
                                  {field.label} is required
                                </Typography>
                              )}
                            </FormControl>
                          </Grid>
                        )
                      }
                      if (field.type === "Currency") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <TextField
                              // sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              name={fieldName}
                              value={fieldValue || ''}
                              onChange={(e) => onInputChangeHandler(fieldName, e.target.value, section.name)}
                              error={hasFieldError(fieldName, section.name)}
                              helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        )
                      }
                      if (field.type === "Percent") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <TextField
                              // sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              type="number"
                              name={fieldName}
                              value={fieldValue || ''}
                              onChange={(e) => onInputChangeHandler(fieldName, e.target.value, section.name)}
                              error={hasFieldError(fieldName, section.name)}
                              helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        )
                      }
                      if (field.type === "URL") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <TextField
                              // sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              type="url"
                              name={fieldName}
                              value={fieldValue || ''}
                              onChange={(e) => onInputChangeHandler(fieldName, e.target.value, section.name)}
                              error={hasFieldError(fieldName, section.name)}
                              helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        )
                      }
                      if (field.type === "Lookup") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <TextField
                              // sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              name={fieldName}
                              value={fieldValue || ''}
                              onChange={(e) => onInputChangeHandler(fieldName, e.target.value, section.name)}
                              error={hasFieldError(fieldName, section.name)}
                              helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        )
                      }
                      if (field.type === "Formula") {
                        return (
                          <Grid item xs={12} sm={5} md={5.8} key={key}>
                            <TextField
                              // sx={{ width: '90%' }}
                              required={field.required}
                              id={`field-${field.id}`}
                              label={field.label}
                              variant="outlined"
                              placeholder={field.placeholder}
                              name={fieldName}
                              value={fieldValue || ''}
                              onChange={(e) => onInputChangeHandler(fieldName, e.target.value, section.name)}
                              error={hasFieldError(fieldName, section.name)}
                              helperText={hasFieldError(fieldName, section.name) ? `${field.label} is required` : ''}
                              sx={{ width: '100%' }}
                            />
                          </Grid>
                        )
                      }
                      if (field.type === "Description") {

                        return (
                          <Grid item xs={12} display="flex" flexWrap="wrap" gap={{xs:10, sm:0.5}}>
                            {/* Job Description */}
                            <Box sx={{ mb: 3, width:"100%" }}>
                              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500, color: 'text.secondary' }}>
                                Job Description
                              </Typography>
                              <Box sx={{
                                minHeight: '300px',
                                height: 'auto',
                                border: hasFieldError("job_description", section.name) ? '2px solid #d32f2f' : '1px solid #e0e0e0',
                                borderRadius: 1
                              }}>
                                <ReactQuill
                                  key={`job_description_${section.name}`}
                                  theme="snow"
                                  style={{
                                    width: '100%',
                                    minHeight: '280px',
                                  }}
                                  modules={modules}
                                  formats={formats}
                                  value={actualFieldValue?.job_description || ''}
                                  onChange={(value) => {
                                    // Clear error when user starts typing or removes content
                                    clearFieldError("job_description", section.name);

                                    // Always update the value, even if empty
                                    onInputChangeHandler("job_description", value, section.name, "job_description");
                                  }}
                                  placeholder="Enter job description..."
                                />
                              </Box>
                              {hasFieldError("job_description", section.name) && (
                                <Typography variant="caption" sx={{ color: '#d32f2f', fontSize: '12px', mt: 1 }}>
                                  Job Description is required
                                </Typography>
                              )}
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '12px' }}>
                                  Character Count: {(() => {
                                    const content = actualFieldValue?.job_description || '';
                                    return content.length;
                                  })()}/9999
                                </Typography>
                              </Box>
                            </Box>

                            {/* Requirements */}
                            <Box sx={{ mb: 3,width:"100%" }}>
                              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500, color: 'text.secondary' }}>
                                Requirements
                              </Typography>
                              <Box sx={{
                                minHeight: '300px',
                                height: 'auto',
                                border: hasFieldError("requirements", section.name) ? '2px solid #d32f2f' : '1px solid #e0e0e0',
                                borderRadius: 1
                              }}>
                                <ReactQuill
                                  key={`requirements_${section.name}`}
                                  theme="snow"
                                  style={{
                                    width: '100%',
                                    minHeight: '280px',
                                  }}
                                  modules={modules}
                                  formats={formats}
                                  value={actualFieldValue?.requirements || ''}
                                  onChange={(value) => {
                                    // Clear error when user starts typing or removes content
                                    clearFieldError("requirements", section.name);

                                    // Always update the value, even if empty
                                    onInputChangeHandler("requirements", value, section.name, "requirements");
                                  }}
                                  placeholder="Enter job requirements..."
                                />
                              </Box>
                              {hasFieldError("requirements", section.name) && (
                                <Typography variant="caption" sx={{ color: '#d32f2f', fontSize: '12px', mt: 1 }}>
                                  Requirements is required
                                </Typography>
                              )}
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '12px' }}>
                                  Character Count: {(() => {
                                    const content = actualFieldValue?.requirements || '';
                                    return content.length;
                                  })()}/9999
                                </Typography>
                              </Box>
                            </Box>

                            {/* Benefits */}
                            <Box sx={{ mb: 3,width:"100%" }}>
                              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 500, color: 'text.secondary' }}>
                                Benefits
                              </Typography>
                              <Box sx={{
                                minHeight: '300px',
                                height: 'auto',
                                border: hasFieldError("benefits", section.name) ? '2px solid #d32f2f' : '1px solid #e0e0e0',
                                borderRadius: 1
                              }}>
                                <ReactQuill
                                  key={`benefits_${section.name}`}
                                  theme="snow"
                                  style={{
                                    width: '100%',
                                    minHeight: '280px',
                                  }}
                                  modules={modules}
                                  formats={formats}
                                  value={actualFieldValue?.benefits || ''}
                                  onChange={(value) => {
                                    // Clear error when user starts typing or removes content
                                    clearFieldError("benefits", section.name);

                                    // Always update the value, even if empty
                                    onInputChangeHandler("benefits", value, section.name, "benefits");
                                  }}
                                  placeholder="Enter job benefits..."
                                />
                              </Box>
                              {hasFieldError("benefits", section.name) && (
                                <Typography variant="caption" sx={{ color: '#d32f2f', fontSize: '12px', mt: 1 }}>
                                  Benefits is required
                                </Typography>
                              )}
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '12px' }}>
                                  Character Count: {(() => {
                                    const content = actualFieldValue?.benefits || '';
                                    return content.length;
                                  })()}/9999
                                </Typography>
                              </Box>
                            </Box>
                          </Grid>
                        );
                      }
                      // Optionally handle other types
                      return null;
                    })}
                  </Grid>
                </Grid>
              ))
            )}
          </Grid>
        </Box>
      {/* </Container> */}
      <AddressSelectionModal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        jobAddressData={jobAddressData}
        onAddressSelect={handleAddressSelect}
      />
    </Box>
  );
};

export default FillDetails;