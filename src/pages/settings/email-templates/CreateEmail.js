import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { Autocomplete, Box, Button, Card, CardContent, Container, FormControl, FormHelperText, Grid, IconButton, InputLabel, MenuItem, Select, TextField, Typography, useMediaQuery, Chip } from '@mui/material';
import { useEffect, useState, useMemo } from 'react';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

import ReactQuill from 'react-quill';
import { useNavigate, useParams } from 'react-router-dom';
// eslint-disable-next-line import/no-unresolved
import { showToast } from 'src/utils/toast';
import FileUploadComponent from '../../../components/FileUploadComponent';
import AttachmentCategoryModal from '../../../components/modal/AttachmentCategoryModal';

import { useGetEmailCategoryQuery } from "../../../redux/services/settings/EmailCategoryService";
import { useAddEmailTemplateMutation, useGetEmailTemplateByIdQuery, useUpdateEmailTemplateMutation } from "../../../redux/services/settings/EmailTamplateService";
import { useGetEmailSettingSmtpDataQuery } from "../../../redux/services/candidate/CandidateServices";
import { useLazyCheckFeatureAvailabilityQuery } from '../../../redux/services/feature/FeatureService';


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

/* eslint-disable no-template-curly-in-string */
const mergeFieldCategories = {
    Candidates: [
        { label: 'First Name', value: '${candidate_first_name}' },
        { label: 'Last Name', value: '${candidate_last_name}' },
        { label: 'Middle Name', value: '${candidate_middle_name}' },
        { label: 'Email', value: '${candidate_email}' },
        { label: 'Mobile', value: '${candidate_mobile}' },
        { label: 'Source', value: '${candidate_source}' },
        { label: 'Alternate Mobile', value: '${candidate_alternate_mobile}' },
        { label: 'Alternate Email', value: '${candidate_alternate_email}' },
        { label: 'Marital Status', value: '${candidate_marital_status}' },
        { label: 'Date of Birth', value: '${candidate_date_of_birth}' },
        { label: 'Gender', value: '${candidate_gender}' },
        { label: 'Age', value: '${candidate_age}' },
        { label: 'Last Applied', value: '${candidate_last_applied}' },
        { label: 'Street', value: '${candidate_street}' },
        { label: 'Country', value: '${candidate_country}' },
        { label: 'State', value: '${candidate_state}' },
        { label: 'City', value: '${candidate_city}' },
        { label: 'Pincode', value: '${candidate_pincode}' },
        { label: 'Headline', value: '${candidate_headline}' },
        { label: 'Summary', value: '${candidate_summary}' },
        { label: 'Highest Qualification', value: '${candidate_highest_qualification}' },
        { label: 'Bachelors Degree', value: '${candidate_bachelors_degree}' },
        { label: 'Professional Degree', value: '${candidate_professional_degree}' },
        { label: 'Job Role', value: '${candidate_job_role}' },
        { label: 'Curriculum Board', value: '${candidate_curriculum_board}' },
        { label: 'Functional Area', value: '${candidate_functional_area}' },
        { label: 'Professional Start Date', value: '${candidate_professional_start_date}' },
        { label: 'Professional End Date', value: '${candidate_professional_end_date}' },
        { label: 'Subjects', value: '${candidate_subjects}' },
        { label: 'Notice Period', value: '${candidate_notice_period}' },
        { label: 'Experience Years', value: '${candidate_exp_years}' },
        { label: 'Experience Months', value: '${candidate_exp_months}' },
        { label: 'Admission Date', value: '${candidate_admission_date}' },
        { label: 'Graduation Date', value: '${candidate_graduation_date}' },
        { label: 'Current Job', value: '${candidate_cur_job}' },
        { label: 'Current Employer', value: '${candidate_cur_employer}' },
        { label: 'Pipeline Stage Status', value: '${candidate_pipeline_stage_status}' },
        { label: 'Pipeline Stage', value: '${candidate_pipeline_stage}' },
        { label: 'Certifications', value: '${candidate_certifications}' },
        { label: 'Functional Area', value: '${candidate_fun_area}' },
        { label: 'Skills', value: '${candidate_skills}' },
        { label: 'User Experiences', value: '${candidate_user_experiences}' },
        { label: 'User Educations', value: '${candidate_user_educations}' },
        { label: 'Assessment Data', value: '${candidate_assessment_data}' },
    ],
    Contacts: [
        { label: 'Name', value: '${contact_name}' },
        { label: 'Mobile', value: '${contact_mobile}' },
        { label: 'Email', value: '${contact_email}' },
    ],
    'Job Openings': [
        { label: 'Job Title', value: '${job_title}' },
        { label: 'Job Description', value: '${job_description}' },
        { label: 'Job Department', value: '${job_department}' },
        { label: 'Job Company', value: '${job_company}' },
        { label: 'Job Vacancies', value: '${job_vacancies}' },
        { label: 'Job Assessment', value: '${job_assessment}' },
        { label: 'Job Type', value: '${job_type}' },
        { label: 'Job Nature', value: '${job_nature}' },
        { label: 'Job Educations', value: '${job_educations}' },
        { label: 'Job Speciality', value: '${job_speciality}' },
        { label: 'JobExperience Min', value: '${job_exp_min}' },
        { label: 'Job Experience Max', value: '${job_exp_max}' },
        { label: 'Salary Min', value: '${job_salary_min}' },
        { label: 'Salary Max', value: '${job_salary_max}' },
        { label: 'Salary Type', value: '${job_salary_type}' },
        { label: 'Currency', value: '${job_currency}' },
        { label: 'Job Location', value: '${job_location}' },
        { label: 'Job Link', value: '${job_job_link}' },
        { label: 'Job Boards', value: '${job_job_boards}' },
        { label: 'Webform', value: '${job_webform}' },
    ],
    Assesment: [
        { label: 'Assessment Name', value: '${assessment_name}' },
        { label: 'Assessment Date', value: '${assessment_date}' },
    ],
    User: [
        { label: 'User Name', value: '${user_username}' },
        { label: 'User First name', value: '${user_first_name}' },
        { label: 'User Last Name', value: '${user_last_name}' },
        { label: 'User Email', value: '${user_email}' },
        { label: 'User Mobile', value: '${user_mobile}' },
        { label: 'User Role', value: '${user_role}' },
        { label: 'User Designation', value: '${user_designation}' },
        { label: 'User Department', value: '${user_department}' },
    ],
    Interview: [
        { label: 'Interview Title', value: '${interview_title}' },
        { label: 'Interview Type', value: '${interview_type}' },
        { label: 'Interview Location', value: '${interview_location}' },
        { label: 'Interview Date', value: '${interview_date}' },
        { label: 'Interview Start Time', value: '${interview_time_start}' },
        { label: 'Interview End Time', value: '${interview_time_end}' },
        { label: 'Interview Interviewers', value: '${interview_interviewers}' },

    ],
};
/* eslint-enable no-template-curly-in-string */


