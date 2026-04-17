import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    jobStats: build.query({
      query: (id) => ({
        url: `${apiUrl.jobs}job-stats/?job=${id}`,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    getJob: build.query({
      query: () => ({
        url: `${apiUrl.jobs}all-jobs/`,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    getJobeDetails: build.query({
      query: (id) => {
        if (!id || id === 'undefined') {
          throw new Error('Job ID is required');
        }
        return {
          url: `${apiUrl.jobs}job-details/${id}/`,
          // headers: {
          //   'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
          // }
        };
      },
    }),

    getTemplateJobsDetails: build.query({
      query: (id) => {
        if (!id || id === 'undefined') {
          throw new Error('Draft Job ID is required');
        }
        return {
          url: `${apiUrl.jobs}template-job-details/${id}/`,
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
          }
        };
      },
    }),

    addJob: build.mutation({
      query: (data) => ({
        url: `${apiUrl.jobs}job/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    addJobDocument: build.mutation({
      query: (data) => ({
        url: `${apiUrl.jobs}job/upload-document/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),

    deleteJobDocument: build.mutation({
      query: (data) => ({
        url: `${apiUrl.jobs}job/upload-document/`,
        method: 'DELETE',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    addJobAssesment: build.mutation({
      query: (data) => ({
        url: `${apiUrl.jobs}job/upload_assessment/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),

    deleteJobAssesment: build.mutation({
      query: (data) => ({
        url: `${apiUrl.jobs}job/upload_assessment/`,
        method: 'DELETE',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),

    getJobDocument: build.query({
      query: (id) => ({
        url: `${apiUrl.jobs}job/upload-document/${id}`,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),

    deleteJob: build.mutation({
      query: (id) => ({
        url: `${apiUrl.jobs}job/${id}`,
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      })
    }),
    updateJob: build.mutation({
      query: ({ id, updatedJob }) => {
        // Log the updatedJob data before making the PUT request
        console.log('Updated Job id:', id);
    
        return {
          url: `${apiUrl.jobs}job/${id}`,
          method: 'PUT',
          body: updatedJob,
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
          }
        };
      }
    }),
    updateJobStatus: build.mutation({
      query: (data) => ({
        url: `${apiUrl.jobs}job-stats/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      })
    }),

    applyJobFilter: build.mutation({
      query: (data) => ({
        url: `${apiUrl.jobs}job_query/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    getDailyJobsCount: build.query({
      query: (args = {}) => {
        const params = new URLSearchParams();
        if (args.days) {
          params.set('days', args.days);
        }
        return {
          url: `${apiUrl.jobs}daily-jobs-count/${params.toString() ? `?${params.toString()}` : ''}`,
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser"))?.access}`
          }
        };
      },
    }),
    getJobTimeline: build.query({
      query: (jobId) => ({
        url: `${apiUrl.jobTimeline}${jobId}/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useJobStatsQuery,
  useGetJobQuery,
  useGetJobeDetailsQuery,
  useGetTemplateJobsDetailsQuery,
  useAddJobMutation,
  useAddJobDocumentMutation,
  useDeleteJobDocumentMutation,
  useAddJobAssesmentMutation,
  useDeleteJobAssesmentMutation,
  useGetJobDocumentQuery,
  useDeleteJobMutation,
  useUpdateJobMutation,
  useUpdateJobStatusMutation,
  useApplyJobFilterMutation,
  useGetDailyJobsCountQuery,
  useGetJobTimelineQuery,
} = extendedApi;
