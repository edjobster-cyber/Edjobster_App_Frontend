import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';



const extendedApi = apiBasePath.injectEndpoints({
    endpoints: (build) => ({
        getCompanyInfo: build.query({
            query: () => ({
                url: `${apiUrl.companyInfo}`
            }),
        }),
        updateCompanyInfo: build.mutation({
            query: (data) => ({
                url: `${apiUrl.companyInfo}`,
                method: "POST",
                body: data,
            })
        }),
        updateCompanyLogo: build.mutation({
            query: (data) => ({
                url: `${apiUrl.companyLogo}`,
                method: "POST",
                body: data,
            })
        }),
        addCompanyInfo: build.mutation({
            query: (data) => ({
                url: `${apiUrl.companyAdd}`,
                method: "POST",
                body: data,
            })
        }),
        getPerticularCompanyInfo: build.query({
            query: (companyId) => ({
                url: `${apiUrl.companyAdd}?id=${companyId}`
            }),
        }),
        getCareerSiteCompanyData: build.query({
            query: (companyId) => ({
                url: `${apiUrl.careerSiteCompanyData}?id=${companyId}`,
            })
        }),
        addCareerSiteCompanyData: build.mutation({
            query: (data) => ({
                url: `${apiUrl.careerSiteCompanyData}`,
                method: "POST",
                body: data,
            })
        }),
        updateCareerSiteCompanyData: build.mutation({
            query: ({ companyId, updatedcareersitedata }) => ({
                url: `${apiUrl.careerSiteCompanyData}?id=${companyId}`,
                method: 'PUT',
                body: updatedcareersitedata,
                headers: {
                  'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
                }
            }),
        }),
    }),
    overrideExisting: false,
});

export const { useGetCompanyInfoQuery, useUpdateCompanyInfoMutation, useUpdateCompanyLogoMutation, useAddCompanyInfoMutation, useGetPerticularCompanyInfoQuery, useGetCareerSiteCompanyDataQuery, useAddCareerSiteCompanyDataMutation, useUpdateCareerSiteCompanyDataMutation } = extendedApi;
