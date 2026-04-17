import { apiUrl } from "../utils/api";
import { apiBasePath } from "./services/BaseUrl";

let token = null;
const globalUser = JSON.parse(localStorage.getItem("globalUser"));
if (globalUser && globalUser.access) {
  token = globalUser.access;
} else {
  // Handle case where token is not available
  console.error("Access token not found in localStorage");
}
const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    dashStats: build.query({
      // accepts optional { days?: number }
      query: (args = {}) => {
        const params = new URLSearchParams();
        if (typeof args.days === 'number') {
          params.set('days', String(args.days));
        }
        const queryString = params.toString();
        return {
          url: `${apiUrl.jobs}dashboard-stats/${queryString ? `?${queryString}` : ''}`,
          headers: {
            // 'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
            'Authorization': token ? `Bearer ${token}` : null,
          }
        };
      },
    }),  
    dashCards: build.query({
      // accepts optional { days?: number }
      query: (args = {}) => {
        const params = new URLSearchParams();
        if (typeof args.days === 'number') {
          params.set('days', String(args.days));
        }
        const queryString = params.toString();
        return {
          url: `${apiUrl.candidate}dashboard-cards/${queryString ? `?${queryString}` : ''}`,
          headers: {
            // 'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
            'Authorization': token ? `Bearer ${token}` : null,
          }
        };
      },
    }),     
    hiringFunnel: build.query({
      // accepts optional { days?: number }
      query: (args = {}) => {
        const params = new URLSearchParams();
        if (typeof args.days === 'number') {
          params.set('days', String(args.days));
        }
        const queryString = params.toString();
        return {
          url: `${apiUrl.candidate}hiring-funnel/${queryString ? `?${queryString}` : ''}`,
          headers: {
            // 'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
            'Authorization': token ? `Bearer ${token}` : null,
          }
        };
      },
    }),
    hiresBySource: build.query({
      query: (args = {}) => {
        const params = new URLSearchParams();
        if (typeof args.days === 'number') {
          params.set('days', String(args.days));
        }
        const queryString = params.toString();
        return {
          url: `${apiUrl.candidate}hires-by-source/${queryString ? `?${queryString}` : ''}`,
          headers: {
            'Authorization': token ? `Bearer ${token}` : null,
          }
        };
      },
    }),     
    orderTimeline: build.query({
      query: (args = {}) => {
        const params = new URLSearchParams();
        if (typeof args.days === 'number') {
          params.set('days', String(args.days));
        }
        const queryString = params.toString();
        return {
          url: `${apiUrl.common}timeline/${queryString ? `?${queryString}` : ''}`,
          headers: {
            'Authorization': token ? `Bearer ${token}` : null,
          }
        };
      },
    }),     
  }),
  overrideExisting: false,
});

export const {
  useDashStatsQuery,
  useDashCardsQuery,
  useHiringFunnelQuery,
  useHiresBySourceQuery,
  useOrderTimelineQuery,
} = extendedApi;
