import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    addLogin: build.mutation({
      query: (data) => ({
        url: `${apiUrl.signIn}`,
        method: "POST",
        body: data,
      }),
      transformResponse: (data) => {
        localStorage.setItem("globalUser", data)
        return data
      }
    }),
    leadCapture: build.mutation({
      query: (data) => ({
        url: `${apiUrl.leadCapture}`,
        method: "POST",
        body: data,
      }),
    }),
    leadVerify: build.query({
      query: (data) => ({
        url: `${apiUrl.leadVerify}?token=${data}`,
        method: "GET",
      }),
    }),
    leadRegnretToken: build.mutation({
      query: (data) => ({
        url: `${apiUrl.leadVerify}?token=${data}`,
        method: "POST",
      }),
    }),
    leadRegnretid: build.mutation({
      query: (data) => ({
        url: `${apiUrl.leadVerify}?id=${data}`,
        method: "POST",
      }),
    }),
    leadCreateTrialUser: build.mutation({
      query: (data) => ({
        url: `${apiUrl.leadCreateTrialUser}`,
        method: "POST",
        body: data,
      }),
    }),

  }),
  overrideExisting: false,
});

export const { useAddLoginMutation, useLeadCaptureMutation, useLazyLeadVerifyQuery, useLeadRegnretTokenMutation,useLeadRegnretidMutation, useLeadCreateTrialUserMutation } = extendedApi;
