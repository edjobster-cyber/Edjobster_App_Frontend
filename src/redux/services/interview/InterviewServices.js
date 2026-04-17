import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    getInterviewListAll: build.query({
      query: () => ({
        url: `${apiUrl.interviewSchedule}`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getInterviewListjob: build.query({
      query: (id) => ({
        url: `${apiUrl.interviewSchedule}?id=${id}`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }

      }),
    }),
    getInterviewListCandidate: build.query({
      query: (candidateId) => ({
        url: `${apiUrl.candidatesInterview}?id=${candidateId}`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getInterviewDetails: build.query({
      query: (id) => ({
        url: `${apiUrl.interviewDetails}${id}/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    addInterview: build.mutation({
      query: (data) => ({
        url: `${apiUrl.interviewSchedule}`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    updateInterview: build.mutation({
      query: ({ id, ...data }) => ({
        url: `${apiUrl.interviewDetails}${id}/`,
        method: 'PUT',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    deleteInterview: build.mutation({
      query: (id) => ({
        url: `${apiUrl.interview}${id}/`,
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getInterviewLatest: build.query({
      query: (args = {}) => {
        const params = new URLSearchParams();
        if (args.days) {
          params.set('days', args.days);
        }
        return {
          url: `${apiUrl.latest_interview}${params.toString() ? `?${params.toString()}` : ''}`,
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser"))?.access}`
          }
        };
      },
    }),
    getJobInterviewDetails: build.query({
      query: (id) => ({
        url: `${apiUrl.jobsInterview}?id=${id}`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    applyInterviewFilter: build.mutation({
      query: (data) => ({
        url: `${apiUrl.interviewQuery}`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getInterviewFeedback: build.query({
      query: (id) => ({
        url: `${apiUrl.interviewFeedback}${id}/feedback/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    
    // POST interview/<int:pk>/status/
    changeInterviewStatus: build.mutation({
      query: ({ pk, ...data }) => ({
        url: `${apiUrl.interviews}interview/${pk}/status/`,
        method: 'POST',
        body: data,
      }),
    }),

    // POST candidate/<int:pk>/status/
    changeCandidateStatus: build.mutation({
      query: ({ pk, ...data }) => ({
        url: `${apiUrl.interviews}candidate/${pk}/status/`,
        method: 'POST',
        body: data,
      }),
    }),

    // POST interviewer/<int:pk>/status/
    changeInterviewerStatus: build.mutation({
      query: ({ pk, ...data }) => ({
        url: `${apiUrl.interviews}interviewer/${pk}/status/`,
        method: 'POST',
        body: data,
      }),
    }),

  }),
  overrideExisting: false,
});

export const {
  useGetInterviewListAllQuery,
  useGetInterviewListjobQuery,
  useGetInterviewListCandidateQuery,
  useGetInterviewDetailsQuery,
  useAddInterviewMutation,
  useUpdateInterviewMutation,
  useDeleteInterviewMutation,
  useGetInterviewLatestQuery,
  useGetJobInterviewDetailsQuery,
  useApplyInterviewFilterMutation,
  useGetInterviewFeedbackQuery,
  useChangeInterviewStatusMutation,
  useChangeCandidateStatusMutation,
  useChangeInterviewerStatusMutation,
} = extendedApi;
