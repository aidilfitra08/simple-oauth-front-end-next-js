// API Configuration
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export const API_ENDPOINTS = {
  HEALTH: `${API_BASE_URL}/health`,
  PROVIDERS: `${API_BASE_URL}/api/providers`,
  AUTH: {
    GOOGLE_LOGIN: `${API_BASE_URL}/api/auth/google/login`,
    GITHUB_LOGIN: `${API_BASE_URL}/api/auth/github/login`,
    FACEBOOK_LOGIN: `${API_BASE_URL}/api/auth/facebook/login`,
    MICROSOFT_LOGIN: `${API_BASE_URL}/api/auth/microsoft/login`,
  },
  USER: {
    PROFILE: `${API_BASE_URL}/api/user/profile`,
    LOGOUT: `${API_BASE_URL}/api/logout`,
  },
  PROTECTED: {
    DATA: `${API_BASE_URL}/api/protected/data`,
  },
};
