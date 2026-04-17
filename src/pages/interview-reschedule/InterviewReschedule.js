import React, { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from 'react-router-dom';
import moment from 'moment-timezone';
import ReCAPTCHA from "react-google-recaptcha";
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import VideocamIcon from "@mui/icons-material/Videocam";
import PersonIcon from "@mui/icons-material/Person";
import InfoIcon from "@mui/icons-material/Info";
import { CalendarTodayOutlined, HighlightOff as HighlightOffIcon, EventBusyOutlined as EventBusyOutlinedIcon } from "@mui/icons-material";
import { useValidateHeadlessTokenQuery, usePerformHeadlessActionMutation, useCreateRescheduleRequestMutation } from '../../redux/services/headless/HeadlessServices';
import edjobster09 from "../../assets/images/edjobster09.png"

const InterviewReschedule = () => {
  // Extract URL parameters directly from path segments
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);
  
  // Get parameters based on the expected URL structure: /headless/:interviewId/:user_type/:token
  const interviewId = pathSegments[pathSegments.indexOf('headless') + 1];
  const userType = pathSegments[pathSegments.indexOf('headless') + 2];
  const token = pathSegments[pathSegments.indexOf('headless') + 3];
  
  // const navigate = useNavigate();
  // State declarations - must be at the top level of the component
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [openReschedule, setOpenReschedule] = useState(false);
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [timezone, setTimezone] = useState(moment.tz.guess());
  const [rescheduleReasonType, setRescheduleReasonType] = useState('');
  const [openDecline, setOpenDecline] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [declineReasonType, setDeclineReasonType] = useState('');
  const [isInterviewAccepted, setIsInterviewAccepted] = useState(false);
  const [actionType, setActionType] = useState(''); // 'accept', 'decline', or 'reschedule'
  const [errorMsg, setErrorMsg] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [isPerforming, setIsPerforming] = useState(false);
  
  // CAPTCHA state
  const [captchaValue, setCaptchaValue] = useState(null);
  const [captchaError, setCaptchaError] = useState('');
  const [userIP, setUserIP] = useState('');
  const [isCaptchaLoaded, setIsCaptchaLoaded] = useState(false);
  const recaptchaRef = useRef(null);

  // Initialize the mutation hook for performing actions
  const [performHeadlessAction] = usePerformHeadlessActionMutation();
  const [createRescheduleRequest] = useCreateRescheduleRequestMutation();
  const [interviewDetails, setInterviewDetails] = useState({
    name: '',
    title: '',
    interviewDate: '',
    companyName: '',
    timeSlot: '',
    timezone: '',
    duration: '',
    mode: '',
    location: '',
    interviewerName: '',
    interviewDay: '',
    fullDate: '',
    candidates: [],
    interviewers: []
  });

  // Validate token on component mount
  const { data: validationData, refetch, error, isLoading } = useValidateHeadlessTokenQuery(
    token ? { token, user_type: userType, interviewId } : undefined,
    {
      skip: !token || !userType || !interviewId, // Skip if no token or userType is provided
    }
  );
  
  // Memoize the refetch function to prevent unnecessary re-renders
  const memoizedRefetch = React.useCallback(() => {
    if (token) {
      refetch();
    }
  }, [token, refetch]);

  // console.log('Validation Data:', token, userType);

  // Handle token validation response
  useEffect(() => {
    memoizedRefetch();
  }, [memoizedRefetch, userType]);

  // Get user IP address for CAPTCHA protection
  useEffect(() => {
    const fetchUserIP = async () => {
      try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        setUserIP(data.ip);
      } catch (error) {
        console.error('Failed to fetch IP:', error);
        // Fallback to a default IP if detection fails
        setUserIP('unknown');
      }
    };
    
    fetchUserIP();
  }, []);

  useEffect(() => {
    if (error) {
      console.error('Token validation failed:', error);
      setIsTokenValid(false);
      return;
    }

    if (validationData) {
      setIsTokenValid(true);
      const data = validationData?.data || {};
      const isCandidate = userType === 'candidate';
      const interview = data.interview || {};
      const schedule = interview.schedule || {};
      const timezone = schedule.time_zone || {};

      // Extract candidate information
      let candidateName = '';
      if (isCandidate) {
        // For candidate view
        candidateName = `${data.candidate?.first_name || ''} ${data.candidate?.last_name || ''}`.trim();
      } else {
        // For interviewer view - get from interview data
        candidateName = `${data.interviewer?.name || ''}`;
      }
      // Get interviewers as comma-separated names
      const interviewers = Array.isArray(interview?.interviewer) 
        ? interview.interviewer
            .map(i => i.name?.split('(')[0]?.trim() || '')
            .filter(Boolean)
            .join(', ')
        : '';
      
      // Get candidates as comma-separated names
      const candidates = Array.isArray(interview?.candidate) 
        ? interview.candidate
            .map(c => c.name?.split('(')[0]?.trim() || '')
            .filter(Boolean)
            .join(', ')
        : '';

      // Extract interviewer information
      let interviewerName = '';
      let interviewerEmail = '';
      
      // Get first interviewer from the array
      const interviewer = Array.isArray(interview.interviewer) && interview.interviewer.length > 0 
        ? interview.interviewer[0] 
        : {};
      
      interviewerName = interviewer.name || '';
      interviewerEmail = interviewer.email || '';

      // Format the date
      let fullDate = '';
      if (schedule.date) {
        try {
          fullDate = new Date(schedule.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            timeZone: 'UTC' // Ensure consistent date display
          });
        } catch (e) {
          console.error('Error formatting date:', e);
          fullDate = schedule.date; // Fallback to raw date string
        }
      }

      setInterviewDetails({
        name: candidateName,
        title: interview.title || 'Interview',
        companyName: interview.company_name || '',
        interviewDate: schedule.date || '',
        timeSlot: schedule.time || '',
        timezone: timezone.name || timezone.id || 'UTC',
        duration: schedule.duration || 'Not specified',
        mode: interview.interview_type || 'Not specified',
        location: interview.interview_location?.name || interview.location || 'Not specified',
        interviewLink: interview.interview_link || 'Not specified',
        interviewerName,
        interviewerEmail,
        fullDate,
        usertype: isCandidate ? 'iscandidate' : 'isinterviewer',
        candidateDate: schedule.date || '',
        interviewers,
        candidates,
      });
      let actionType = "";
      if (data.status === "accepted") {
        actionType = "accept";
      } else if (data.status === "declined") {
        actionType = "decline";
      }
      else if (data.status === "reschedule_requested") {
        actionType = "reschedule";
      }
      setActionType(actionType);
      setIsInterviewAccepted(data.status !== "scheduled");
    }
  }, [validationData, error]);
  console.log('Interview Details:', interviewDetails);
  // Log URL parameters and set up initial state based on action
  // console.log('URL Parameters:', {
  //   interviewId,
  //   userType,
  //   token
  // });

  // If token is invalid, show error message and disable actions
  if (!isLoading && (!token || error)) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <Card>
          <CardContent>
            <Typography variant="h5" color="error" gutterBottom>
              Invalid or Expired Token
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              The interview link is invalid or has expired. Please contact the recruiter for assistance.
            </Typography>
          </CardContent>
        </Card>
      </Container>
    );
  }

  const declineReasons = [
    'Not interested in the position',
    'Accepted another offer',
    'Not available at the scheduled time',
    'Personal reasons',
    'Other'
  ];

  const rescheduleReasons = [
    'Conflict with another interview',
    'Personal emergency',
    'Technical issues',
    'Unavailable at scheduled time',
    'Other'
  ];

  const handleOpenReschedule = () => {
    setOpenReschedule(true);
  };

  const handleOpenDecline = () => {
    setOpenDecline(true);
  };

  const handleCloseDecline = () => {
    setOpenDecline(false);
    setDeclineReason('');
    setDeclineReasonType('');
    setCaptchaValue(null);
    setCaptchaError('');
    if (recaptchaRef.current) {
      recaptchaRef.current.reset();
    }
  };

  // CAPTCHA handlers
  const handleCaptchaChange = (value) => {
    setCaptchaValue(value);
    setCaptchaError('');
  };

  const handleCaptchaLoad = () => {
    setIsCaptchaLoaded(true);
  };

  const validateCaptcha = () => {
    if (!captchaValue) {
      setCaptchaError('Please complete the CAPTCHA verification to prevent abuse');
      return false;
    }
    if (!userIP || userIP === 'unknown') {
      setCaptchaError('Unable to verify your location. Please refresh the page and try again.');
      return false;
    }
    setCaptchaError('');
    return true;
  };

  const handleSubmitDecline = async () => {
    setErrorMsg('');
    setFeedbackMsg('');
    
    // Validate CAPTCHA
    if (!validateCaptcha()) {
      return;
    }
    
    try {
      const payload = {
        action: 'decline',
        reason: declineReason?.trim() || undefined,
        captcha_token: captchaValue, // Include CAPTCHA token
        user_ip: userIP, // Include IP for abuse prevention
      };
      // use snake_case property expected by backend
      payload.reason_type = declineReasonType;
      const res = await performHeadlessAction({ token, ...payload }).unwrap();
      setActionType('decline');
      setIsInterviewAccepted(true);
      setFeedbackMsg(res?.detail || 'Interview declined');
      handleCloseDecline();
    } catch (err) {
      setErrorMsg(err?.data?.detail || 'Failed to decline. Try again.');
    }
  };

  const handleAcceptInterview = async () => {
    setErrorMsg('');
    setFeedbackMsg('');
    try {
      const res = await performHeadlessAction({ token, action: 'accept' }).unwrap();
      setActionType('accept');
      setIsInterviewAccepted(true);
      setFeedbackMsg(res?.detail || 'Interview accepted');
    } catch (err) {
      setErrorMsg(err?.data?.detail || 'Failed to accept. Try again.');
    }
  };

  const handleCloseReschedule = () => {
    setOpenReschedule(false);
    setRescheduleReason('');
    setRescheduleReasonType('');
    setPreferredDate('');
    setPreferredTime('');
    setTimezone(moment.tz.guess());
    setCaptchaValue(null);
    setCaptchaError('');
    if (recaptchaRef.current) {
      recaptchaRef.current.reset();
    }
  };

  const handleSubmitReschedule = async () => {
    setErrorMsg('');
    setFeedbackMsg('');
    
    // Validate CAPTCHA
    if (!validateCaptcha()) {
      return;
    }
    
    try {
      const payload = {
        action: 'reschedule',
        reschedule_reason_type: rescheduleReasonType,
        message: rescheduleReason,
        proposed_date: preferredDate,
        proposed_time: preferredTime,
        proposed_timezone: timezone,
        captcha_token: captchaValue, // Include CAPTCHA token
        user_ip: userIP, // Include IP for abuse prevention
        // proposed_start: preferredDate && preferredTime 
        //   ? moment.tz(`${preferredDate} ${preferredTime}`, 'YYYY-MM-DD HH:mm', timezone).toISOString()
        //   : undefined
      };
      const res = await createRescheduleRequest({ token, ...payload }).unwrap();
      setActionType('reschedule');
      setIsInterviewAccepted(true);
      setFeedbackMsg(res?.detail || 'Reschedule requested');
      handleCloseReschedule();
    } catch (err) {
      setErrorMsg(err?.data?.detail || 'Failed to request reschedule. Try again.');
    }
  };

  return (
    <Container
      maxWidth="sm"
      sx={{
        py: '8% !important',
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "800px",
      }}
    >
      {/* Header */}
       <img
        src={edjobster09}
        alt="Edjobster"
        width="40%"
      />
      <Typography variant="subtitle1" sx={{ color: "text.secondary", mb: 3 }}>
        Interview Management
      </Typography>

      {/* Main Interview Card */}
      <Card sx={{ width: "100%", borderRadius: 3, boxShadow: 3 }}>
        <CardContent>
          <Box mb={2}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Interview: {interviewDetails.name} - {interviewDetails.title} - {new Date(interviewDetails.interviewDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Company: {interviewDetails.companyName || 'Not specified'}
            </Typography>
          </Box>

          <Stack spacing={2}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <CalendarMonthIcon color="primary" />
              <Typography variant="body2">
                <b>When:</b> {interviewDetails.interviewDay}, {interviewDetails.fullDate} — {interviewDetails.timeSlot} ({interviewDetails.timezone})
              </Typography>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1}>
              <AccessTimeIcon color="primary" />
              <Typography variant="body2">
                <b>Duration:</b> {interviewDetails.duration}
              </Typography>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1}>
              <VideocamIcon color="primary" />
              <Typography variant="body2">
                <b>Mode:</b> {interviewDetails.mode}
              </Typography>
            </Stack>

            {interviewDetails?.mode && (
              <Stack direction="row" alignItems="center" spacing={1}>
                {interviewDetails.mode === 'Online' ? (
                  <VideocamIcon color="primary" />
                ) : (
                  <LocationOnIcon color="primary" />
                )}
                <Typography variant="body2">
                  {interviewDetails.mode === 'Online' ? (
                    <>
                      <b>Link: </b>
                      {interviewDetails.interviewLink ? (
                        <>
                          {interviewDetails.interviewLink}
                        </>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <b>Location: </b>
                      {interviewDetails.location}
                    </>
                  )}
                </Typography>
              </Stack>
            )}

            <Stack direction="row" alignItems="center" spacing={1}>
              <PersonIcon color="primary" />
              {userType === 'isinterviewer' && (
                <Typography variant="body2">
                  <b>Candidate</b>: {interviewDetails.candidates}
                </Typography>
              )} {userType === 'iscandidate' && (
                <Typography variant="body2">
                  <b>Interviewer</b>: {interviewDetails.interviewers}
                </Typography>
              )}
            </Stack>
          </Stack>

          {/* Notes */}
          <Box
            sx={{
              mt: 3,
              p: 2,
              backgroundColor: "#f8f9fa",
              borderRadius: 2,
              border: "1px solid #e0e0e0",
            }}
          >
            <Stack direction="row" spacing={1} alignItems="flex-start">
              <InfoIcon color="primary" />
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                You are requested to be available 5 minutes before the scheduled
                time. Please make sure that you have good internet connection to
                avoid any disturbance during the interview.
              </Typography>
            </Stack>
          </Box>

          {/* Buttons */}
          {/* <Stack direction={{ xs: "column", sm: "row" }} spacing={2} mt={3}> */}
          {/* {!!feedbackMsg && (
            <Box sx={{ mt: 2, width: '100%' }}>
              <Typography variant="body2" color="success.main">{feedbackMsg}</Typography>
            </Box>
          )} */}
          {!!errorMsg && (
            <Box sx={{ mt: 2, width: '100%' }}>
              <Typography variant="body2" color="error.main">{errorMsg}</Typography>
            </Box>
          )}
          {isInterviewAccepted ? (
            <Box
              sx={{
                p: 2,
                mt: 2,
                borderRadius: 1,
                border: '1px solid',
                // bgcolor: (() => {
                //     switch (actionType) {
                //       case 'accept': return 'success.light';
                //       case 'decline': return 'error.light';
                //       default: return 'info.light';
                //     }
                //   })(),
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                width: '100%',
                mb: 2,
                bgcolor: actionType === 'decline' ? 'rgba(254, 226, 226, 0.5)' : 'rgb(240 253 244)'
              }}
            >
              {/* <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  bgcolor: (() => {
                    switch (actionType) {
                      case 'accept': return 'success.light';
                      case 'decline': return 'error.light';
                      default: return 'info.light';
                    }
                  })(),
                  color: (() => {
                    switch (actionType) {
                      case 'accept': return 'success.contrastText';
                      case 'decline': return 'error.contrastText';
                      default: return 'info.contrastText';
                    }
                  })(),
                }}
              > */}
              {actionType === 'accept' && <CalendarTodayOutlined color="success" bgcolor="transparent" />}
              {actionType === 'decline' && <HighlightOffIcon color="error" bgcolor="transparent" />}
              {actionType === 'reschedule' && <EventBusyOutlinedIcon color="info" bgcolor="transparent" />}
              {/* </Box> */}

              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {actionType === 'accept' && 'Interview Accepted'}
                  {actionType === 'decline' && 'Interview Declined'}
                  {actionType === 'reschedule' && 'Reschedule Requested'}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.875rem'
                  }}
                >
                  {actionType === 'accept' && (
                    userType === 'iscandidate' 
                      ? 'You have confirmed your attendance for this interview.' 
                      : 'You have accepted this interview invitation.'
                  )}
                  {actionType === 'decline' && (
                    userType === 'iscandidate' 
                      ? 'You have declined this interview. The Recruiter has been notified.' 
                      : 'You have declined this interview. The Recruiter has been notified.'
                  )}
                  {actionType === 'reschedule' && (
                    userType === 'iscandidate' 
                      ? 'Your reschedule request has been submitted. The interviewer will review your request.' 
                      : 'Your reschedule request has been submitted. The candidate and recruiter will be notified.'
                  )}
                </Typography>
              </Box>
            </Box>
          ) : (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} mt={3}>
              <Button
                variant="contained"
                color="error"
                fullWidth
                onClick={handleOpenDecline}
                sx={{ borderRadius: 2 }}
                disabled={isPerforming}
              >
                Decline Interview
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                fullWidth
                sx={{ borderRadius: 2 }}
                onClick={handleOpenReschedule}
                disabled={isPerforming}

              >
                Request Reschedule
              </Button>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                sx={{ borderRadius: 2 }}
                onClick={handleAcceptInterview}
                disabled={isPerforming}
              >
                Accept Interview
              </Button>
            </Stack>
          )}

          {/* Reschedule Request Dialog */}
          <Dialog open={openReschedule} onClose={handleCloseReschedule}>
            <DialogTitle>Request Interview Reschedule</DialogTitle>
            <DialogContent>
              <DialogContentText sx={{ mb: 2 }}>
                Please provide the details for rescheduling your interview.
              </DialogContentText>

              <TextField
                select
                margin="dense"
                id="reason-type"
                label="Reschedule Reason"
                fullWidth
                variant="outlined"
                value={rescheduleReasonType}
                onChange={(e) => setRescheduleReasonType(e.target.value)}
                sx={{ mb: 2 }}
              >
                <MenuItem value="">
                  <em>Select a reason</em>
                </MenuItem>
                {rescheduleReasons.map((reason) => (
                  <MenuItem key={reason} value={reason}>
                    {reason}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                autoFocus
                margin="dense"
                id="reason"
                label="Additional Details (Optional)"
                type="text"
                fullWidth
                multiline
                rows={3}
                variant="outlined"
                value={rescheduleReason}
                onChange={(e) => setRescheduleReason(e.target.value)}
                sx={{ mb: 2 }}
                disabled={!rescheduleReasonType}
                placeholder={rescheduleReasonType === 'Other' ? 'Please specify the reason...' : 'Add any additional details...'}
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ mb: 2, gap: 2 }}>
                <TextField
                  margin="dense"
                  id="preferred-date"
                  label="Preferred Date"
                  type="date"
                  fullWidth
                  InputLabelProps={{
                    shrink: true,
                  }}
                  inputProps={{
                    min: new Date().toISOString().split('T')[0] // Prevent selecting past dates
                  }}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />

                <TextField
                  margin="dense"
                  id="preferred-time"
                  label="Preferred Time"
                  type="time"
                  fullWidth
                  InputLabelProps={{
                    shrink: true,
                  }}
                  inputProps={{
                    step: 300, // 5 min
                    min: preferredDate === new Date().toISOString().split('T')[0]
                      ? new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
                      : '00:00',
                    disabled: !preferredDate // Disable time picker until date is selected
                  }}
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  disabled={!preferredDate}
                />
              </Stack>

              <Autocomplete
                id="timezone"
                options={moment.tz.names()}
                value={timezone}
                onChange={(event, newValue) => {
                  setTimezone(newValue || '');
                }}
                getOptionLabel={(option) => `${option} (UTC${moment.tz(option).format('Z')})`}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    margin="dense"
                    label="Time Zone"
                    variant="outlined"
                    placeholder="Search timezone..."
                  />
                )}
                renderOption={(props, option) => (
                  <Box component="li" {...props}>
                    {option} (UTC{moment.tz(option).format('Z')})
                  </Box>
                )}
                sx={{ mb: 2 }}
                ListboxProps={{
                  style: {
                    maxHeight: 200,
                    overflow: 'auto',
                  },
                }}
                noOptionsText="No timezone found"
                clearOnEscape
                selectOnFocus
                handleHomeEndKeys
              />

              <Box sx={{ mt: 2, mb: 2 }}>
                <ReCAPTCHA
                  ref={recaptchaRef}
                  sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI" // Test key - replace with your actual site key
                  onChange={handleCaptchaChange}
                  onLoad={handleCaptchaLoad}
                  theme="light"
                  size="normal"
                  hl="en"
                />
                {captchaError && (
                  <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                    {captchaError}
                  </Typography>
                )}
              </Box>

              <Typography variant="caption" color="text.secondary">
                Note: Your reschedule request will be reviewed and you'll be notified once confirmed.
              </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={handleCloseReschedule} color="inherit">
                Cancel
              </Button>
              <Button
                onClick={handleSubmitReschedule}
                variant="contained"
                color="primary"
                disabled={!rescheduleReasonType || !preferredDate || !preferredTime || !captchaValue}
              >
                Submit Request
              </Button>
            </DialogActions>
          </Dialog>

          {/* Decline Interview Dialog */}
          <Dialog open={openDecline} onClose={handleCloseDecline}>
            <DialogTitle>Decline Interview</DialogTitle>
            <DialogContent>
              <DialogContentText sx={{ mb: 2 }}>
                Are you sure you want to decline this interview? Please select a reason and provide additional details.
              </DialogContentText>

              <TextField
                select
                margin="dense"
                id="decline-reason-type"
                label="Reason for declining"
                fullWidth
                variant="outlined"
                value={declineReasonType}
                onChange={(e) => setDeclineReasonType(e.target.value)}
                sx={{ mb: 2 }}
              >
                <MenuItem value="">
                  <em>Select a reason</em>
                </MenuItem>
                {declineReasons.map((reason) => (
                  <MenuItem key={reason} value={reason}>
                    {reason}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                autoFocus
                margin="dense"
                id="decline-reason"
                label={declineReasonType === 'Other' ? 'Please specify' : 'Additional details (Optional)'}
                type="text"
                fullWidth
                multiline
                rows={3}
                variant="outlined"
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                disabled={!declineReasonType}
                required={declineReasonType === 'Other'}
                placeholder={declineReasonType === 'Other' ? 'Please specify the reason...' : 'Add any additional details...'}
                sx={{ mb: 2 }}
              />

              <Box sx={{ mt: 2, mb: 2 }}>
                <ReCAPTCHA
                  ref={recaptchaRef}
                  sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI" // Test key - replace with your actual site key
                  onChange={handleCaptchaChange}
                  theme="light"
                />
                {captchaError && (
                  <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                    {captchaError}
                  </Typography>
                )}
              </Box>

              <Typography variant="caption" color="text.secondary">
                Note: This action cannot be undone. The interviewer will be notified of your decision.
              </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={handleCloseDecline} color="inherit">
                Cancel
              </Button>
              <Button
                onClick={handleSubmitDecline}
                variant="contained"
                color="error"
                disabled={!declineReasonType || (declineReasonType === 'Other' && !declineReason.trim()) || !captchaValue}
              >
                Confirm Decline
              </Button>
            </DialogActions>
          </Dialog>
          {/* </Stack> */}
        </CardContent>
      </Card>

      {/* Help & Security Note */}
      <Card
        sx={{
          width: "100%",
          mt: 3,
          borderRadius: 3,
          boxShadow: 1,
          backgroundColor: "#fafafa",
        }}
      >
        <CardContent>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            Help
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            <b>Link valid until:</b> November 15th, 2025 11:11 AM. This interview will be auto-accepted 1 hour before scheduled time.
          </Typography>
          {/* <Typography variant="body2" sx={{ mt: 1 }}>
            <b>Need help?</b> Contact the recruiter at:
          </Typography> */}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            This is a secure link generated specifically for you. Do not share
            this link with others.
          </Typography>
        </CardContent>
      </Card>

      {/* Footer */}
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
    </Container>
  );
}
export default InterviewReschedule;