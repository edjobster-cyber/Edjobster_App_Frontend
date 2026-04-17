import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    getOrganizationalEmails: build.query({
      query: () => ({
        url: `${apiUrl.settings}organizational-email/`,
      }),
    }),
    getOrganizationalEmailById: build.query({
      query: (id) => ({
        url: `${apiUrl.settings}organizational-email/${id}/`,
      }),
    }),
    getOrganizationalEmailByEmail: build.query({
      query: (email) => ({
        url: `${apiUrl.settings}organizational-email/`,
        body: email
      }),
    }),
    addOrganizationalEmail: build.mutation({
      query: (data) => ({
        url: `${apiUrl.settings}organizational-email/`,
        method: 'POST',
        body: data,
      }),
    }),
    updateOrganizationalEmail: build.mutation({
      query: ({ id, ...data }) => ({
        url: `${apiUrl.settings}organizational-email/${id}/`,
        method: 'PUT',
        body: data,
      }),
    }),
    deleteOrganizationalEmail: build.mutation({
      query: (id) => ({
        url: `${apiUrl.settings}organizational-email/${id}/`,
        method: 'DELETE',
      }),
    }),
    verifyOrganizationalEmail: build.mutation({
      query: (id) => ({
        url: `${apiUrl.settings}organizational-email/${id}/verify/`,
        method: 'POST',
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetOrganizationalEmailsQuery,
  useGetOrganizationalEmailByIdQuery,
  useGetOrganizationalEmailByEmailQuery,
  useAddOrganizationalEmailMutation,
  useUpdateOrganizationalEmailMutation,
  useDeleteOrganizationalEmailMutation,
  useVerifyOrganizationalEmailMutation,
} = extendedApi;