import { useEffect } from "react";
import { initializeFeed } from "../../entities/component/model/componentsSlice";
import { useSelector } from "react-redux";
import { Outlet, useLocation } from "react-router-dom";
import type { RootState } from "../../app/store";
import { RequestBlock } from "../../shared/ui/RequestBlock";
import { BottomNavbar } from "../bottom-navbar/BottomNavbar";

export function AppLayout() {
  const { pathname } = useLocation();
  const isFeed = pathname === "/" || pathname.startsWith("/component/");
  const isAuthenticated = useSelector((state: RootState) => state.user.isAuthenticated);
  useEffect(() => { void initializeFeed().catch(() => undefined); }, [isAuthenticated]);
  const loading = useSelector((state: RootState) => state.components.loading);

  return (
    <div className={"app-shell" + (isFeed ? " app-shell--feed" : "")}>
      {loading ? <RequestBlock /> : null}
      <main className={"app-content" + (isFeed ? " app-content--feed" : "")}>
        <Outlet />
      </main>
      <BottomNavbar />
    </div>
  );
}