function CreateEmail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { data: emailTemplateData, refetch: emailTemplateDataRefetch } = useGetEmailTemplateByIdQuery(id)
    const { data: emailCategoryData } = useGetEmailCategoryQuery()
    const { data: emailSettingData } = useGetEmailSettingSmtpDataQuery();
    const [addEmailTemplate, { isLoading: isAddingEmailTemplate }] = useAddEmailTemplateMutation()
    const [updateEmailTemplate, { isLoading: isUpdatingEmailTemplate }] = useUpdateEmailTemplateMutation()
    const [triggerFeatureCheck, { data: featureData }] = useLazyCheckFeatureAvailabilityQuery();
    
    const navigateCancel = () => {
        navigate("/dashboard/email-templates/templates")
    }
    const [uploadedFileName, setUploadedFileName] = useState("");
    const [isUploaded, setIsUploaded] = useState(false);
    const [selectedAttachmentCategory, setSelectedAttachmentCategory] = useState('');
    const [selectedAttachmentSubcategory, setSelectedAttachmentSubcategory] = useState('');
    const [attachmentModalOpen, setAttachmentModalOpen] = useState(false);
    const [formData, setFormData] = useState({});
    const [errors, setErrors] = useState({});
    const [selectedCategory, setSelectedCategory] = useState('User');
    const [selectedMergeField, setSelectedMergeField] = useState('');
    const [viewFooterHtmlSource, setViewFooterHtmlSource] = useState(false);


 const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            setUploadedFileName(file.name);
            setIsUploaded(true);
            handleChangeFormData('attachment', file);
        }
    };

    const initialValues = useMemo(() => ({
        name: "",
        subject: "",
        from_email: "",
        reply_to: "",
        attachment: "",
        category_id: 0,
        message: "",
        type: "",
        add_signature: false,
        attachment_category: "",
        attachment_subcategory: "",
        footer: "",
        unsubscribe_link: true
    }), [])


    useEffect(() => {
        triggerFeatureCheck("file_storage_per_organization");
    },[])

    useEffect(() => {
        if (id) {
            emailTemplateDataRefetch();
        }
    }, [id, emailTemplateDataRefetch, initialValues]);
    
    useEffect(() => {
        if (emailTemplateData && Object.keys(emailTemplateData).length !== 0) {
            setFormData(emailTemplateData);
            setSelectedAttachmentCategory(emailTemplateData.attachment_category || '');
            setSelectedAttachmentSubcategory(emailTemplateData.attachment_subcategory || '');
        } else {
            setFormData(initialValues);
            setSelectedAttachmentCategory('');
            setSelectedAttachmentSubcategory('');
        }
    }, [emailTemplateData]);
    
    
    // Function to convert text to HTML - completely dynamic, no static mappings
    const convertTextToHtml = (text) => {
        if (!text) return '';
        
        let html = text;
        
        // 1. Auto-detect and convert URLs to links
        const urlRegex = /(https?:\/\/[^\s<>]+)/g;
        html = html.replace(urlRegex, (match) => 
            `<a href="${match}" target="_blank" rel="noopener noreferrer">${match}</a>`
        );
        
        // 2. Convert multiple spaces to &nbsp;
        html = html.replace(/\s{2,}/g, (match) => '&nbsp;'.repeat(match.length));
        
        // 3. Convert | with spaces to proper HTML spacing
        html = html.replace(/\s\|\s/g, '&nbsp;|&nbsp;')
                 .replace(/\|\s/g, '|&nbsp;')
                 .replace(/\s\|/g, '&nbsp;|');
        
        return html;
    };

    // Function to convert HTML to text - completely dynamic
    const convertHtmlToText = (html) => {
        if (!html) return '';
        
        let text = html;
        
        // 1. Convert all links to just the text content
        text = text.replace(/<a[^>]*>([^<]+)<\/a>/g, '$1');
        
        // 2. Convert &nbsp; back to spaces
        text = text.replace(/&nbsp;/g, ' ');
        
        // 3. Clean up any remaining HTML tags
        text = text.replace(/<[^>]*>/g, '');
        
        return text;
    };

    // Handle View HTML Source toggle
    const handleViewHtmlSourceToggle = (checked) => {
        if (checked) {
            // Switching to HTML view - convert text to HTML
            const htmlContent = convertTextToHtml(formData.footer || '');
            handleChangeFormData('footer', htmlContent);
        } else {
            // Switching to text view - convert HTML to text
            const textContent = convertHtmlToText(formData.footer || '');
            handleChangeFormData('footer', textContent);
        }
        setViewFooterHtmlSource(checked);
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.category_id) {
            newErrors.category_id = 'Category is required';
        }
        if (!formData.type) {
            newErrors.type = 'Type is required';
        }
        if (!formData.message) {
            newErrors.message = 'Message is required';
        }
        if (!formData.subject) {
            newErrors.subject = 'Subject is required';
        }
        if (!formData.name) {
            newErrors.name = 'Name is required';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    
    const handleChangeFormData = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user starts typing in a field
        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    }
    const handleSubmit = async () => {
        if (!validateForm()) {
            showToast('error', 'Please fill in all required fields');
            return;
        }

        try {
            const formDataToSend = new FormData();
            
            // Convert footer to HTML format before sending if it's in text mode
            const footerToSend = !viewFooterHtmlSource && formData.footer ? 
                convertTextToHtml(formData.footer) : formData.footer;
            
            // Add all form fields to FormData
            Object.keys(formData).forEach(key => {
                if (key === 'attachment' && formData[key] instanceof File) {
                    // Check file size (5MB max)
                    if (formData[key].size > 5 * 1024 * 1024) {
                        throw new Error('File size should not exceed 5MB');
                    }
                    formDataToSend.append('attachment', formData[key]);
                } else if (key === 'footer' && footerToSend) {
                    formDataToSend.append('footer', footerToSend);
                } else if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
                    formDataToSend.append(key, formData[key]);
                }
            });
            
            let response;
            const isUpdate = !!id;
            
            if (isUpdate) {
                // For update, we need to send both id and data
                response = await updateEmailTemplate(formDataToSend);
            } else {
                // For create, just send the form data
                response = await addEmailTemplate(formDataToSend);
            }
            
            if (response?.error) {
                const errorMessage = response.error.data?.msg || `Failed to ${isUpdate ? 'update' : 'create'} email template`;
                throw new Error(errorMessage);
            }
            
            // Show success message and redirect
            showToast('success', `Email template ${isUpdate ? 'updated' : 'created'} successfully!`);
            navigate('/dashboard/email-templates/templates');
            
        } catch (error) {
            console.error('Error submitting form:', error);
            const errorMessage = error.message || 'Failed to submit form. Please try again.';
            showToast('error', errorMessage);
        }
    }

    const handleCopyMergeField = () => {
        navigator.clipboard.writeText(selectedMergeField)
        showToast("success", "Merge field copied to clipboard.")
    }

    const handleAttachmentCategoryOpen = () => {
        setAttachmentModalOpen(true);
    }

    const handleAttachmentCategoryClose = () => {
        setAttachmentModalOpen(false);
    }

    const handleAttachmentCategorySave = async ({ category, subcategory }) => {
        setSelectedAttachmentCategory(category);
        setSelectedAttachmentSubcategory(subcategory);
        handleChangeFormData('attachment_category', category);
        handleChangeFormData('attachment_subcategory', subcategory);
        setAttachmentModalOpen(false);
        showToast("success", "Attachment category updated successfully.");
    }

    useEffect(() => {
        if (addEmailTemplate.isError) {
            showToast("error", "Error occurred while adding email template.")
        }
        if (addEmailTemplate.isSuccess) {
            showToast("success", "Successfully added email template.")
            // setFormData(initialValues);
            navigate("/dashboard/email-templates/templates", { replace: true })
        }
    }, [addEmailTemplate, navigate])


