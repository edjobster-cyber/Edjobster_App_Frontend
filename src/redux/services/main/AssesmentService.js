import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    getAssesment: build.query({
      query: () => ({
        url: `${apiUrl.assesment}`,
        // method: 'GET',
      }),
    }),
   
    addAssesment: build.mutation({
      query: (data) => ({
        url: `${apiUrl.assesment}`,
        method: 'POST',
        body: data,
      }),
    }),
    updateAssesment: build.mutation({
      query: ({data,id}) => ({
        url: `${apiUrl.assesment}${id}`,
        method: 'PUT',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
    deleteAssesment: build.mutation({
      query: (id) => ({
        url: `${apiUrl.assesment}?id=${id}`,
        method: 'DELETE',
      }),
    }),
    applyAssesmentFilter: build.mutation({
      query: (data) => ({
        url: `${apiUrl.assesmentFilter}`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
        }
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAssesmentQuery,
  useAddAssesmentMutation,
  useUpdateAssesmentMutation,
  useDeleteAssesmentMutation,
  useApplyAssesmentFilterMutation
} = extendedApi;
