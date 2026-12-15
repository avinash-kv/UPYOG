import { useMemo } from "react";
import { useLocation } from "react-router-dom";

/**
 * React Router v6 replacement for common `useRouteMatch()` usage where the
 * matched "module" base path is `/digit-ui/{citizen|employee}/{moduleCode}`.
 */
export default function useModuleBasePath() {
  const { pathname } = useLocation();
  return useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    let path = pathname;
    if ((parts[0] === "digit-ui" || parts[0] === "upyog-ui") && parts.length >= 3 && (parts[1] === "citizen" || parts[1] === "employee")) {
      // Employee shell routes live under /digit-ui/employee/user/... but the app match path is /digit-ui/employee
      if (parts[1] === "employee" && parts[2] === "user") {
        path = `/${parts[0]}/${parts[1]}`;
      } else {
        path = `/${parts.slice(0, 3).join("/")}`;
      }
    }
    return { path, url: path, isExact: pathname === path, params: {} };
  }, [pathname]);
}
