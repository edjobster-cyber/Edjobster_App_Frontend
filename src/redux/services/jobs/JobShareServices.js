import { apiBasePath } from '../BaseUrl';
import { apiUrl } from '../../../utils/api';

const extendedApi = apiBasePath.injectEndpoints({
  endpoints: (build) => ({
    getShortUrl: build.query({
      query: (id) => ({
        url: `${apiUrl.settings}short-url/${id}/`,
      }),
    }),
    getQrCode: build.query({
      query: (id) => ({
        url: `${apiUrl.settings}qr-code/${id}/`,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetShortUrlQuery,
  useGetQrCodeQuery,
} = extendedApi;
