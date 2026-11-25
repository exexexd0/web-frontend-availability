import type { AppDispatch } from "../../../app/store";
import { errorMessage } from "../../../shared/api/errorMessage";
import { httpClient, setMemoryToken } from "../../../shared/api";
import { resetFilters } from "../../component/model/componentsSlice";
import { clearSession, setAuthError, setSession } from "./userSlice";

function rememberToken(token: string) {
  document.cookie = `access_token=${encodeURIComponent(token)}; Path=/; SameSite=Lax; Secure`;
  localStorage.setItem("access_token", token);
  setMemoryToken(token);
}

export async function login(dispatch: AppDispatch, credentials: { login: string; password: string }) {
  try {
    const response = await httpClient.post<{ data?: { access_token?: string } }>("/api/users/login", credentials);
    const token = response.data.data?.access_token;
    if (!token) throw new Error("Пустой токен");
    rememberToken(token);
    dispatch(setSession(token));
  } catch (error) {
    dispatch(setAuthError(errorMessage(error, "Не удалось войти")));
    throw error;
  }
}

export async function logout(dispatch: AppDispatch) {
  try {
    await httpClient.post("/api/users/logout");
    setMemoryToken(null);
    dispatch(clearSession());
    dispatch(resetFilters());
  } catch (error) {
    dispatch(setAuthError(errorMessage(error, "Не удалось выйти")));
    throw error;
  }
}
