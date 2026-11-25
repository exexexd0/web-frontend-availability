import type { ReactNode } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../app/store";
import { logout } from "../../entities/user/model/session";

function tabClass(isActive: boolean) {
  return "tab-bar__item" + (isActive ? " tab-bar__item--active" : "");
}

function unavailableTab(label: string, icon: ReactNode) {
  return (
    <span className="tab-bar__item" aria-disabled="true" title="Недоступно для гостя">
      <span className="tab-bar__icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </span>
  );
}

const addIcon = (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 5a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H6a1 1 0 1 1 0-2h5V6a1 1 0 0 1 1-1z" />
  </svg>
);

const loginIcon = (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 17l5-5-5-5v3H2v4h8v3zm9-14h-8a2 2 0 0 0-2 2v3h2V5h8v14h-8v-3H9v3a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z" />
  </svg>
);

export function BottomNavbar() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state: RootState) => state.user.isAuthenticated);
  const loading = useSelector((state: RootState) => state.components.loading);

  async function handleExit() {
    try {
      await logout(dispatch);
      navigate("/");
    } catch {
      return;
    }
  }

  return (
    <nav className="tab-bar" aria-label="Основная навигация">
      <NavLink end to="/" className={({ isActive }) => tabClass(isActive)}>
        <span className="tab-bar__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4h10a2 2 0 0 1 2 2v2.2l3.2-1.8a1 1 0 0 1 1.5.9v8.4a1 1 0 0 1-1.5.9L16 14.8V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 2v12h10V6H4zm14 3.5-2 1.1v2.8l2 1.1V9.5z" />
          </svg>
        </span>
        <span>Лента</span>
      </NavLink>

      {isAuthenticated === 1 ? (
        <NavLink to="/add" className={({ isActive }) => tabClass(isActive)}>
          <span className="tab-bar__icon" aria-hidden="true">{addIcon}</span>
          <span>Добавить</span>
        </NavLink>
      ) : (
        unavailableTab("Добавить", addIcon)
      )}

      <NavLink to="/components" className={({ isActive }) => tabClass(isActive)}>
        <span className="tab-bar__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z" />
          </svg>
        </span>
        <span>Плитка</span>
      </NavLink>

      {isAuthenticated === 1 ? (
        <button className="tab-bar__item" type="button" onClick={() => void handleExit()} disabled={loading}>
          <span className="tab-bar__icon" aria-hidden="true">{loginIcon}</span>
          <span>Выход</span>
        </button>
      ) : (
        <NavLink to="/login" className={({ isActive }) => tabClass(isActive)}>
          <span className="tab-bar__icon" aria-hidden="true">{loginIcon}</span>
          <span>Вход</span>
        </NavLink>
      )}
    </nav>
  );
}
