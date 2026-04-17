import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    checkFeatureAvailability: build.query({
      query: (featureCode) => ({
        url: `${apiUrl.settings}check-feature-availability/${featureCode}/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem("globalUser")?.access}`
        }
      }),
    }),
  }),
  overrideExisting: false,
});

export const { useLazyCheckFeatureAvailabilityQuery } = extendedApi;
