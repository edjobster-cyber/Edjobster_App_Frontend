import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    getLinkedInCompany: build.query({
      query: () => ({
        url: `${apiUrl.settings}linkedin-company/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('globalUser')?.access}`
        }
      })
    }),
    
    createLinkedInCompany: build.mutation({
      query: (companyData) => ({
        url: `${apiUrl.settings}linkedin-company/`,
        method: 'POST',
        body: companyData,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('globalUser')?.access}`
        }
      })
    }),
    
    updateLinkedInCompany: build.mutation({
      query: ({ companyId, ...updateData }) => ({
        url: `${apiUrl.settings}linkedin-company/${companyId}`,
        method: 'PUT',
        body: updateData,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('globalUser')?.access}`
        }
      })
    }),
    
    deleteLinkedInCompany: build.mutation({
      query: (companyId) => ({
        url: `${apiUrl.settings}linkedin-company/${companyId}`,
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('globalUser')?.access}`
        }
      })
    }),

  }),
  overrideExisting: false,
});

export const {
  useGetLinkedInCompanyQuery,
  useCreateLinkedInCompanyMutation,
  useUpdateLinkedInCompanyMutation,
  useDeleteLinkedInCompanyMutation
} = extendedApi;
