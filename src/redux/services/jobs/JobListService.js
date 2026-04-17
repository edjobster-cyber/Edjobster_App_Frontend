import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    getJobList: build.query({
      query: () => ({
        url: `${apiUrl.jobs}all-jobs/`,
      }),
    }),
    getJobDetails: build.query({
      query: (id) => ({
        url: `${apiUrl.jobs}job-details/${id}/`,
      }),
    }),
    getJobCandidates: build.query({
      query: (id) => ({
        url: `${apiUrl.jobs}job-candidates/${id}/`
      })
    }),
    getJobCandidate: build.query({
      query: ({id,stage}) => ({
        url: `${apiUrl.jobs}job-candidates/${id}/${stage}/`
      })
    }),
    filterJob: build.mutation({
      query: (queryString) => ({
        url: `${apiUrl.jobs}all-jobs?${queryString}`,
        method: 'GET',
      }),
    }),
    getTemplateJobList: build.query({
      query: () => ({
        url: `${apiUrl.jobs}all-template-jobs/`,
      }),
    }),
    // Draft save jobs list
    getDraftSaveJobList: build.query({
      query: () => ({
        url: `${apiUrl.jobs}all-draftsave-jobs/`,
      }),
    }),
    getTemplateJobDetails: build.query({
      query: (id) => ({
        url: `${apiUrl.jobs}all-template-jobs/${id}/`,
      }),
    }),
    publishTemplateJob: build.mutation({
      query: (data) => ({
        url: `${apiUrl.jobs}all-template-jobs/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    deleteTemplateSaveJob: build.mutation({
      query: (id) => ({
        url: `${apiUrl.jobs}all-template-jobs/${id}/`,
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    getDraftSaveJobDetails: build.query({
      query: (id) => {
        if (!id || id === 'undefined') {
          throw new Error('Draft Job ID is required');
        }
        return {
          url: `${apiUrl.jobs}all-draftsave-jobs/${id}/`,
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
          }
        };
      },
    }),
    deleteDraftSaveJob: build.mutation({
      query: (id) => ({
        url: `${apiUrl.jobs}all-draftsave-jobs/${id}/`,
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    publishDraftSaveJob: build.mutation({
      query: (data) => ({
        url: `${apiUrl.jobs}all-draftsave-jobs/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    getAssociatedJobs: build.query({
      query: (id) => ({
        url: `${apiUrl.jobs}associate-job-apply/${id}/`,
        method: 'GET',
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetJobListQuery,
  useGetJobDetailsQuery,
  useGetJobCandidatesQuery,
  useGetJobCandidateQuery,
  useFilterJobMutation,
  useGetTemplateJobListQuery,
  useGetDraftSaveJobListQuery,
  useGetTemplateJobDetailsQuery,
  usePublishTemplateJobMutation,
  useDeleteTemplateSaveJobMutation,
  useGetDraftSaveJobDetailsQuery,
  useDeleteDraftSaveJobMutation,
  usePublishDraftSaveJobMutation,
  useGetAssociatedJobsQuery

} = extendedApi;
