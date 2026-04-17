import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
    endpoints: (build) => ({
        // POST interviews/<int:interview_id>/reschedule/
        createRescheduleRequest: build.mutation({
            query: ({ token, ...data }) => ({
                url: `${apiUrl.interviewRescheduleCreate}${token}/reschedule/`,
                method: 'POST',
                body: data,
            }),
        }),

        // PUT/PATCH reschedule/<int:pk>/
        updateRescheduleRequest: build.mutation({
            query: ({ pk, method = 'PUT', ...data }) => ({
                url: `${apiUrl.interviewRescheduleUpdate}${pk}/`,
                method,
                body: data,
            }),
        }),

        // // POST interviews/<int:interview_id>/feedback/
        // submitFeedback: build.mutation({
        //     query: ({ interviewId, ...data }) => ({
        //         url: `${apiUrl.interviewFeedback}${interviewId}/feedback/`,
        //         method: 'POST',
        //         body: data,
        //     }),
        // }),

        // GET headless/validate/<str:token>/
        validateHeadlessToken: build.query({
            query: ({ token, user_type: userType, interviewId }) => ({
                url: `${apiUrl.headlessValidate}${token}/${userType}/${interviewId}/`,
            }),
        }),

        // POST headless/action/<str:token>/
        performHeadlessAction: build.mutation({
            query: ({ token, ...data }) => ({
                url: `${apiUrl.headlessAction}${token}/`,
                method: 'POST',
                body: data,
            }),
        }),

        // GET interviews/<int:interview_id>/ics/
        downloadInterviewICS: build.query({
            query: (interviewId) => ({
                url: `${apiUrl.interviewICS}${interviewId}/ics/`,
            }),
        }),

        // POST interviews/<int:interview_id>/reschedule-action/
        updateRescheduleAction: build.mutation({
            query: ({ pk, method = 'POST', ...data }) => ({
                url: `${apiUrl.interviewRescheduleAction}${pk}`,
                method,
                body: data,
            }),
        }),
        getRescheduleAction: build.query({
            query: (pk) => ({
                url: `${apiUrl.interviewRescheduleAction}${pk}`,
            }),
        }),
        submitFeedback: build.mutation({
            query: ({ interviewId, ...data }) => ({
                url: `${apiUrl.interviewFeedback}${interviewId}/feedback/`,
                method: 'POST',
                body: data,
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
                }
            }),
        }),
        
        // GET feedbackfeelchack/<int:interview_id>/<int:interviewer_id>/<int:candidate_id>/
        getInterviewFeedbackCheck: build.query({
            query: ({ interviewId, interviewerId, candidateId }) => ({
                url: `${apiUrl.interviews}feedbackfeelchack/${interviewId}/${interviewerId}/${candidateId}/`,
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
                }
            }),
        }),

    })
})

export const {
    useCreateRescheduleRequestMutation,
    useUpdateRescheduleRequestMutation,
    // useSubmitFeedbackMutation,
    useValidateHeadlessTokenQuery,
    usePerformHeadlessActionMutation,
    useDownloadInterviewICSQuery,
    useUpdateRescheduleActionMutation,
    useGetRescheduleActionQuery,
    useSubmitFeedbackMutation,
    useGetInterviewFeedbackCheckQuery,

} = extendedApi;