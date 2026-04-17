/* eslint-disable eqeqeq */

import React, { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import Slide from '@mui/material/Slide';
import {
    CardContent,
    Card,
    Grid,
    Divider,
    TextField,
    Box,
    Menu,
    OutlinedInput,
    MenuItem,
    FormControl,
    InputLabel,
    Select,
    Radio,
    FormControlLabel,
    Checkbox,
    useMediaQuery,
    Autocomplete,
    Chip,
    CircularProgress,
    ToggleButton,
} from '@mui/material';
import { Check, ContentCopy } from '@mui/icons-material';
import { skipToken } from '@reduxjs/toolkit/dist/query';
// import { useTheme } from '@mui/material/styles';
import { ToastContainer } from 'react-toastify';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useCommonCandidateMailMutation, useGetEmailTamplateQuery, useGetEmailTemplateByIdQuery } from '../../redux/services/settings/EmailTamplateService';
import { showToast } from '../../utils/toast';
// import { useAddEmailToCandidatesMutation, useGetCandidateDailyEmailQuotaQuery, useGetEmailSettingSmtpDataQuery } from '../../redux/services/candidate/CandidateServices';
import { useGetModulesTypesDetailsQuery } from '../../redux/services/settings/ModuleService';
import { useAddEmailToCandidatesMutation, useGetCandidateDailyEmailQuotaQuery, useGetEmailSettingSmtpDataQuery } from '../../redux/services/candidate/CandidateServices';
import { useGetJobListQuery } from '../../redux/services/jobs/JobListService';
import { useGetOrganizationalEmailByIdQuery, useGetOrganizationalEmailsQuery } from '../../redux/services/settings/OrganizationalEmailService';
import AttachmentCategoryModal from '../modal/AttachmentCategoryModal';
import { useLazyCheckFeatureAvailabilityQuery } from '../../redux/services/feature/FeatureService';
// import { useGetJobListQuery } from '../../../redux/services/jobs/JobListService';



const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
            width: 550,
        },
    },
};

const Transition = React.forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

