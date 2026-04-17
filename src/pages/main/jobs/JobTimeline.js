import React, { useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Stack,
    Chip,
    Avatar,
    useTheme,
    CircularProgress
} from '@mui/material';
import {
    PersonAdd as PersonAddIcon,
    Event as EventIcon,
    AssignmentInd,
    Update,
    NoteAlt,
    Call,
    UploadFile,
    HowToReg,
    Assessment,
    TaskAlt,
    EventNote,
    PersonOutline
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useGetJobTimelineQuery } from '../../../redux/services/jobs/JobServices';

// Demo data



const JobTimeline = ({ jobId }) => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { data: apiData, refetch, isLoading, isError } = useGetJobTimelineQuery(jobId);

    useEffect(() => {
        refetch();
    }, [jobId]);
    
    const getActivityConfig = (activityType, activity) => {
        switch (activityType) {
            case 'JOB_CREATED':
                return { icon: AssignmentInd, color: '#4CAF50', title: <>Job Created<b style={{ color: '#4CAF50' }}> {activity.job.dynamic_job_data?.["Create Job"]?.title}</b></> }; // Green
            case 'JOB_UPDATED':
                return { icon: Update, color: '#2196F3', title: <>Job Updated<b style={{ color: '#2196F3' }}> {activity.job.dynamic_job_data?.["Create Job"]?.title}</b></> }; // Blue
            case 'INTERVIEW_SCHEDULED':
                return { icon: EventIcon, color: '#9C27B0', title: <>Interview Scheduled<b style={{ color: '#9C27B0' }}> {activity.interview.dynamic_interview_data?.['Interview Information']?.title}</b></> }; // Purple
            case 'NOTE_ADDED':
                return { icon: NoteAlt, color: '#FF9800', title: <>Note Added<b style={{ color: '#FF9800' }}> {activity.note?.title}</b></> }; // Orange
            case 'CALL_CREATED':
                return { icon: Call, color: '#607D8B', title: <>Call Created<b style={{ color: '#607D8B' }}> {activity.call?.title}</b></> }; // Blue Grey
            case 'DOCUMENT_UPLOADED':
                return { icon: UploadFile, color: '#03A9F4', title: <>Document Uploaded<b style={{ color: '#03A9F4' }}> {activity.document?.title}</b></> }; // Light Blue
            case 'CANDIDATE_JOB_ASSIGNED':  
                return { icon: PersonAddIcon, color: '#2E7D32', title: <>Candidate Job Assigned<b style={{ color: '#2E7D32' }}> {activity.candidate?.webform_candidate_data?.["Personal Details"].first_name}</b></> }; // Dark Green
            case 'JOB_STATUS_UPDATED':
                return { icon: Update, color: '#795548', title: <>Job Status Updated<b style={{ color: '#795548' }}> {activity.job.dynamic_job_data?.["Create Job"]?.title}</b></> }; // Brown
            case 'CANDIDATE_JOB_APPLIED':
                return {
                    icon: HowToReg,
                    color: '#388E3C',
                    title: <>Candidate <b style={{ color: '#388E3C' }}>{activity.candidate.webform_candidate_data?.["Personal Details"].first_name}</b> applied through website for <b style={{ color: '#388E3C' }}>{activity.job.dynamic_job_data?.["Create Job"]?.title}</b></>,
                    jobId: activity.job?.id,
                    candidateId: activity.candidate?.id
                }; // Applied Green
            case 'JOB_ASSESSMENT_UPDATE':
                return { icon: Assessment, color: '#3F51B5', title: <>Job Assessment Updated<b style={{ color: '#3F51B5' }}> {activity.job.dynamic_job_data?.["Create Job"]?.title}</b></> }; // Indigo for professional/reporting
            case 'TASK_CREATED':
                return { icon: TaskAlt, color: '#FFC107', title: <>Task Added<b style={{ color: '#FFC107' }}> {activity.task?.title}</b></> }; // Green - Task added
            case 'EVENT_CREATED':
                    return { icon: EventNote, color: '#FF5722', title: <>Event Created<b style={{ color: '#FF5722' }}> {activity.event?.title}</b></> }; // Deep orange - Calendar event

            default:
                return { icon: PersonOutline, color: '#757575', title: <>Unknown Activity</> }; // Grey for unknown
        }
    };

    const formatDateTime = (dateString) => {
        const date = new Date(dateString);
        return {
            time: date.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }),
            date: date.toLocaleDateString('en-US', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            })
        };
    };

    if (isLoading) {
        return (
            <Box sx={{ px: 2, py: 4, backgroundColor: theme.palette.grey[100], minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError || !apiData?.data) {
        return (
            <Box sx={{ px: 2, py: 4, backgroundColor: theme.palette.grey[100], minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <Typography variant="h6" color="error.main">Failed to load activity feed</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ p: { xs: 0, sm: 3 } }}>
            {apiData.data.length === 0 ? (
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    minHeight: '200px',
                    flexDirection: 'column'
                }}>
                    <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                        No Activity Available
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        There are no activities recorded for this job yet.
                    </Typography>
                </Box>
            ) : (
                <Stack spacing={0}>
                    {apiData.data.map((activity, index) => {
                        const config = getActivityConfig(activity.activity_type, activity);
                        const Icon = config.icon;
                        const { time, date } = formatDateTime(activity.activity_date);
                        const isLastItem = index === apiData.data.length - 1;

                        return (
                            <Box key={activity.id} sx={{ position: 'relative' }}>
                                {/* Date Header if date changes */}
                                {(index === 0 || formatDateTime(apiData.data[index - 1].activity_date).date !== date) && (
                                    <Typography 
                                        variant="caption" 
                                        sx={{ 
                                            display: 'block',
                                            mb: 1,
                                            color: 'text.secondary',
                                            fontWeight: 600
                                        }}
                                    >
                                        {date}
                                    </Typography>
                                )}

                                <Stack 
                                    direction="row" 
                                    spacing={2} 
                                    sx={{ 
                                        position: 'relative',
                                        pb: isLastItem ? 0 : 3
                                    }}
                                >
                                    {/* Timeline Line */}
                                    {!isLastItem && (
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                left: '20px',
                                                top: '40px',
                                                bottom: 0,
                                                width: '2px',
                                                bgcolor: 'grey.200',
                                                zIndex: 0
                                            }}
                                        />
                                    )}

                                    {/* Time and Icon Column */}
                                    <Stack spacing={1} sx={{ width: '100px', position: 'relative', zIndex: 1 }}>
                                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                            {time}
                                        </Typography>
                                        <Avatar 
                                            sx={{ 
                                                width: 40, 
                                                height: 40, 
                                                bgcolor: `${config.color}15`,
                                                color: config.color,
                                                border: `2px solid ${config.color}`
                                            }}
                                        >
                                            <Icon sx={{ fontSize: 20 }} />
                                        </Avatar>
                                    </Stack>

                                    {/* Content */}
                                    <Box sx={{ flex: 1, pt: 0.5 }}>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                fontWeight: 600,
                                                display: 'inline'
                                            }}
                                        >
                                            {config.title}
                                        </Typography> 

                                        {activity.description && (
                                            <Typography 
                                                variant="body2" 
                                                sx={{ 
                                                    color: 'text.secondary',
                                                    whiteSpace: 'pre-line'
                                                }}
                                            >
                                                {activity.description}
                                            </Typography>
                                        )}

                                        {activity.activity_type !== 'CANDIDATE_JOB_APPLIED' && (
                                            <Typography 
                                                variant="body2" 
                                                sx={{ 
                                                    color: 'text.secondary',
                                                    fontSize: '0.875rem',
                                                    fontWeight: 500,
                                                    mt: 0.5,
                                                    // fontStyle: 'italic'
                                                }}
                                            >
                                                by {activity.performed_by.first_name} {activity.performed_by.last_name}
                                            </Typography>
                                        )}

                                        {/* Job or Interview Chips */}
                                        {(activity.candidate || activity.interview || activity.document || activity.pipeline_stage_status || activity.job ) && (
                                        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                            {/* {Array.isArray(activity.candidate) && activity.candidate.map((candidate, idx) => ( */}
                                            {activity.candidate && (
                                                <Chip
                                                    // key={idx}
                                                    size="small"
                                                    label={`${'Candidate'} #${[activity.candidate.webform_candidate_data?.["Personal Details"]?.first_name, activity.candidate.webform_candidate_data?.["Personal Details"]?.last_name].filter(Boolean).join(' ') || activity.candidate.id}`}
                                                    onClick={() => navigate(`/dashboard/candidate/perticularCandidate/${activity.candidate.id}`)}
                                                    sx={{
                                                        bgcolor: `${config.color}15`,
                                                        color: config.color,
                                                        '&:hover': {
                                                            bgcolor: `${config.color}25`,
                                                        }
                                                    }}
                                                />
                                            )}
                                            {/* ))} */}
                                            {activity.job && (
                                                Array.isArray(activity.job) ? (
                                                    activity.job.map((job, idx) => (
                                                        <Chip
                                                            key={idx}
                                                            size="small"
                                                            label={`${job.company_name || 'Job'} #${job.dynamic_job_data?.["Create Job"]?.title || job.id}`}
                                                            onClick={() => navigate(`/dashboard/candidate/jobDetails/${job.id}`)}
                                                            sx={{
                                                                bgcolor: `${config.color}15`,
                                                                color: config.color,
                                                                '&:hover': {
                                                                    bgcolor: `${config.color}25`,
                                                                }
                                                            }}
                                                        />
                                                    ))
                                                ) : (
                                                    <Chip
                                                        size="small"
                                                        label={`${activity.job.company_name || 'Job'} #${activity.job.dynamic_job_data?.["Create Job"]?.title || activity.job.id}`}
                                                        onClick={() => navigate(`/dashboard/candidate/jobDetails/${activity.job.id}`)}
                                                        sx={{
                                                            bgcolor: `${config.color}15`,
                                                            color: config.color,
                                                            '&:hover': {
                                                                bgcolor: `${config.color}25`,
                                                            }
                                                        }}
                                                    />
                                                )
                                            )}
                                                
                                                {activity.interview && (
                                                    <Chip
                                                        size="small"
                                                        label={`Interview #${activity.interview.dynamic_interview_data?.['Interview Information']?.title || activity.interview.id}`}
                                                        onClick={() => navigate(`/dashboard/interviews/perticularInterview/${activity.interview.id}`)}
                                                        sx={{
                                                            bgcolor: `${config.color}15`,
                                                            color: config.color,
                                                            '&:hover': {
                                                                bgcolor: `${config.color}25`,
                                                            }
                                                        }}
                                                    />
                                                )}
                                                {activity.document && (
                                                    <Chip
                                                        size="small"
                                                        label={activity.document}
                                                        sx={{ 
                                                            bgcolor: `${config.color}15`, 
                                                            color: config.color,
                                                            '&:hover': {
                                                                bgcolor: `${config.color}25`,
                                                            }
                                                        }}
                                                    />
                                                )}
                                                {activity.pipeline_stage_status && (
                                                    <>
                                                    <Chip
                                                        size="small"
                                                        label={`${activity.pipeline_stage_status.split(" new:")[0]}`}
                                                        sx={{
                                                            bgcolor: '#607D8B15',
                                                            color: '#607D8B',
                                                            '&:hover': {
                                                                bgcolor: '#607D8B25',
                                                            }
                                                        }}
                                                    />
                                                    <Chip
                                                        size="small"
                                                        label={`${activity.pipeline_stage_status.split(" ")[3]} ${activity.pipeline_stage_status.split(" new:")[1]}`}
                                                        sx={{
                                                            bgcolor: '#03A9F415',
                                                            color: '#03A9F4',
                                                            '&:hover': {
                                                                bgcolor: '#03A9F425',
                                                            }
                                                        }}
                                                    />
                                                    </>
                                                )}
                                            </Stack>
                                        )}
                                    </Box>
                                </Stack>
                            </Box>
                        );
                    })}
                </Stack>
            )}
        </Box>
    );
}
export default JobTimeline;