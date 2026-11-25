import { API_ORIGIN } from "../config/origin";
import { Api, HttpClient } from "./Api";

let memoryToken: string | null = null;

export function setMemoryToken(token: string | null) {
  memoryToken = token;
}

const http = new HttpClient({ baseURL: API_ORIGIN });

http.instance.interceptors.request.use((config) => {
  if (memoryToken) {
    config.headers.Authorization = `Bearer ${memoryToken}`;
  }
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }
  return config;
});

export const api = new Api(http);
export const httpClient = http.instance;
