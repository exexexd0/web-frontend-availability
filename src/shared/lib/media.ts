import { API_ORIGIN } from "../config/origin";

export const DEFAULT_IMAGE = "/default.jpg";
export const DEFAULT_VIDEO = "/default.mp4";
export const MANAGE_ENGINE_LOGO = mediaProxyUrl(
  "http://localhost:9000/media/%D1%83%D0%B1%D0%BB%D1%8E%D0%B4%D1%81%D0%BA%D0%B0%D1%8F%20%D1%85%D1%83%D0%B9%D0%BD%D1%8F-Photoroom.png",
  DEFAULT_IMAGE,
);

function mediaProxyUrl(value: string | null | undefined, fallback: string) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return fallback;
  if (trimmed.startsWith("blob:") || trimmed.startsWith("/default")) return trimmed;
  const marker = "/media/";
  const index = trimmed.indexOf(marker);
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return index >= 0 ? API_ORIGIN + trimmed.slice(index) : trimmed;
  }
  if (trimmed.startsWith("/media/")) return API_ORIGIN + trimmed;
  if (trimmed.startsWith("/")) return trimmed;
  return API_ORIGIN + marker + trimmed.replace(/^\/+/, "");
}

export function imageSource(value: string | null | undefined) {
  return mediaProxyUrl(value, DEFAULT_IMAGE);
}

export function videoSource(value: string | null | undefined) {
  return mediaProxyUrl(value, DEFAULT_VIDEO);
}
