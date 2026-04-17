import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    generateJobDescription: build.mutation({
      query: (data) => ({
        url: `${apiUrl.ai}generate-job-description/`,
        method: 'POST',
        body: data,
      }),
    }),
    generateAssessmentQuestions: build.mutation({
      query: (data) => ({
        url: `${apiUrl.ai}generate-assessment-questions/`,
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useGenerateJobDescriptionMutation,
  useGenerateAssessmentQuestionsMutation
} = extendedApi; 