const globalUser = JSON.parse(localStorage.getItem("globalUser"));
  const isTrial = globalUser?.account?.is_trial;

    return (
        <Container style={{ paddingTop: `${isTrial ? "30px" : "0px"}` }}>
            <Container
                sx={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 2
                }}
            >
                <ArrowBackIosIcon onClick={navigateCancel} sx={{ cursor: "pointer", marginRight: 1 }} />
                <Typography variant="h4" component="h1" sx={{ backgroundColor: 'transparent !important' }}>
                    Create Email Template
                </Typography>
            </Container>
            <Card sx={{ marginTop: 2 }}>
                <CardContent>
                    <Grid container spacing={2}>
                        {/* <Grid item xs={12}>
                            <Autocomplete
                                options={Object.keys(mergeFieldCategories)}
                                value={selectedCategory}
                                onChange={(event, newValue) => setSelectedCategory(newValue)}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Module"
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid> */}
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Template Name"
                                name="name"
                                value={formData.name}
                                onChange={(e) => handleChangeFormData('name', e.target.value)}
                                margin="normal"
                                size='small'
                                error={!!errors.name}
                                helperText={errors.name}
                                required
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Subject"
                                name="subject"
                                value={formData.subject}
                                onChange={(event) => handleChangeFormData(event.target.name, event.target.value)}
                                margin="normal"
                                size='small'
                                error={!!errors.subject}
                                helperText={errors.subject}
                                required
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                name="from_email"
                                fullWidth
                                label="From Email"
                                select
                                onChange={(event) => handleChangeFormData(event.target.name, event.target.value)}
                                value={formData.from_email}
                                SelectProps={{
                                    MenuProps: {
                                        PaperProps: {
                                            style: {
                                                maxHeight: 48 * 4 + 8,
                                                width: 250,
                                            },
                                        },
                                    },
                                }}
                            >
                                {emailSettingData?.map((e) => (
                                    <MenuItem key={e.id} value={e.sender_mail}>
                                        {e.sender_mail}
                                    </MenuItem>
                                ))}
                                {(!emailSettingData || emailSettingData?.length === 0) && (
                                    <MenuItem value={''}>No Email Settings Available</MenuItem>
                                )}
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                name="reply_to"
                                fullWidth
                                label="Reply to Email"
                                select
                                onChange={(event) => handleChangeFormData(event.target.name, event.target.value)}
                                value={formData.reply_to}
                                SelectProps={{
                                    MenuProps: {
                                        PaperProps: {
                                            style: {
                                                maxHeight: 48 * 4 + 8,
                                                width: 250,
                                            },
                                        },
                                    },
                                }}
                            >
                                {emailSettingData?.map((e) => (
                                    <MenuItem key={e.id} value={e.sender_mail}>
                                        {e.sender_mail}
                                    </MenuItem>
                                ))}
                                {(!emailSettingData || emailSettingData?.length === 0) && (
                                    <MenuItem value={''}>No Email Settings Available</MenuItem>
                                )}
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl fullWidth margin="normal" size='small' error={!!errors.category_id}>
                                <InputLabel id="category-label">Category *</InputLabel>
                                <Select
                                    labelId="category-label"
                                    value={formData.category_id}
                                    onChange={(e) => handleChangeFormData('category_id', e.target.value)}
                                    label="Category *"
                                >
                                    {emailCategoryData && emailCategoryData.data.map((e, i) => (
                                        <MenuItem key={i} value={e.id}>
                                            {e.name}
                                        </MenuItem>
                                    ))}
                                    {emailCategoryData?.data?.length === 0 && (
                                        <MenuItem value={''}>Email Category Not Listed</MenuItem>
                                    )}
                                </Select>
                                {errors.category_id && (
                                    <FormHelperText error>{errors.category_id}</FormHelperText>
                                )}
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                name="type"
                                fullWidth
                                label="Template Type"
                                select
                                onChange={(event) => handleChangeFormData(event.target.name, event.target.value)}
                                value={formData.type}
                                margin="normal"
                                size='small'
                                error={!!errors.type}
                                helperText={errors.type}
                                required
                            >
                                {["Internal", "Candidate"].map((e, i) => (
                                    <MenuItem key={i} value={e[0]}>
                                        {e}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Typography variant="body1">Add Signature</Typography>
                                <input
                                    type="checkbox"
                                    name="add_signature"
                                    checked={formData.add_signature}
                                    onChange={(event) => handleChangeFormData(event.target.name, event.target.checked)}
                                />
                            </Box>
                        </Grid>
                        <Grid item xs={12}>
                            <Typography variant="body1" sx={{ marginBottom: 1 }}>
                                Attach Files
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <input
                                    type="file"
                                    id="file-upload-compact"
                                    style={{ display: 'none' }}
                                    onChange={handleFileUpload}
                                    disabled={!featureData?.isAvailable}
                                    accept="image/*,audio/*,video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain"
                                />
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<AttachFileIcon />}
                                    disabled={!featureData?.isAvailable}
                                    onClick={() => document.getElementById('file-upload-compact').click()}
                                    sx={{ minWidth: 'auto' }}
                                >
                                    Choose File
                                </Button>
                                {uploadedFileName && (
                                    <Chip
                                        label={uploadedFileName}
                                        onDelete={() => {
                                            setIsUploaded(false);
                                            setUploadedFileName("");
                                            handleChangeFormData("attachment", null);
                                            // Reset the file input
                                            document.getElementById('file-upload-compact').value = '';
                                        }}
                                        size="small"
                                        variant="outlined"
                                    />
                                )}
                            </Box>
                        </Grid>
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                    Attachment Category
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Button
                                        variant="outlined"
                                        onClick={handleAttachmentCategoryOpen}
                                        sx={{ 
                                            justifyContent: 'flex-start',
                                            textTransform: 'none',
                                            minWidth: '200px'
                                        }}
                                    >
                                        {selectedAttachmentCategory && selectedAttachmentSubcategory
                                            ? `${selectedAttachmentCategory} - ${selectedAttachmentSubcategory}`
                                            : 'Select Category'
                                        }
                                    </Button>
                                    {selectedAttachmentCategory && selectedAttachmentSubcategory && (
                                        <Button
                                            variant="text"
                                            size="small"
                                            color="error"
                                            onClick={() => {
                                                setSelectedAttachmentCategory('');
                                                setSelectedAttachmentSubcategory('');
                                                handleChangeFormData('attachment_category', '');
                                                handleChangeFormData('attachment_subcategory', '');
                                            }}
                                        >
                                            Clear
                                        </Button>
                                    )}
                                </Box>
                            </Box>
                        </Grid>
                        <Grid item xs={12}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={4}>
                                    <Autocomplete
                                        options={Object.keys(mergeFieldCategories)}
                                        value={selectedCategory}
                                        onChange={(event, newValue) => setSelectedCategory(newValue)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Available Merge Fields"
                                                variant="outlined"
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <Autocomplete
                                        options={mergeFieldCategories[selectedCategory] || []}
                                        getOptionLabel={(option) => option.label}
                                        value={mergeFieldCategories[selectedCategory]?.find(field => field.value === selectedMergeField) || null}
                                        onChange={(event, newValue) => setSelectedMergeField(newValue ? newValue.value : '')}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Select Field"
                                                variant="outlined"
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <TextField
                                        fullWidth
                                        label="Copy Merge Field Value"
                                        value={selectedMergeField}
                                        InputProps={{
                                            readOnly: true,
                                            endAdornment: (
                                                <IconButton onClick={handleCopyMergeField}>
                                                    <ContentCopyIcon />
                                                </IconButton>
                                            ),
                                        }}
                                    />
                                </Grid>
                            </Grid>
                        </Grid>
                        <Grid item xs={12}>
                            <Typography variant="h6" component="h2" sx={{ marginTop: 4, marginBottom: 2 }}>
                                Body
                            </Typography>
                            <Box sx={{ mt: 2 }}>
                                <ReactQuill
                                    theme="snow"
                                    value={formData.message}
                                    onChange={(content) => handleChangeFormData('message', content)}
                                    modules={modules}
                                    formats={formats}
                                    style={{ 
                                        height: '200px', 
                                        marginBottom: '50px',
                                        border: errors.message ? '1px solid #d32f2f' : '1px solid rgba(0, 0, 0, 0.23)',
                                        borderRadius: '4px'
                                    }}
                                />
                                {errors.message && (
                                    <Typography color="error" variant="caption" display="block" gutterBottom>
                                        {errors.message}
                                    </Typography>
                                )}
                            </Box>
                        </Grid>
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, marginBottom: 2 }}>
                                <Typography variant="h6" component="h2">
                                    Footer
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="body2">View HTML Source</Typography>
                                    <input
                                        type="checkbox"
                                        checked={viewFooterHtmlSource}
                                        onChange={(event) => handleViewHtmlSourceToggle(event.target.checked)}
                                    />
                                </Box>
                            </Box>
                            {viewFooterHtmlSource ? (
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={6}
                                    name="footer"
                                    value={formData.footer}
                                    onChange={(event) => handleChangeFormData(event.target.name, event.target.value)}
                                    placeholder="Enter HTML source code..."
                                    sx={{
                                        '& .MuiInputBase-input': {
                                            fontFamily: 'monospace',
                                            fontSize: '12px'
                                        }
                                    }}
                                    helperText="HTML Source Mode - You can edit raw HTML here"
                                />
                            ) : (
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={4}
                                    name="footer"
                                    value={formData.footer}
                                    onChange={(event) => handleChangeFormData(event.target.name, event.target.value)}
                                    placeholder="Enter footer content..."
                                />
                            )}
                        </Grid>
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end'}}>
                                <Button onClick={navigateCancel} sx={{ marginRight: 2 }}>
                                    Cancel
                                </Button>
                                <Button type='submit' onClick={handleSubmit} variant="contained">
                                    Submit
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            
            {/* Attachment Category Modal */}
            <AttachmentCategoryModal
                open={attachmentModalOpen}
                handleClose={handleAttachmentCategoryClose}
                onSave={handleAttachmentCategorySave}
                selectedCategory={selectedAttachmentCategory}
                selectedSubcategory={selectedAttachmentSubcategory}
            />
        </Container>
    )
}

export default CreateEmail