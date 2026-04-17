import React, { useState } from "react";
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    RadioGroup,
    Radio,
    FormControlLabel,
    TextField,
    Button,
    Rating,
    CircularProgress,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
} from "@mui/material";
import { CheckCircleOutline, InfoOutlined } from "@mui/icons-material";
import { useParams, useSearchParams } from "react-router-dom";
// import { useGetInterviewDetailsQuery, useSubmitFeedbackMutation } from "../../redux/services/interview/InterviewServices";
import { showToast } from "../../utils/toast";
import { useGetInterviewDetailsQuery } from "../../redux/services/interview/InterviewServices";
import { useSubmitFeedbackMutation, useGetInterviewFeedbackCheckQuery } from "../../redux/services/headless/HeadlessServices";
import edjobster09 from "../../assets/images/edjobster09.png"

const InterviewFeedback = () => {
    const { interviewId, interviewr_id: interviewerId, candidate_id: candidateId } = useParams();
    const [searchParams] = useSearchParams();
    const action = searchParams.get('action');
    const isInterviewNotDone = action === 'interviewnotdone';

    const [rating, setRating] = useState("");
    const [recommend, setRecommend] = useState("");
    const [evaluation, setEvaluation] = useState("");
    const [interviewNotDoneReason, setInterviewNotDoneReason] = useState("");
    const [interviewNotDoneComment, setInterviewNotDoneComment] = useState("");
    const [, setIsLoading] = useState(false);
    const [submitFeedback] = useSubmitFeedbackMutation();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Check if feedback already exists on page load
    const { data: feedbackCheckData } = useGetInterviewFeedbackCheckQuery(
        { interviewId, interviewerId, candidateId },
        { skip: !interviewId || !interviewerId || !candidateId }
    );

    const { data: interviewData, isError, error } = useGetInterviewDetailsQuery(interviewId, { skip: !interviewId });
    // console.log('Interview Data:', interviewData);
    // console.log('Feedback Check Data:', feedbackCheckData);

    const basicInfo = interviewData?.interview?.dynamic_interview_data?.basic_info;
    const schedule = interviewData?.interview?.dynamic_interview_data?.schedule || interviewData?.candidateStatus?.[0]?.interview?.schedule;
    const position = basicInfo?.job?.name || interviewData?.candidateStatus?.[0]?.interview?.title || "-";
    const company = interviewData?.candidateStatus?.[0]?.interview?.company_name || "-";
    const mode = basicInfo?.mode_of_interview || interviewData?.candidateStatus?.[0]?.interview?.interview_type || "-";
    const candidateList = (basicInfo?.candidate || interviewData?.interviewerStatus?.[0]?.interview?.candidate || []) || [];
    const matchedCandidate = candidateList.find((c) => String(c?.id ?? c?.candidate_id ?? c?.candidateId) === String(candidateId));
    const candidates = matchedCandidate ? ((matchedCandidate?.name || "").trim() || "-") : "-";

    const formatDate = (d) => {
        if (!d) return "-";
        const dt = new Date(d);
        if (Number.isNaN(dt.getTime())) return d;
        return dt.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "2-digit" });
    };

    const formatTime = (t) => {
        if (!t) return "-";
        const parts = t.split(":");
        if (parts.length < 2) return t;
        let h = Number(parts[0]);
        const m = parts[1];
        const ampm = h >= 12 ? "PM" : "AM";
        h = h % 12 || 12;
        return `${h}:${m} ${ampm}`;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation based on action type
        if (isInterviewNotDone) {
            if (!interviewNotDoneReason || !interviewNotDoneComment) {
                showToast("error", "Please fill in all required fields (reason and comment)");
                return;
            }
        } else if (!rating || !recommend || !evaluation) {
            showToast("error", "Please fill in all required fields (rating, recommendation, and evaluation)");
            return;
        }

        setIsLoading(true);
        setIsSubmitting(true);
        try {
            const submissionData = {
                interviewId,
                interviewer: interviewerId,
                candidate: candidateId,
            };

            if (isInterviewNotDone) {
                submissionData.reason = interviewNotDoneReason;
                submissionData.comments = interviewNotDoneComment;
                submissionData.action = 'interviewnotdone';
            } else {
                submissionData.rating = Number(rating);
                submissionData.comments = evaluation;
                submissionData.recommend = recommend;
            }

            await submitFeedback(submissionData).unwrap();

            // Success: assume 201 created from backend on unwrap
            showToast("success", isInterviewNotDone ? "Interview not done report submitted successfully." : "Feedback submitted successfully.");
            setIsSubmitted(true);
            setRating('');
            setRecommend('');
            setEvaluation('');
            setInterviewNotDoneReason('');
            setInterviewNotDoneComment('');
        } catch (error) {
            console.error('Error submitting feedback:', error);
            const msg = error?.data?.detail || 'Failed to submit feedback. Please try again.';
            showToast("error", msg);
        } finally {
            setIsLoading(false);
            setIsSubmitting(false);
        }
    };

    return (
        <Box sx={{ maxWidth: 800, mx: "auto", mt: 4, p: 2 }}>
            <Typography variant="subtitle1" sx={{ color: "text.secondary", mb: 3, textAlign: "center",display:"flex",justifyContent:"center" }}>
            <img
                src={edjobster09}
                alt="Edjobster"
                width="40%"
            />
            </Typography>
            <Typography variant="subtitle1" sx={{ color: "text.secondary", mb: 3, textAlign: "center" }}>
                Interview Management
            </Typography>
            {/* Header */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight="bold">
                        Interview Feedback
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Please provide your feedback for this interview
                    </Typography>
                </CardContent>
            </Card>

            {/* Error State - Interview Not Found */}
            {isError && (
                <Card sx={{ mb: 3 }}>
                    <CardContent>
                        <Typography variant="h6" fontWeight="bold" gutterBottom color="error.main">
                            Interview Not Found
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            {error?.data?.detail || "No Interview matches the given query."}
                        </Typography>
                        <Box sx={{ mt: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                            <Typography variant="body2" color="error.dark" textAlign="center">
                                The interview you're trying to access doesn't exist.
                            </Typography>
                        </Box>
                    </CardContent>
                </Card>
            )}

            {/* Interview Details */}
            {!isError && (
                <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Interview Details
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                                Position
                            </Typography>
                            <Typography variant="body1">{position}</Typography>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                                Company
                            </Typography>
                            <Typography variant="body1">{company}</Typography>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                                Date
                            </Typography>
                            <Typography variant="body1">{formatDate(schedule?.date)}</Typography>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                                Time
                            </Typography>
                            <Typography variant="body1">
                                {formatTime(schedule?.time)}{schedule?.duration ? ` • ${schedule.duration}` : ""}
                            </Typography>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                                Mode
                            </Typography>
                            <Typography variant="body1">{mode}</Typography>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">
                                Candidate
                            </Typography>
                            <Typography variant="body1">{candidates}</Typography>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            )}

            {/* Feedback Section */}
            {!isError && (
                <Card sx={{ mb: 3 }}>
                {!(feedbackCheckData?.message)  ? (
                    <CardContent>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                            {isInterviewNotDone ? 'Report Interview Not Done' : 'Your Feedback'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" mb={2}>
                            {isInterviewNotDone
                                ? 'Please provide the reason and comments for why the interview was not conducted'
                                : 'Please rate the candidate and provide your evaluation'
                            }
                        </Typography>

                        <form onSubmit={handleSubmit}>
                            {/* Interview Not Done Fields */}
                            {isInterviewNotDone ? (
                                <>
                                    <Box mb={2}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Reason for Interview Not Done *
                                        </Typography>
                                        <FormControl fullWidth required>
                                            <Select
                                                value={interviewNotDoneReason}
                                                onChange={(e) => setInterviewNotDoneReason(e.target.value)}
                                                displayEmpty
                                            >
                                                <MenuItem value="" disabled>
                                                    <em>Select a reason</em>
                                                </MenuItem>
                                                <MenuItem value="I could not join due to technical issues">
                                                    I could not join due to technical issues
                                                </MenuItem>
                                                <MenuItem value="I could not join due to other priority">
                                                    I could not join due to other priority
                                                </MenuItem>
                                                <MenuItem value="Candidate did not join">
                                                    Candidate did not join
                                                </MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Box>

                                    <Box mb={2}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Additional Comments *
                                        </Typography>
                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={4}
                                            placeholder="Please provide any additional comments about the situation"
                                            value={interviewNotDoneComment}
                                            onChange={(e) => setInterviewNotDoneComment(e.target.value)}
                                            inputProps={{ maxLength: 300 }}
                                            helperText={`${interviewNotDoneComment.length}/300 characters`}
                                            required
                                        />
                                    </Box>
                                </>
                            ) : (
                                <>
                                    <Box mb={2}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Rating *
                                        </Typography>

                                        <Rating
                                            name="candidate-rating"
                                            value={Number(rating)}               // Convert string to number
                                            onChange={(e, newValue) => setRating(newValue)} // Set numeric rating
                                            precision={1}
                                            size="large"
                                        />

                                        {rating ? (
                                            <Typography variant="body2" color="text.secondary" mt={0.5}>
                                                Selected Rating: {rating} star{rating > 1 ? "s" : ""}
                                            </Typography>
                                        ) : (
                                            <Typography variant="body2" color="text.secondary" mt={0.5}>
                                                Please select an overall rating.
                                            </Typography>
                                        )}
                                    </Box>


                                    <Box mb={2}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Would you recommend {candidates} for the post of {position}? *
                                        </Typography>
                                        <RadioGroup
                                            row
                                            value={recommend}
                                            onChange={(e) => setRecommend(e.target.value)}
                                        >
                                            <FormControlLabel value="yes" control={<Radio />} label="Yes" />
                                            <FormControlLabel value="no" control={<Radio />} label="No" />
                                        </RadioGroup>
                                    </Box>

                                    <Box mb={2}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Enter Evaluation *
                                        </Typography>
                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={4}
                                            placeholder="Please provide your detailed evaluation of the candidate"
                                            value={evaluation}
                                            onChange={(e) => setEvaluation(e.target.value)}
                                            inputProps={{ maxLength: 300 }}
                                            helperText={`${evaluation.length}/300 characters`}
                                        />
                                    </Box>
                                </>
                            )}

                            {isSubmitting && (
                                <Box
                                    sx={{
                                        p: 2,
                                        mt: 1,
                                        borderRadius: 1,
                                        border: '1px solid',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 2,
                                        width: '100%',
                                        mb: 2,
                                        bgcolor: 'rgb(239 246 255)', // light info
                                        borderColor: 'rgba(59,130,246,0.3)'
                                    }}
                                >
                                    <InfoOutlined color="info" />
                                    <Box>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                            Submitting Feedback
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                                            Your feedback is being submitted. Please wait...
                                        </Typography>
                                    </Box>
                                </Box>
                            )}
                            {isSubmitted ? (
                                <Box
                                    sx={{
                                        p: 2,
                                        mt: 1,
                                        borderRadius: 1,
                                        border: '1px solid',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 2,
                                        width: '100%',
                                        mb: 2,
                                        bgcolor: 'rgb(240 253 244)', // success light
                                        borderColor: 'rgba(34,197,94,0.3)'
                                    }}
                                >
                                    <CheckCircleOutline color="success" />
                                    <Box>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                            {isInterviewNotDone ? 'Report Submitted' : 'Feedback Submitted'}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                                            {isInterviewNotDone
                                                ? 'Thank you. Your interview not done report has been recorded.'
                                                : 'Thank you. Your feedback has been recorded.'
                                            }
                                        </Typography>
                                    </Box>
                                </Box>
                            ) : (
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={isSubmitting}
                                    sx={{
                                        backgroundColor: "#6B8EFF",
                                        textTransform: "none",
                                        width: "100%",
                                        py: 1.2,
                                        borderRadius: "8px",
                                    }}
                                >
                                    {(() => {
                                        if (isSubmitting) {
                                            return (
                                                <>
                                                    <CircularProgress size={18} sx={{ mr: 1, color: 'white' }} />
                                                    {isInterviewNotDone ? 'Submitting Report...' : 'Submitting...'}
                                                </>
                                            );
                                        }
                                        return isInterviewNotDone ? 'Submit Report' : 'Submit Feedback';
                                    })()}
                                </Button>
                            )}
                        </form>
                    </CardContent>
                ) :
                    <CardContent>
                        <Typography variant="h6" fontWeight="bold" gutterBottom color="success.main">
                            <CheckCircleOutline sx={{ mr: 1, verticalAlign: 'middle' }} />
                            Feedback Already Submitted
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Thank you for providing your feedback! Here are the details:
                        </Typography>

                        {feedbackCheckData && (
                            <Box sx={{ mt: 2 }}>
                                <Grid container spacing={2}>
                                    {feedbackCheckData.rating && (
                                        <Grid item xs={12} sm={6}>
                                            <Typography variant="body2" color="text.secondary">
                                                Rating
                                            </Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                                                <Rating
                                                    value={feedbackCheckData.rating}
                                                    readOnly
                                                    precision={1}
                                                    size="small"
                                                />
                                                <Typography variant="body2" sx={{ ml: 1 }}>
                                                    ({feedbackCheckData.rating}/5)
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    )}

                                    {feedbackCheckData.recommend && (
                                        <Grid item xs={12} sm={6}>
                                            <Typography variant="body2" color="text.secondary">
                                                Recommendation
                                            </Typography>
                                            <Typography variant="body1" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                                                {feedbackCheckData.recommend === 'Yes' ? (
                                                    <Box sx={{ display: 'flex', alignItems: 'center', color: 'success.main' }}>
                                                        ✓ Recommend for Hire
                                                    </Box>
                                                ) : (
                                                    <Box sx={{ display: 'flex', alignItems: 'center', color: 'error.main' }}>
                                                        ✗ Do Not Recommend
                                                    </Box>
                                                )}
                                            </Typography>
                                        </Grid>
                                    )}

                                    {feedbackCheckData.comments && (
                                        <Grid item xs={12}>
                                            <Typography variant="body2" color="text.secondary">
                                                Comments
                                            </Typography>
                                            <Typography variant="body1" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                                                "{feedbackCheckData.comments}"
                                            </Typography>
                                        </Grid>
                                    )}

                                    {feedbackCheckData.submitted_at && (
                                        <Grid item xs={12}>
                                            <Typography variant="body2" color="text.secondary">
                                                Submitted On
                                            </Typography>
                                            <Typography variant="body1" sx={{ mt: 0.5 }}>
                                                {new Date(feedbackCheckData.submitted_at).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </Typography>
                                        </Grid>
                                    )}
                                </Grid>
                            </Box>
                        )}

                        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                            <Typography variant="body2" color="text.secondary" textAlign="center">
                                <InfoOutlined sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                                This feedback has been recorded and will be considered in the hiring decision.
                            </Typography>
                        </Box>
                    </CardContent>
                }
            </Card>
            )}

            <Typography
                variant="body2"
                color="text.secondary"
                textAlign="center"
                sx={{ mt: 1 }}
            >
                Your feedback is confidential and will help in the hiring decision
                process.

                {/* </Typography> */}
                <br />
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 3, textAlign: "center" }}
                >
                    © 2025 Edjobster Private Limited. All rights reserved. •
                    {" "}
                    <a href="https://edjobster.com/privacy-policy" target="_blank" rel="noopener noreferrer">
                        Privacy Policy
                    </a>
                    {" "}•{" "}
                    <a href="https://edjobster.com/terms" target="_blank" rel="noopener noreferrer">
                        Terms of Service
                    </a>
                </Typography>
            </Typography>
        </Box>

    );
};

export default InterviewFeedback;
