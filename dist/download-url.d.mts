/** @internal @packageDocumentation */
import { AxiosInstance } from "axios";
import m3u8stream from "m3u8stream";
declare const fromURL: (url: string, clientID: string, axiosInstance: AxiosInstance, options?: {
  apiTimeout?: number;
  streamTimeout?: number;
}) => Promise<any | m3u8stream.Stream>;
export { fromURL as default };
//# sourceMappingURL=download-url.d.mts.map