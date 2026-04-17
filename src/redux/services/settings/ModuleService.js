import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    getModulesDetails: build.query({
      query: (id) => ({
        url: `${apiUrl.modules}?id=${id}`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getModulesTypesDetails: build.query({
      query: (moduleType) => ({
        url: `${apiUrl.modulestypes}?moduleType=${moduleType}`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getModulesCompanyDetails: build.query({
      query: () => ({
        url: `${apiUrl.modulescompany}`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    getModulesList: build.query({
      query: () => ({
        url: `${apiUrl.modules}`,
      }),
    }),
    addModules: build.mutation({
      query: (data) => ({
        url: `${apiUrl.modules}`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    updateModules: build.mutation({
      query: (data) => ({
        url: `${apiUrl.modules}`,
        method: 'PUT',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
    deleteModules: build.mutation({
      query: (id) => ({
        url: `${apiUrl.modules}?id=${id}`,
        method: 'DELETE',
        body: {id},
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser").access}`
        }
      }),
    }),
  }),
  overrideExisting: false,
});

export const { 
  useGetModulesDetailsQuery, 
  useGetModulesTypesDetailsQuery,
  useGetModulesCompanyDetailsQuery, 
  useGetModulesListQuery,
  useAddModulesMutation,
  useUpdateModulesMutation, 
  useDeleteModulesMutation 
} = extendedApi;  