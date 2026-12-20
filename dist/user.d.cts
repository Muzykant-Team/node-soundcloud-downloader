import { AxiosInstance } from "axios";
/**
 * A Soundcloud user
 */
interface User {
  kind: string;
  avatar_url: string;
  city: string;
  comments_count: number;
  country_code: string;
  created_at: string;
  description: string;
  followers_count: number;
  followings_count: number;
  first_name: string;
  full_name: string;
  groups_count: number;
  id: number;
  last_name: string;
  permalink_url: string;
  uri: string;
  username: string;
}
/** @internal */
export declare const getUser: (url: string, clientID: string, axiosInstance: AxiosInstance) => Promise<User>;
export {};
//# sourceMappingURL=user.d.cts.map