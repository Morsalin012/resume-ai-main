import { apiSlice } from "../services/apiSlice";

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  username: string;
}

export interface UserProfile {
  title: string;
  bio: string;
  location: string;
  website: string;
  phone_numbers: string[];
  social_media: Record<string, string>;
  experiences: Array<Record<string, unknown>>;
  educations: Array<Record<string, unknown>>;
  skills: Array<Record<string, unknown>>;
  languages: Array<Record<string, unknown>>;
  interests: Array<{ name: string }>;
  projects: Array<Record<string, unknown>>;
  certifications: Array<Record<string, unknown>>;
  achievements: Array<Record<string, unknown>>;
}

interface UserProfileResponse {
  user: User;
  profile: UserProfile;
}

interface SocialAuthArgs {
  provider: string;
  state: string;
  code: string;
}

interface CreateUserResponse {
  success: boolean;
  user: User;
}

const authApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    retrieveUser: builder.query<User, void>({
      query: () => "/users/me/",
    }),
    retrieveUserProfile: builder.query<UserProfileResponse, string | number>({
      query: (user) => `/profile?u=${user}`,
      extraOptions: { authRequired: false },
    }),
    updateUserProfile: builder.mutation<
      UserProfileResponse,
      { profile: Partial<UserProfile> }
    >({
      query: ({ profile }) => ({
        url: "/profile",
        method: "PATCH",
        body: { profile },
      }),
    }),
    socialAuthenticate: builder.mutation<CreateUserResponse, SocialAuthArgs>({
      query: ({ provider, state, code }) => ({
        url: `/o/${provider}/?state=${encodeURIComponent(
          state
        )}&code=${encodeURIComponent(code)}`,
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }),
    }),
    login: builder.mutation({
      query: ({ email, password }) => ({
        url: "/jwt/create/",
        method: "POST",
        body: { email, password },
      }),
    }),
    register: builder.mutation({
      query: ({
        first_name,
        last_name,
        email,
        userName,
        password,
        re_password,
      }) => ({
        url: "/users/",
        method: "POST",
        body: {
          first_name,
          last_name,
          email,
          username: userName,
          password,
          re_password,
        },
      }),
    }),
    verify: builder.mutation({
      query: () => ({
        url: "/jwt/verify/",
        method: "POST",
      }),
    }),
    logout: builder.mutation({
      query: () => ({
        url: "/logout/",
        method: "POST",
      }),
    }),
    activation: builder.mutation({
      query: ({ uid, token }) => ({
        url: "/users/activation/",
        method: "POST",
        body: { uid, token },
      }),
    }),
    resetPassword: builder.mutation({
      query: (email) => ({
        url: "/users/reset_password/",
        method: "POST",
        body: { email },
      }),
    }),
    resetPasswordConfirm: builder.mutation({
      query: ({ uid, token, new_password, re_new_password }) => ({
        url: "/users/reset_password_confirm/",
        method: "POST",
        body: { uid, token, new_password, re_new_password },
      }),
    }),
  }),
});

export const {
  useRetrieveUserQuery,
  useRetrieveUserProfileQuery,
  useUpdateUserProfileMutation,
  useSocialAuthenticateMutation,
  useLoginMutation,
  useRegisterMutation,
  useVerifyMutation,
  useLogoutMutation,
  useActivationMutation,
  useResetPasswordMutation,
  useResetPasswordConfirmMutation,
} = authApiSlice;