const SendEmailModelBulk = (props) => {
    const [formData, setFormData] = useState({
        emails: "",
        body: "",
        subject: "",
        from: "",
        unsubscribe_link: true
    })

    // Attachment-related state variables
    const [uploadedFileName, setUploadedFileName] = useState("");
    const [uploaded, setUploaded] = useState(false);
    const [attachmentModalOpen, setAttachmentModalOpen] = useState(false);
    const [selectedAttachmentCategory, setSelectedAttachmentCategory] = useState('');
    const [selectedAttachmentSubcategory, setSelectedAttachmentSubcategory] = useState('');
    
    // Reset signature tracking when form is reset
    const resetSignatureTracking = () => {
        setSelectedOrganizationalEmail(null);
        setCurrentSignature("");
        // Reset attachment state as well
        setUploaded(false);
        setUploadedFileName("");
        setSelectedAttachmentCategory('');
        setSelectedAttachmentSubcategory('');
    };
    const { data: emailTemplateData, refetch: emailTemplateDataRefetch } = useGetEmailTamplateQuery()
    const [emailTemplateId, setEmailTemplateId] = useState(skipToken)
    const { data: emailTemplateDetails, refetch: emailTemplateDetailsRefetch } = useGetEmailTemplateByIdQuery(emailTemplateId)
    const [sendMail, sendMailInfo] = useCommonCandidateMailMutation(skipToken)
    const [sendEmailToCandidates, sendEmailToCandidatesInfo] = useAddEmailToCandidatesMutation();
    const { data: emailSettingData, refetch: emailSettingDataRefetch } = useGetEmailSettingSmtpDataQuery();
    const moduleTypes = ["candidate", "job_opening", "assessment"];
    const { data: webformData, refetch: webformDataRefetch, isLoading: webformDataLoading } = useGetModulesTypesDetailsQuery(moduleTypes);
    const { data: candidateDailyEmailQuota, refetch: candidateDailyEmailQuotaRefetch, isLoading: candidateDailyEmailQuotaLoading } = useGetCandidateDailyEmailQuotaQuery();
    const { data: jobData, refetch: jobDataRefetch, isLoading: jobDataLoading } = useGetJobListQuery();
    const { data: organizationalEmailsData, refetch: organizationalEmailsRefetch } = useGetOrganizationalEmailsQuery();
    const [triggerFeatureCheck, { data: featureData }] = useLazyCheckFeatureAvailabilityQuery();
    const organizationalEmails = organizationalEmailsData?.data;

    const isMobile = useMediaQuery((theme) => theme.breakpoints.down('sm'));
    const [selectedMergeField, setSelectedMergeField] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('user');
    const [massEmailsLeft, setMassEmailsLeft] = useState();
    const [JobOpening, setJobOpening] = useState(false)

    const [subject, setSubject] = useState("");
    const [selectedCandidates, setSelectedCandidates] = useState([]);
    const [selectedOrganizationalEmail, setSelectedOrganizationalEmail] = useState(null);
    const [currentSignature, setCurrentSignature] = useState("");

    const [mergeFieldCategories, setMergeFieldCategories] = useState({});

    useEffect(() => {
            triggerFeatureCheck("unsubscribe_link");
        }, []);
    
    useEffect(() => {
        webformDataRefetch();
        if (!webformData?.data) return;

        const newMergeFieldCategories = {};

        webformData.data.forEach((module) => {
            const moduleKey = module.module_type.replace("_", " ");
            if (!newMergeFieldCategories[moduleKey]) {
                newMergeFieldCategories[moduleKey] = [];
            }

            module.form.forEach((section) => {
                if (section.name == "Experience" || section.name == "Education") {
                    return;
                }
                section.fields.forEach((field) => {
                    newMergeFieldCategories[moduleKey].push({
                        label: field.label,
                        value: `\${${module.module_type}_${field.name}}`,
                    });
                });
            });
        });

        // 🔹 Add static field for "job opening"
        if (!newMergeFieldCategories["job opening"]) {
            newMergeFieldCategories["job opening"] = [];
        }
        newMergeFieldCategories["job opening"].push({
            label: "Link",
            value: `\${job_opening_job_link}`,
        },
            {
                label: "Company",
                value: `\${job_opening_company}`,
            },
            {
                label: "Assessment",
                value: `\${job_opening_assessment}`,
            },
            {
                label: "Pipeline",
                value: `\${job_opening_pipeline}`,
            },
            {
                label: "Board",
                value: `\${job_opening_job_boards}`,
            },
            {
                label: "Webform",
                value: `\${job_opening_webform}`,
            }
        );

        if (!newMergeFieldCategories.candidate) {
            newMergeFieldCategories.candidate = [];
        }
        newMergeFieldCategories.candidate.push({
            label: "Source",
            value: `\${candidate_source}`,
        },
            {
                label: "Resume",
                value: `\${candidate_resume}`,
            },
            {
                label: "Cover Letter",
                value: `\${candidate_cover_letter}`,
            },
            {
                label: "Certificate",
                value: `\${candidate_certificate}`,
            },
            {
                label: "Pipeline Stage",
                value: `\${candidate_pipeline_stage}`,
            },
            {
                label: "Pipeline Stage Status",
                value: `\${candidate_pipeline_stage_status}`,
            },
            {
                label: "Job",
                value: `\${candidate_job}`,
            },
            {
                label: "Experiences",
                value: `\${candidate_experience}`,
            },
            {
                label: "Educations",
                value: `\${candidate_education}`,
            },
        );
        // Add User fields
        if (!newMergeFieldCategories.user) {
            newMergeFieldCategories.user = [];
        }
        newMergeFieldCategories.user.push(
            {
                label: "User Name",
                value: `\${user_username}`,
            },
            {
                label: "User First name",
                value: `\${user_first_name}`,
            },
            {
                label: "User Last Name",
                value: `\${user_last_name}`,
            },
            {
                label: "User Email",
                value: `\${user_email}`,
            },
            {
                label: "User Mobile",
                value: `\${user_mobile}`,
            },
            {
                label: "User Role",
                value: `\${user_role}`,
            },
            {
                label: "User Designation",
                value: `\${user_designation}`,
            },
            {
                label: "User Department",
                value: `\${user_department}`,
            },
        );
        // Add Contact fields
        if (!newMergeFieldCategories.contacts) {
            newMergeFieldCategories.contacts = [];
        }
        newMergeFieldCategories.contacts.push(
            {
                label: "Name",
                value: `\${contact_name}`,
            },
            {
                label: "Mobile",
                value: `\${contact_mobile}`,
            },
            {
                label: "Email",
                value: `\${contact_email}`,
            },
        );
        // console.log(typeof newMergeFieldCategories, "newMergeFieldCategories", newMergeFieldCategories);
        setMergeFieldCategories(newMergeFieldCategories);
    }, [webformData]);

    useEffect(() => {
        if (
            candidateDailyEmailQuota?.data?.daily_limit !== undefined &&
            candidateDailyEmailQuota?.data?.emails_sent !== undefined
        ) {
            // Add a timeout to update massEmailsLeft after 1 second
            const timeoutId =
                setMassEmailsLeft(
                    candidateDailyEmailQuota.data.daily_limit - candidateDailyEmailQuota.data.emails_sent
                ); // 1000ms = 1 second

            // Cleanup timeout if component unmounts or data changes
            return () => clearTimeout(timeoutId);
        }
    }, [candidateDailyEmailQuota]);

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

    const { open, handleClose, candidateData } = props;

    // Custom close handler that resets signature tracking
    const handleCustomClose = () => {
        resetSignatureTracking();
        setFormData({
            emails: "",
            body: "",
            subject: "",
            from: "",
            unsubscribe_link: true
        });
        // Reset subject state
        setSubject("");
        handleClose();
    };

    useEffect(() => {
        // Only refetch template details if the query has been started
        if (emailTemplateId !== skipToken) {
            emailTemplateDetailsRefetch();
        }
        emailSettingDataRefetch();
        candidateDailyEmailQuotaRefetch();
        jobDataRefetch();
        organizationalEmailsRefetch();
        if (emailTemplateDetails) {
            let bodyContent = emailTemplateDetails.message || "";
            
            // Reset current signature tracking when template changes
            setCurrentSignature("");
            
            // Handle signature logic based on template's add_signature setting
            if (emailTemplateDetails.add_signature === true) {
                // If template has add_signature: true, find signature from organizational email
                let signatureToUse = "";
                if (emailTemplateDetails.from_email && organizationalEmails) {
                    const orgEmail = organizationalEmails.find(orgEmail => 
                        orgEmail.email === emailTemplateDetails.from_email
                    );
                    if (orgEmail && orgEmail.signature) {
                        signatureToUse = orgEmail.signature;
                    }
                }
                
                if (signatureToUse) {
                    bodyContent = bodyContent ? `${bodyContent}<br/><br/>${signatureToUse}` : signatureToUse;
                    setCurrentSignature(signatureToUse);
                }
            } else if (emailTemplateDetails.add_signature === false) {
                // If template explicitly sets add_signature: false, don't add any signature
                // Just keep the message content without signature
            } else if (selectedOrganizationalEmail && selectedOrganizationalEmail.signature) {
                // If template doesn't have add_signature setting or it's null, use organizational signature
                bodyContent = bodyContent ? `${bodyContent}<br/><br/>${selectedOrganizationalEmail.signature}` : selectedOrganizationalEmail.signature;
                setCurrentSignature(selectedOrganizationalEmail.signature);
            }
            
            setSubject(emailTemplateDetails.subject || ""); // Update subject state
            
            // Set from email directly from template
            const fromEmail = emailTemplateDetails.from_email || "";
            
            // Set attachment category and subcategory
            setSelectedAttachmentCategory(emailTemplateDetails.attachment_category || '');
            setSelectedAttachmentSubcategory(emailTemplateDetails.attachment_subcategory || '');
            
            // Handle attachment URL - if it's a URL, show the filename
            if (emailTemplateDetails.attachment) {
                const attachmentUrl = emailTemplateDetails.attachment;
                const filename = attachmentUrl.split('/').pop(); // Get filename from URL
                setUploadedFileName(filename);
                setUploaded(true);
            } else {
                setUploadedFileName("");
                setUploaded(false);
            }
            
            setFormData(prev => ({
                ...prev,
                body: bodyContent, // Set body content with appropriate signature logic
                subject: emailTemplateDetails.subject || "",
                unsubscribe_link: emailTemplateDetails?.unsubscribe_link || false,
                from: fromEmail, // Set the from email address
                attachment: emailTemplateDetails.attachment || null, // Set attachment URL or null
                attachment_category: emailTemplateDetails.attachment_category || '',
                attachment_subcategory: emailTemplateDetails.attachment_subcategory || ''
            }));
        }
    }, [emailTemplateId, emailTemplateDetails, selectedOrganizationalEmail]);

    useEffect(() => {
        if (props.candidateData && props.candidateData.length > 0) {
            setSelectedCandidates(props.candidateData);
        }
    }, [props.candidateData, open]);

    const handleChange = (name, value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Handle "from" field selection to fetch organizational email signature
        if (name === "from") {
            if (!value) {
                // Clear signature if "from" field is cleared
                setSelectedOrganizationalEmail(null);
                setFormData(prev => ({
                    ...prev,
                    body: updateEmailBodyWithSignature(prev.body, "")
                }));
                setCurrentSignature("");
                return;
            }
            
            if (emailSettingData && organizationalEmails) {
                const selectedEmailSetting = emailSettingData.find(emailSetting => emailSetting.sender_mail === value);
                
                if (selectedEmailSetting) {
                    const organizationalEmail = organizationalEmails.find(orgEmail => 
                        orgEmail.email === value
                    );
                    
                    if (organizationalEmail) {
                        setSelectedOrganizationalEmail(organizationalEmail);
                        
                        // Handle signature replacement
                        if (organizationalEmail.signature) {
                            setFormData(prev => ({
                                ...prev,
                                body: updateEmailBodyWithSignature(prev.body, organizationalEmail.signature)
                            }));
                            
                            // Update current signature
                            setCurrentSignature(organizationalEmail.signature);
                        } else {
                            // Clear signature if no signature found
                            setFormData(prev => ({
                                ...prev,
                                body: updateEmailBodyWithSignature(prev.body, "")
                            }));
                            setCurrentSignature("");
                        }
                    } else {
                        // Clear signature if no organizational email found
                        setSelectedOrganizationalEmail(null);
                        setFormData(prev => ({
                            ...prev,
                            body: updateEmailBodyWithSignature(prev.body, "")
                        }));
                        setCurrentSignature("");
                    }
                } else {
                    // Clear signature if no email setting found
                    setSelectedOrganizationalEmail(null);
                    setFormData(prev => ({
                        ...prev,
                        body: updateEmailBodyWithSignature(prev.body, "")
                    }));
                    setCurrentSignature("");
                }
            }
        }
    };


    const handleSubjectChange = (e) => {
        setSubject(e.target.value);
        setFormData(prev => ({
            ...prev,
            subject: e.target.value
        }));
    };

    //     const handleSubjectChange = (e) => {
    //   setSubject(e.target.value);
    //   setFormData(prev => ({ ...prev, subject: e.target.value }));
    // };

    const stripHtmlTags = (str) => {
        if (!str) return '';
        return str.replace(/<\/?[^>]+(>|$)/g, "");
    };

    // Function to add or replace signature in email body
    const updateEmailBodyWithSignature = (currentBody, newSignature) => {
        let updatedBody = currentBody;
        
        // Remove previous signature if it exists
        if (currentSignature) {
            updatedBody = updatedBody.replace(currentSignature, '');
            // Clean up any extra line breaks
            updatedBody = updatedBody.replace(/<br\/><br\/>$/, '');
        }
        
        // Add new signature
        if (newSignature) {
            updatedBody = updatedBody ? `${updatedBody}<br/><br/>${newSignature}` : newSignature;
        }
        
        return updatedBody;
    };

    const handleSubmit = async () => {
        const emails = selectedCandidates.map(
            c => c.webform_candidate_data['Personal Details'].email
        );

        // Check if required fields are filled
        if (!formData.from) {
            showToast("error", "Please select a 'From' email address");
            return;
        }

        if (!formData.body) {
            showToast("error", "Please enter email body content");
            return;
        }

        if (!formData.subject) {
            showToast("error", "Please enter email subject");
            return;
        }

        if (!selectedCandidates || selectedCandidates.length === 0) {
            showToast("error", "Please select at least one candidate to send email to");
            return;
        }

        const emailTemplate = stripHtmlTags(emailTemplateDetails?.message) || formData.body;
        const placeholders = emailTemplate.match(/\${(.*?)}/g)?.map(ph => ph.replace(/\${|}/g, '').trim()) || [];

        // Create FormData for file upload support
        const formDataPayload = new FormData();
        
        // Add all the fields to FormData
        // Send template as an object with message and subject
        formDataPayload.append('tamplate', JSON.stringify({
            message: formData.body,
            subject: formData.subject
        }));
        formDataPayload.append('emails', JSON.stringify(emails));
        formDataPayload.append('body', formData.body);
        formDataPayload.append('from', formData.from);
        if (formData.job_id) formDataPayload.append('job_id', formData.job_id);
        formDataPayload.append('unsubscribe_link', formData.unsubscribe_link);
        formDataPayload.append('subject', subject);
        
        // Add candidate IDs individually (FormData will treat multiple values with same key as array)
        selectedCandidates.forEach(candidate => {
            formDataPayload.append('candidate_id', candidate.id);
        });
        
        formDataPayload.append('placeholders', JSON.stringify(placeholders));
        
        // Add attachment if it exists
        if (formData.attachment) {
            formDataPayload.append('attachment', formData.attachment);
        }
        if (formData.attachment_category) {
            formDataPayload.append('attachment_category', formData.attachment_category);
        }
        if (formData.attachment_subcategory) {
            formDataPayload.append('attachment_subcategory', formData.attachment_subcategory);
        }

        try {
            const response = await sendEmailToCandidates(formDataPayload);
            if (response.error) {
                showToast("error", response.error.data);
            }
            if (response.data.code === 200) {
                showToast("success", "send email successfully!");
            }
            handleCustomClose();
        } catch (error) {
            if (error && error.status === 500) {
                showToast("error", "Internal Server Error. Please try again later.");
            } else if (error && error.status === 403 && error.data.message === "EmailSmtp for the user does not exist.") {
                showToast("error", "Email SMTP configuration for the user does not exist.");
            }
        }
    };


    const handleCopyMergeField = () => {
        navigator.clipboard.writeText(selectedMergeField)
        showToast("success", "Merge field copied to clipboard.")
    }

    // Attachment category modal handlers
    const handleAttachmentCategoryOpen = () => {
        setAttachmentModalOpen(true);
    }

    const handleAttachmentCategoryClose = () => {
        setAttachmentModalOpen(false);
    }

    const handleAttachmentCategorySave = async ({ category, subcategory }) => {
        setSelectedAttachmentCategory(category);
        setSelectedAttachmentSubcategory(subcategory);
        handleChange('attachment_category', category);
        handleChange('attachment_subcategory', subcategory);
        setAttachmentModalOpen(false);
        showToast("success", "Attachment category updated successfully.");
    }

    // Function to handle form data changes
    const handleChangeFormData = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handlemailfilter= (body)=>{
        
        // Check if the body contains job_opening merge fields
        const jobOpeningPattern = /\$\{job_opening_[^}]+\}/g;
        const hasJobOpeningFields = jobOpeningPattern.test(body);
        
        // Set JobOpening state based on whether job_opening fields are found
        // setJobOpening(hasJobOpeningFields);
        if (hasJobOpeningFields){
            setJobOpening(true)
        }
        else{
            setJobOpening(false)
        }
        
    }

    // useEffect(() => {
    //     emailTemplateDetailsRefetch()
    //   },[emailTemplateId])
    // if (candidateDailyEmailQuotaLoading) {
    //     return <CircularProgress />
    // }
    return (
        <>
            {/* <ToastContainer /> */}
            <Dialog fullScreen open={open} onClose={handleCustomClose} TransitionComponent={Transition} sx={{ mt: 10, minWidth: isMobile ? '80vw' : '600px' }}>

                <AppBar sx={{ position: 'relative' }} style={{ backgroundColor: '#fff' }}>
                    <Toolbar>
                        <IconButton edge="start" color="secondary" onClick={handleCustomClose} aria-label="close">
                            <CloseIcon />
                        </IconButton>
                        <Grid container spacing={3}>
                            <Grid item md={8} style={{ display: 'flex', alignItems: 'center' }}>
                                <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div" style={{ color: '#000' }}>
                                    Send Email
                                </Typography>
                            </Grid>
                        </Grid>
                    </Toolbar>
                </AppBar>
                <Grid>
                    <Grid container sx={{ mt: 3, mb: 2 }} style={{ display: "flex", justifyContent: "center" }} spacing={2}>
                        <Grid item md={8}>
                            <Card style={{ backgroundColor: "#fff", marginBottom: '16px', border: '1px solid #e0e0e0' }}>
                                <CardContent sx={{ py: 2 }}>
                                    <Grid container spacing={4} style={{ display: "flex", alignItems: "center" }}>
                                        <Grid item xs={12} sm={6} style={{ textAlign: isMobile ? 'center' : 'left' }}>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px', mb: 0.5 }}>
                                                Mass emails left for the day
                                            </Typography>
                                            <Typography variant="h4" color="primary" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                                                {massEmailsLeft}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} sm={6} style={{ textAlign: isMobile ? 'center' : 'left' }}>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px', mb: 0.5 }}>
                                                Candidates selected
                                            </Typography>
                                            <Typography variant="h4" color="primary" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                                                {selectedCandidates.length}
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                    <Grid container sx={{ mt: 5, mb: 5 }} style={{ display: "flex", justifyContent: "center" }} spacing={2}>
                        <Grid item md={8}>
                            <Card style={{ backgroundColor: "#f9f9f9", height: 'auto' }}>
                                <CardContent>
                                    <Grid container sx={{ mt: 3 }} style={{ display: "flex", alignItems: "center" }} spacing={2}>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant='subtitle1' sx={{ backgroundColor: 'transparent !important' }}>
                                                From :
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={9}>
                                            <FormControl sx={{ m: 1, width: '100%' }} required>
                                                <InputLabel id="demo-multiple-name-label">Select From</InputLabel>
                                                <Select
                                                    select
                                                    id="standard-required"
                                                    label="Select From"
                                                    variant="standard"
                                                    name="from"
                                                    value={formData.from || ""}
                                                    fullWidth
                                                    onChange={(e) => handleChange("from", e?.target?.value)}
                                                    input={<OutlinedInput label="Select From" />}
                                                    MenuProps={MenuProps}
                                                >
                                                    {emailSettingData?.map((e) =>
                                                        <MenuItem key={e.id} value={e.id}>
                                                            {e.sender_mail}
                                                        </MenuItem>)}
                                                </Select>
                                            </FormControl>
                                            {/* <TextField sx={{ m: 1 }} id="outlined-basic" name="emails" label="To" variant="outlined" fullWidth placeholder='@gmail.com' onChange={(e)=>handleChange(e?.target?.name,e?.target?.value)} defaultValue={props.candidateData?.data.email} disabled /> */}
                                        </Grid>
                                    </Grid>
                                    <Grid container sx={{ mt: 1 }} style={{ display: "flex", alignItems: "center" }} spacing={2}>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant='subtitle1' sx={{ backgroundColor: 'transparent !important' }}>
                                                Choose Email Template :
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={9}>
                                            <FormControl sx={{ m: 1, width: '100%' }}>
                                                <InputLabel id="demo-multiple-name-label">Choose Email Template</InputLabel>
                                                <Select
                                                    select
                                                    id="standard-required"
                                                    label="Select Email Template"
                                                    variant="standard"
                                                    name="email_temp_id"
                                                    // SelectProps={{
                                                    //     native: true
                                                    // }}
                                                    fullWidth
                                                    onChange={(e) => setEmailTemplateId(e?.target?.value)}
                                                    input={<OutlinedInput label="Select Email Template" />}
                                                    MenuProps={MenuProps}
                                                >
                                                    {emailTemplateData?.data?.map((e) =>
                                                        <MenuItem key={e.id} value={e.id}>
                                                            {e.name}
                                                        </MenuItem>)}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                    </Grid>
                                    <Grid container sx={{ mt: 3 }} style={{ display: "flex", alignItems: "center" }} spacing={2}>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant='subtitle1' sx={{ backgroundColor: 'transparent !important' }}>
                                                To :
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={9}>

                                            <Autocomplete
                                                multiple
                                                id="size-small-outlined-multi"
                                                sx={{ m: 1, width: '100%' }}
                                                options={[props.candidateData]}
                                                getOptionLabel={option => {
                                                    const firstName = option?.webform_candidate_data?.['Personal Details']?.first_name || option?.first_name || '';
                                                    const lastName = option?.webform_candidate_data?.['Personal Details']?.last_name || option?.last_name || '';
                                                    return `${firstName} ${lastName}`.trim() || `Candidate #${option?.id}`;
                                                }}
                                                value={selectedCandidates}
                                                onChange={(event, newValue) => setSelectedCandidates(newValue)}
                                                renderInput={(params) => (
                                                    <TextField {...params} label="Size small" placeholder="Favorites" />
                                                )}
                                            />
                                            {/* <TextField sx={{ m: 1 }} id="outlined-basic" name="emails" label="To" variant="outlined" fullWidth placeholder='@gmail.com' onChange={(e)=>handleChange(e?.target?.name,e?.target?.value)} defaultValue={props.candidateData?.data.email} disabled /> */}
                                        </Grid>
                                    </Grid>
                                    {JobOpening ?
                                        <Grid container sx={{ mt: 1 }} style={{ display: "flex", alignItems: "center" }} spacing={2}>
                                            <Grid item xs={12} md={3}>
                                                <Typography variant='subtitle1' sx={{ backgroundColor: 'transparent !important' }}>
                                                    Select a Job Opening :
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={12} md={9}>
                                                <FormControl sx={{ m: 1, width: '100%' }}>
                                                    <InputLabel id="demo-multiple-name-label">Search for Job Openings</InputLabel>
                                                    <Select
                                                        select
                                                        id="standard-required"
                                                        label="Search for Job Openings"
                                                        variant="standard"
                                                        name="job_id"
                                                        // SelectProps={{
                                                        //     native: true
                                                        // }}
                                                        fullWidth
                                                        onChange={(e) => handleChange("job_id", e?.target?.value)}
                                                        input={<OutlinedInput label="Search for Job Openings" />}
                                                        MenuProps={MenuProps}
                                                    >
                                                        {jobData?.map((e) =>
                                                            <MenuItem key={e.id} value={e.id}>
                                                                {e.dynamic_job_data["Create Job"]?.title}
                                                            </MenuItem>)}
                                                    </Select>
                                                </FormControl>
                                            </Grid>
                                        </Grid>
                                        : ""}           
                                    <Grid container sx={{ mt: 3 }} style={{ display: "flex", alignItems: "center" }}>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant='subtitle1' sx={{ backgroundColor: 'transparent !important' }}>
                                                Subject :
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={9}>
                                            <TextField
                                                sx={{ m: 1, width: '100%' }}
                                                id="outlined-basic"
                                                name="subject"
                                                label="Subject"
                                                variant="outlined"
                                                fullWidth
                                                placeholder='Type your subject here...'
                                                onChange={handleSubjectChange}
                                                value={subject} // Added value attribute
                                                InputLabelProps={{ shrink: true }}
                                            />
                                        </Grid>
                                    </Grid>

                                    <Grid container sx={{ mt: 3 }} style={{ display: "flex", alignItems: "center" }}>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant='subtitle1' sx={{ backgroundColor: 'transparent !important' }}>
                                                Attach Files
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={9}>
                                            <input
                                                type="file"
                                                id="file-upload-bulk"
                                                style={{ display: 'none' }}
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file) {
                                                        setUploaded(true);
                                                        setUploadedFileName(file.name);
                                                        handleChangeFormData("attachment", file);
                                                    } else {
                                                        setUploaded(false);
                                                        setUploadedFileName("");
                                                        handleChangeFormData("attachment", null);
                                                    }
                                                }}
                                                accept="image/*,audio/*,video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain"
                                            />
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                startIcon={<AttachFileIcon />}
                                                onClick={() => document.getElementById('file-upload-bulk').click()}
                                                sx={{ m: 1, width: '100%' }}
                                            >
                                                Choose File
                                            </Button>
                                            {uploadedFileName && (
                                                <Chip
                                                    label={uploadedFileName}
                                                    onDelete={() => {
                                                        setUploaded(false);
                                                        setUploadedFileName("");
                                                        handleChangeFormData("attachment", null);
                                                        // Reset the file input
                                                        document.getElementById('file-upload-bulk').value = '';
                                                    }}
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            )}
                                        </Grid>
                                    </Grid>
                        
                                    {/* Attachment Category Section */}
                                    <Grid container sx={{ mt: 3 }} style={{ display: "flex", alignItems: "center" }}>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant='subtitle1' sx={{ backgroundColor: 'transparent !important' }}>
                                                Attachment Category
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={9}>
                                            <Button
                                                variant="outlined"
                                                onClick={handleAttachmentCategoryOpen}
                                                sx={{ 
                                                    justifyContent: 'flex-start',
                                                    textTransform: 'none',
                                                    m: 1,
                                                    width: '100%'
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
                                        </Grid>
                                    </Grid>

                                    <Grid container sx={{ mt: 3 }} style={{ display: "flex", alignItems: "center" }}>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant='subtitle1' sx={{ backgroundColor: 'transparent !important' }}>
                                                Email Body :
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={9}>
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
                                                                    <ContentCopy />
                                                                </IconButton>
                                                            ),
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                            <Box
                                                sx={{
                                                    minHeight: 300,
                                                    height: 'auto',
                                                    m: 1,
                                                    '& .ql-container': { minHeight: 300 },
                                                    '& .ql-editor': { minHeight: 220, overflowY: 'auto' }
                                                }}
                                            >
                                                <ReactQuill
                                                    theme="snow"
                                                    modules={modules}
                                                    formats={formats}
                                                    value={formData.body}
                                                    name="body"
                                                    onChange={e => {
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            body: e
                                                        }));
                                                        handlemailfilter(e)
                                                    }}
                                                    style={{ width: '100%' }}
                                                />
                                            </Box>
                                            {/* <RichTextEditer /> */}
                                        </Grid>
                                    </Grid>

                                    <Grid container sx={{ mt: 7 }} style={{ display: "flex", alignItems: "center" }}>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant='subtitle1' sx={{ backgroundColor: 'transparent !important' }}>
                                                Unsubscribe Link
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={9}>
                                            <ToggleButton
                                                sx={{ marginLeft: 11.5, width: 20, height: 20 }}
                                                // width={20}
                                                // height={20}
                                                size="medium"
                                                value="check"
                                                disabled={!featureData?.isAvailable}
                                                selected={featureData?.isAvailable && formData.unsubscribe_link === true}
                                                onChange={(e, toggled) => handleChange("unsubscribe_link", !formData.unsubscribe_link)}
                                            >
                                                {featureData?.isAvailable && formData.unsubscribe_link === true ? <Check fontSize="small" /> : ""}
                                            </ToggleButton>
                                        </Grid>
                                    </Grid>
                                    {/* <Grid container sx={{ mt: 3 }} style={{ display: "flex", alignItems: "center" }}>
                                    <Grid item md={3}>
                                        <Typography variant='subtitle1'>
                                            Attechment :
                                        </Typography>
                                    </Grid>
                                    <Grid item md={9}>
                                        <TextField id="outlined-basic" type="file" label="Attechment" variant="outlined" fullWidth defaultValue="" />
                                    </Grid>
                                </Grid> */}
                                    <Box style={{ display: "flex", justifyContent: "center" }} sx={{ mt: isMobile ? 12 : 8 }}>
                                        {/* {massEmailsLeft  selectedCandidates.length ? */}
                                        <Button variant="contained" sx={{ width: "100%", maxWidth: "200px" }} onClick={(e) => handleSubmit()}>Send</Button>
                                        {/* :
                                            <Button variant="contained"  sx={{ width: "100%", maxWidth: "200px" }} onClick={(e) => handleSubmit()}>Send</Button>
                                        } */}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Grid>

            </Dialog>
            
            {/* Attachment Category Modal */}
            <AttachmentCategoryModal
                open={attachmentModalOpen}
                handleClose={handleAttachmentCategoryClose}
                onSave={handleAttachmentCategorySave}
                selectedCategory={selectedAttachmentCategory}
                selectedSubcategory={selectedAttachmentSubcategory}
            />
        </>
    );
};

export default SendEmailModelBulk;