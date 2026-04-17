import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    getCandidateList: build.query({
      query: () => ({
        url: `${apiUrl.candidate}candidate/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getCandidateDetails: build.query({
      query: (id) => ({
        url: `${apiUrl.candidate}details/?id=${id}`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    addApplyJob: build.mutation({
      query: (data) => ({
        url: `${apiUrl.candidate}apply/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    addCandidateDetails: build.mutation({
        query: (data) => ({
          url: `${apiUrl.candidate}create-candidate/`,
          method: 'POST',
          body: data,
          headers: {
            'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
          }
        }),
      }),
    deleteCandidate: build.mutation({
      query: (id) => ({
        url: `${apiUrl.candidate}create-candidates/${id}/`,
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    addCandidate: build.mutation({
      query: (data) => ({
        url: `${apiUrl.createCandidateWithResume}`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      })
    }),
    addCandidateWithResume: build.mutation({
      query: (data) => ({
        url: `${apiUrl.createCandidateWithResume}`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      })
    }),
    addCandidateDocument: build.mutation({
      query: (data) => ({
        url: `${apiUrl.candidate}candidate/upload-document/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    deleteCandidateDocument: build.mutation({
      query: (data) => ({
        url: `${apiUrl.candidate}candidate/upload-document/`,
        method: 'DELETE',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    updateCandidateStatus: build.mutation({
      query: (data) => ({
        url: `${apiUrl.candidate}update-candidate-pipeline-status/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      })
    }),
    hiringStage: build.query({
      query: (id) => ({
        url: `${apiUrl.settings}pipeline-stage/?id=${id}`,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),

    addParseResume: build.mutation({
      query: (data) => ({
        url: `${apiUrl.parseResume}`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      })
    }),
    getCandidateById: build.query({
      query: (id) => ({
        url: `${apiUrl.candidate}create-candidates/${id}/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    editCandidate: build.mutation({
      query: ({id,data}) => ({
        url: `${apiUrl.candidate}create-candidates/${id}/`,
        method: 'PUT',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    addMultipleCandidate: build.mutation({
      query: ({data,id}) => ({
        url: `${apiUrl.candidate}multiple-jobs/${id}/`,
        method: 'POST',
        body:{
          job_ids:data
        },
      }),
    }),
    emailSettingSmtpData: build.mutation({
      query: (data) => ({
        url: `${apiUrl.candidate}email_setting_smtp/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getEmailSettingSmtpData: build.query({
      query: () => ({
        url: `${apiUrl.candidate}email_setting_smtp/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    updateEmailSettingSmtpData: build.mutation({
      query: (data) => ({
        url: `${apiUrl.candidate}email_setting_smtp/${data.id}/`,
        method: 'PUT',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    deleteEmailSettingSmtpData: build.mutation({
      query: (id) => ({
        url: `${apiUrl.candidate}email_setting_smtp/${id}/`,
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getEmailCredentials: build.query({
      query: () => ({
        url: `${apiUrl.settings}email_credentials/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getCandidateTimeline: build.query({
      query: (candidateId) => ({
        url: `${apiUrl.candidateTimeline}${candidateId}/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    addAssignJobToCandidates: build.mutation({
      query: (data) => ({
        url: `${apiUrl.assignJobToCandidates}`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      })
    }),
    addEmailToCandidates: build.mutation({
      query: (data) => ({
        url: `${apiUrl.candidate}candidate-bulk-mail-send/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getCandidateDailyEmailQuota: build.query({
      query: () => ({
        url: `${apiUrl.candidate}daily-email-quota/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getHiringStatusTimeline: build.query({
      query: (candidateId) => ({
        url: `${apiUrl.candidate}hiring-status-timeline/${candidateId}/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getDailyCandidateCount: build.query({
      query: (args = {}) => {
        const params = new URLSearchParams();
        if (args.days) {
          params.set('days', args.days);
        }
        return {
          url: `${apiUrl.candidate}daily-candidate-count/${params.toString() ? `?${params.toString()}` : ''}`,
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser"))?.access}`
          }
        };
      },
    }),
    overrideExisting: false,
  }),
});

export const {
  useGetCandidateListQuery,
  useAddCandidateDetailsMutation,
  useGetCandidateDetailsQuery,
  useAddApplyJobMutation,
  useDeleteCandidateMutation,
  useAddCandidateMutation,
  useAddCandidateWithResumeMutation,
  useAddCandidateDocumentMutation,
  useDeleteCandidateDocumentMutation,
  useUpdateCandidateStatusMutation,
  useHiringStageQuery,
  useAddParseResumeMutation,
  useGetCandidateByIdQuery,
  useEditCandidateMutation,
  useAddMultipleCandidateMutation,

  useEmailSettingSmtpDataMutation,
  useGetEmailSettingSmtpDataQuery,
  useUpdateEmailSettingSmtpDataMutation,
  useDeleteEmailSettingSmtpDataMutation,
  useGetEmailCredentialsQuery,
  useGetCandidateTimelineQuery,
  useAddAssignJobToCandidatesMutation,
  useAddEmailToCandidatesMutation,
  useGetCandidateDailyEmailQuotaQuery,
  useGetHiringStatusTimelineQuery,
  useGetDailyCandidateCountQuery
} = extendedApi;
