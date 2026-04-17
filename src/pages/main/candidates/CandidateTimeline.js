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
    PersonAdd,
    Update,
    NoteAlt,
    Call,
    UploadFile,
    WorkOutline,
    TrackChanges,
    TaskAlt,
    EventNote,
    PersonOutline,
    Event
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useGetCandidateTimelineQuery } from '../../../redux/services/candidate/CandidateServices';

// Demo data



const CandidateTimeline = ({ candidateId }) => {
    const theme = useTheme();
    const navigate = useNavigate();
    const { data: apiData, refetch, isLoading, isError } = useGetCandidateTimelineQuery(candidateId);

    useEffect(() => {
        refetch();
    }, [candidateId]);

    const getActivityConfig = (activityType, activity) => {
        if (!activity) {
            return { icon: PersonOutline, color: '#757575', title: <>Unknown Activity</> };
        }

        switch (activityType) {
            case 'CANDIDATE_CREATED': {
                const candidateName = activity.candidate?.webform_candidate_data?.["Personal Details"]?.first_name || 'Unknown Candidate';
                const jobTitle = activity.job?.[0]?.dynamic_job_data?.["Create Job"]?.title || 'Unknown Job';
                return { icon: PersonAdd, color: '#4CAF50', title: <>Candidate <b style={{ color: '#4CAF50' }}> {candidateName}</b> applied through website for <b style={{ color: '#4CAF50' }}> {jobTitle}</b></> }; // Green
            }
            case 'CANDIDATE_UPDATED': {
                const updatedCandidateName = activity.candidate?.webform_candidate_data?.["Personal Details"]?.first_name || 'Unknown Candidate';
                return { icon: Update, color: '#2196F3', title: <>Candidate Updated<b style={{ color: '#2196F3' }}> {updatedCandidateName}</b></> }; // Blue
            }
            case 'INTERVIEW_SCHEDULED': {
                const interviewTitle = activity.interview?.dynamic_interview_data?.["Interview Information"]?.title || 'Unknown Interview';
                return { icon: Event, color: '#9C27B0', title: <>Interview Scheduled<b style={{ color: '#9C27B0' }}> {interviewTitle}</b></> }; // Purple
            }
            case 'NOTE_ADDED': {
                const noteTitle = activity.related_note?.note || 'Unknown Note';
                return { icon: NoteAlt, color: '#FF9800', title: <>Note Added<b style={{ color: '#FF9800' }}> {noteTitle}</b></> }; // Orange
            }
            case 'CALL_CREATED': {
                const callTitle = activity.call?.title || 'Unknown Call';
                return { icon: Call, color: '#607D8B', title: <>Call Created<b style={{ color: '#607D8B' }}> {callTitle}</b></> }; // Blue Grey
            }
            case 'DOCUMENT_UPLOADED': {
                const documentTitle = activity.document || 'Unknown Document';
                return { icon: UploadFile, color: '#03A9F4', title: <>Document Uploaded<b style={{ color: '#03A9F4' }}> {documentTitle}</b></> }; // Light Blue
            }
            case 'CANDIDATE_JOB_ASSIGNED': {
                const assignedCandidateName = activity.candidate?.webform_candidate_data?.["Personal Details"]?.first_name || 'Unknown Candidate';
                return { icon: WorkOutline, color: '#2E7D32', title: <>Candidate Job Assigned<b style={{ color: '#2E7D32' }}> {assignedCandidateName}</b></> }; // Dark Green
            }
            case 'CANDIDATE_PIPELINE_STATUS_UPDATED': {
                const pipelineStage = activity.candidate?.pipeline_stage || 'Unknown Stage';
                return { icon: TrackChanges, color: '#795548', title: <>Candidate Pipeline Status Updated<b style={{ color: '#795548' }}> {pipelineStage}</b></> }; // Brown
            }
            case 'TASK_CREATED': {
                const taskTitle = activity.related_task?.subject || 'Unknown Task';
                return { icon: TaskAlt, color: '#FFC107', title: <>Task Added<b style={{ color: '#FFC107' }}> {taskTitle}</b></> }; // Green - Task added
            }
            case 'EVENT_CREATED': {
                const eventTitle = activity.related_event?.subject || 'Unknown Event';
                return { icon: EventNote, color: '#FF5722', title: <>Event Created<b style={{ color: '#FF5722' }}> {eventTitle}</b></> };
            }
            default:
                return { icon: PersonOutline, color: '#757575', title: <>Unknown Activity</> }; // Grey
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

    // Get candidate name from the first activity
    const getCandidateName = () => {
        if (apiData?.data?.[0]?.candidate) {
            const candidate = apiData.data[0].candidate;
            const firstName = candidate.first_name || '';
            const lastName = candidate.last_name || '';
            const middleName = candidate.middle_name || '';

            return [firstName, middleName, lastName].filter(Boolean).join(' ') || `Candidate #${candidate.id}`;
        }
        return `Candidate #${candidateId}`;
    };

    // Get candidate details for display
    const getCandidateDetails = (candidate) => {
        const details = [];

        if (candidate.email) details.push(candidate.email);
        if (candidate.mobile) details.push(candidate.mobile);
        if (candidate.phone) details.push(candidate.phone);
        if (candidate.current_job_title) details.push(candidate.current_job_title);
        if (candidate.pipeline_stage) details.push(`Stage: ${candidate.pipeline_stage}`);

        return details;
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
                        There are no activities recorded for this candidate yet.
                    </Typography>
                </Box>
            ) : (
                <Stack spacing={0}>
                {apiData.data.map((activity, index) => {
                    const config = getActivityConfig(activity?.activity_type, activity);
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
                                            mb: 0.5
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
                                    {activity.activity_type !== 'CANDIDATE_CREATED' && (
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
                                            by {activity?.performed_by?.first_name} {activity?.performed_by?.last_name}
                                        </Typography>
                                    )}

                                    {/* Job or Interview Chips */}
                                    {(activity.job?.length > 0 || activity.interview || activity.document || activity.pipeline_stage_status) && (
                                        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                            {activity.job?.map((job, idx) => (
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
                                            ))}
                                            {activity.interview && (
                                                <Chip
                                                    size="small"
                                                    label={`Interview #${activity.interview.dynamic_interview_data?.["Interview Information"]?.title || activity.interview.id}`}
                                                    onClick={() => navigate(`/dashboard/interviews/perticularInterview/${activity.interview}`)}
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
                                                        label={`${activity.pipeline_stage_status.split(" ")[2]} ${activity.pipeline_stage_status.split(" ")[3]}`}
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
export default CandidateTimeline;