import axios from "axios";
import { getToken } from "../utils/tokenStorage";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getToken();

    if (token && !config.headers.has("Authorization")) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  undefined,
  {
    runWhen: ({ method, url }) =>
      method !== "post" || (url !== "/auth/login" && url !== "/auth/cadastro"),
  },
);
