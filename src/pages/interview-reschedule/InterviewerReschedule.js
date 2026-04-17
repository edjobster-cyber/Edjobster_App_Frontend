import React, { useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  Image,
  Stack,
  Typography,
} from "@mui/material";
import { CalendarTodayOutlined, HighlightOff as HighlightOffIcon, EventBusyOutlined as EventBusyOutlinedIcon } from "@mui/icons-material";
import { useUpdateRescheduleActionMutation, useGetRescheduleActionQuery } from "../../redux/services/headless/HeadlessServices";
import { showToast } from "../../utils/toast";
import edjobster09 from "../../assets/images/edjobster09.png"

export default function InterviewerReschedule() {
  const { pk } = useParams();
  const { data: details, isLoading: loading, error } = useGetRescheduleActionQuery(pk, { skip: !pk });
  const [updateRescheduleAction, { isLoading: acting }] = useUpdateRescheduleActionMutation();
  const processed = Boolean(error?.data?.detail && String(error.data.detail).toLowerCase().includes("no reschedulerequest matches"));
  const [result, setResult] = useState(null);
  const [actionType, setActionType] = useState(null); // 'accept' | 'decline' | 'reschedule'

  const handleAction = async (action) => {
    // setActionMsg("");
    try {
      const res = await updateRescheduleAction({ pk, data: { action } }).unwrap();
      //   setActionMsg(res?.detail || (action === "accept" ? "Reschedule accepted" : "Reschedule rejected"));
      showToast(
        "success",
        res?.detail || (action === "accept" ? "Reschedule request accepted" : "Reschedule request rejected")
      );
      setResult(res);
    } catch (e) {
      // keep error surfaced through RTK error state via details/error section
      //   setActionMsg("");
      const msg = e?.data?.detail || `Failed to ${action} request`;
      showToast("error", msg);
    }
  };

  // interviewer_email_send action button was removed from UI; keep logic minimal

  if (loading) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "80vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!loading && error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <Card>
          <CardContent>
            <Typography variant="h5" color="error" gutterBottom>
              {processed ? 'Request Already Processed' : 'Invalid or Expired Token'}
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {processed
                ? 'This reschedule request is no longer available. It may have already been accepted or declined.'
                : 'The interview link is invalid or has expired. Please contact the recruiter for assistance.'}
            </Typography>
          </CardContent>
        </Card>
      </Container>
    );
  }

  // if (result) {
  //   const status = result?.status || '';
  //   const getTitle = (s) => {
  //     if (s === 'approved') return 'Reschedule Approved';
  //     if (s === 'declined') return 'Reschedule Declined';
  //     return 'Request Processed';
  //   };
  //   const date = result?.proposed_date || details?.proposed_date;
  //   const time = result?.proposed_time || details?.proposed_time;
  //   const tz = result?.proposed_timezone || details?.proposed_timezone;
  //   return (
  //     <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
  //       <Card>
  //         <CardContent>
  //           <Typography variant="h5" gutterBottom>
  //             {getTitle(status)}
  //           </Typography>
  //           <Typography variant="body1" sx={{ mb: 2 }}>
  //             {status === 'approved' && 'The reschedule request has been approved.'}
  //             {status === 'declined' && 'The reschedule request has been declined.'}
  //             {status !== 'approved' && status !== 'declined' && 'The reschedule request has been processed.'}
  //           </Typography>
  //           {/* {(date || time || tz) && (
  //             <Typography variant="body2" color="text.secondary">
  //               New schedule: {date || '-'}{time ? `, ${String(time).slice(0,5)}` : ''}{tz ? ` (${tz})` : ''}
  //             </Typography>
  //           )} */}
  //         </CardContent>
  //       </Card>
  //     </Container>
  //   );
  // }

  //   if (error && !details) {
  //     return (
  //       <Container maxWidth="sm" sx={{ py: 6 }}>
  //         <Card>
  //           <CardContent>
  //             <Typography variant="h6" color="error" gutterBottom>
  //               {error}
  //             </Typography>
  //             <Typography variant="body2">This link may be invalid or expired.</Typography>
  //           </CardContent>
  //         </Card>
  //       </Container>
  //     );
  //   }

  return (
    <Container
      maxWidth="sm"
      sx={{
        py: '8% !important',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '800px',

      }}
    >
      <img
        src={edjobster09}
        alt="Edjobster"
        width="40%"
      />
      <Typography variant="subtitle1" sx={{ color: "text.secondary", mb: 3 }}>
        Interview Management
      </Typography>
      <Card sx={{ width: '100%', borderRadius: 2, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
            Interview Reschedule Request
          </Typography>

          {/* {actionMsg && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="success.main">{actionMsg}</Typography>
            </Box>
          )} */}
          {error && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="error.main">
                {processed
                  ? 'This reschedule request is no longer available. It may have been already accepted or declined.'
                  : (error?.data?.detail || 'Failed to load reschedule request')}
              </Typography>
            </Box>
          )}

          <Stack spacing={1} sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">Interview</Typography>
            <Typography variant="subtitle1" fontWeight={600}>
              {details?.interview?.dynamic_interview_data?.basic_info?.interview_title
                || details?.interview_title
                || details?.interview?.title
                || "Interview"}
            </Typography>
          </Stack>

          <Divider sx={{ my: 1.5 }} />
          <Stack spacing={0.5} sx={{ mb: 1 }}>
            <Typography variant="body2" color="text.secondary">Reason</Typography>
            <Typography variant="body1">{details?.reschedule_reason_type || details?.reason_type || "-"}</Typography>
            {details?.message ? (
              <Typography variant="body2" color="text.secondary">{details?.message}</Typography>
            ) : null}
          </Stack>

          <Stack spacing={0.5} sx={{ mb: 1 }}>
            <Typography variant="body2" color="text.secondary">New Date & Time</Typography>
            <Typography variant="body1">
              {(details?.proposed_date || "-")}
              {details?.proposed_time ? `, ${String(details.proposed_time).slice(0, 5)}` : ""}
            </Typography>
            {details?.proposed_timezone ? (
              <Typography variant="body2" color="text.secondary">Timezone: {details.proposed_timezone}</Typography>
            ) : null}
          </Stack>

          <Divider sx={{ my: 2 }} />
          {/* Optional status helper */}
          {!processed && details?.status !== 'interviewer_email_send' && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {(() => {
                switch (details?.status) {
                  case 'approved':
                    return 'Reschedule already approved.';
                  case 'declined':
                    return 'Reschedule already declined.';
                  case 'rescheduled':
                    return 'Interview has been rescheduled.';
                  default:
                    return '';
                }
              })()}
            </Typography>
          )}

          {/* Status banner while acting */}
          {acting && actionType && (
            <Box
              sx={{
                p: 2,
                mt: 2,
                borderRadius: 1,
                border: '1px solid',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                width: '100%',
                mb: 2,
                bgcolor: actionType === 'decline' ? 'rgba(254, 226, 226, 0.5)' : 'rgb(239 246 255)'
              }}
            >
              {actionType === 'accept' && <CalendarTodayOutlined color="success" />}
              {actionType === 'decline' && <HighlightOffIcon color="error" />}
              {actionType === 'reschedule' && <EventBusyOutlinedIcon color="info" />}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  {actionType === 'accept' && 'Accepting Interview...'}
                  {actionType === 'decline' && 'Declining Interview...'}
                  {actionType === 'reschedule' && 'Requesting Reschedule...'}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                  Please wait while we process your action.
                </Typography>
              </Box>
            </Box>
          )}

          {!processed && !result ? (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Button
                variant="contained"
                color="primary"
                disabled={acting}
                fullWidth
                onClick={() => { setActionType('accept'); handleAction("accept"); }}
              >
                Accept
              </Button>
              <Button
                variant="contained"
                color="error"
                disabled={acting}
                fullWidth
                onClick={() => { setActionType('decline'); handleAction("reject"); }}
              >
                Reject
              </Button>
            </Stack>
          ) : (
            <>
              {result ? (
                <Box
                  sx={{
                    p: 2,
                    mt: 2,
                    borderRadius: 1,
                    border: '1px solid',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    width: '100%',
                    mb: 2,
                    bgcolor: (result?.status === 'declined') ? 'rgba(254, 226, 226, 0.5)' : 'rgb(240 253 244)'
                  }}
                >
                  {(result?.status === 'approved') && <CalendarTodayOutlined color="success" />}
                  {(result?.status === 'declined') && <HighlightOffIcon color="error" />}                
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {result?.status === 'approved' && 'Interview Accepted'}
                      {result?.status === 'declined' && 'Interview Declined'}
                      {!['approved','declined'].includes(result?.status) && 'Request Processed'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                      {result?.status === 'approved' && 'You have confirmed your attendance for this interview.'}
                      {result?.status === 'declined' && 'You have declined this interview. The interviewer has been notified.'}
                      {!['approved','declined'].includes(result?.status) && 'Your response has been recorded.'}
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  This reschedule request has already been processed.
                </Typography>
              )}
            </>
          )}

          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
            This secure link allows you to approve or decline the reschedule request.
          </Typography>
        </CardContent>
      </Card>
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
