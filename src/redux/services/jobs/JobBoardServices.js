import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    // getJobBoardList: build.query({
    //   query: () => ({
    //     url: `${apiUrl.jobs}job-board/`,
    //   }),
    // }),
    // jobBoard: build.mutation({
    //   query: (data) => ({
    //     url: `${apiUrl.jobs}job-board/`,
    //     method: 'POST',
    //     body: data,
    //     headers: {
    //       'Authorization': `Bearer ${JSON.parse(localStorage.getItem("globalUser")).access}`
    //     }
    //   }),
    // }),
    getJobBoardList: build.query({
      query: () => ({
        url: `${apiUrl.settings}job-board-list/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('globalUser')?.access}`
        }
      })
    }),
    getJobBoard: build.query({
      query: () => ({
        url: `${apiUrl.settings}job-board/`,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('globalUser')?.access}`
        }
      })
    }),
    jobBoard: build.mutation({
      query: (data) => ({
        url: `${apiUrl.settings}job-board/`,
        method: 'POST',
        body: data,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('globalUser')?.access}`
        }
      })
    })

  }),
  overrideExisting: false,
});

export const {
  useGetJobBoardListQuery,
  useGetJobBoardQuery,
  useJobBoardMutation
} = extendedApi;
