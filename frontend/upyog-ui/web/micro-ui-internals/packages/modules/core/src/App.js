import React, { useEffect } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import { AccessibilityProvider } from "./context/AccessibilityContext";

import EmployeeApp from "./pages/employee";
import CitizenApp from "./pages/citizen";

import AccessDenied from "./components/AccessDenied";

import LandingPage from "./pages/LandingPage/LandingPage";
import About from "./pages/LandingPage/About";
import ContactUs from "./pages/LandingPage/ContactUs";
import PrivacyPolicy from "./pages/LandingPage/PrivacyPolicy";
import UserGuide from "./pages/LandingPage/UserGuide";

import useInitializeUser from "./hooks/useInitializeUser";

export const DigitApp = ({
  stateCode,
  modules,
  appTenants,
  logoUrl,
  initData,
}) => {
  const { pathname } = useLocation();

  const innerWidth = window.innerWidth;
  const cityDetails = Digit.ULBService.getCurrentUlb();

  const { data: storeData } = Digit.Hooks.useStore.getInitData();
  const { stateInfo } = storeData || {};

  const keycloak = window.keycloak;
  const keycloakAuthenticated = keycloak?.authenticated === true;

  // --------------------------------------------------
  // USER INITIALIZATION
  // --------------------------------------------------

  const {
    user: userDetails,
    loading: userLoading,
    error: userError,
    fetchUser,
  } = useInitializeUser({
    enabled: keycloakAuthenticated,
  });

  const userType = (
    userDetails?.info?.type ||
    keycloak?.idTokenParsed?.type ||
    keycloak?.tokenParsed?.type ||
    ""
  ).toUpperCase();

  const isEmployee =
    userType === "EMPLOYEE" ||
    pathname.split("/").includes("employee");

  const CITIZEN = userType
    ? userType === "CITIZEN"
    : !isEmployee;

  const sessionReady =
    keycloakAuthenticated &&
    !userLoading &&
    !!userDetails?.info;

  const DSO = Digit.UserService.hasAccess(["FSM_DSO"]);

  // --------------------------------------------------
  // SESSION STORAGE CLEANUP
  // --------------------------------------------------

  useEffect(() => {
    if (!pathname?.includes("application-details")) {
      if (!pathname?.includes("inbox")) {
        Digit.SessionStorage.del("fsm/inbox/searchParams");
      }

      if (pathname?.includes("search")) {
        Digit.SessionStorage.del("fsm/search/searchParams");
      }
    }

    if (!pathname?.includes("dss")) {
      Digit.SessionStorage.del("DSS_FILTERS");
    }

    if (pathname === "/digit-ui/employee") {
      Digit.SessionStorage.del("SEARCH_APPLICATION_DETAIL");
      Digit.SessionStorage.del("WS_EDIT_APPLICATION_DETAILS");
      Digit.SessionStorage.del("WS_DISCONNECTION");
    }
  }, [pathname]);

  // --------------------------------------------------
  // SCROLL TO TOP ON ROUTE CHANGE
  // --------------------------------------------------

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, [pathname]);

  // --------------------------------------------------
  // COMMON PROPS
  // --------------------------------------------------

  const handleUserDropdownSelection = (option) => {
    option.func();
  };

  const mobileView = innerWidth <= 640;

  const sourceUrl = `${window.location.origin}/employee`;

  const commonProps = {
    stateInfo,
    userDetails,
    CITIZEN,
    cityDetails,
    mobileView,
    handleUserDropdownSelection,
    logoUrl,
    DSO,
    stateCode,
    modules,
    appTenants,
    sourceUrl,
    pathname,
    initData,
  };

  // --------------------------------------------------
  // SESSION INITIALIZATION UI
  // --------------------------------------------------

  const renderSessionLoader = () => {
    if (userError) {
      return (
        <div style={{ padding: 20, textAlign: "center" }}>
          <p>Unable to initialize your session.</p>
          <button onClick={fetchUser}>Retry</button>
        </div>
      );
    }

    return (
      <div style={{ padding: 20, textAlign: "center" }}>
        <p>Initializing user session...</p>
      </div>
    );
  };

  // --------------------------------------------------
  // PROTECTED ROUTE HANDLING
  // --------------------------------------------------

  const renderProtectedApp = (appType) => {
    // No Keycloak authentication.
    if (!keycloakAuthenticated) {
      return <Navigate to="/digit-ui/home" replace />;
    }

    // Wait until user details are initialized.
    if (userLoading || !sessionReady) {
      return renderSessionLoader();
    }

    // Prevent citizens from accessing employee application.
    if (appType === "employee" && userType === "CITIZEN") {
      return <Navigate to="/digit-ui/citizen" replace />;
    }

    // Prevent employees from accessing citizen application.
    if (appType === "citizen" && userType === "EMPLOYEE") {
      return <Navigate to="/digit-ui/employee" replace />;
    }

    return appType === "employee" ? (
      <EmployeeApp {...commonProps} />
    ) : (
      <CitizenApp {...commonProps} />
    );
  };

  // --------------------------------------------------
  // KEYCLOAK CALLBACK NAVIGATION
  // --------------------------------------------------

  const renderKeycloakCallback = () => {
    if (!keycloakAuthenticated) {
      return <Navigate to="/digit-ui/home" replace />;
    }

    if (userLoading || !sessionReady) {
      return renderSessionLoader();
    }

    const redirectPath = sessionStorage.getItem(
      "post_keycloak_redirect"
    );

    if (redirectPath) {
      sessionStorage.removeItem("post_keycloak_redirect");

      return <Navigate to={redirectPath} replace />;
    }

    return (
      <Navigate
        to={
          userType === "CITIZEN"
            ? "/digit-ui/citizen"
            : "/digit-ui/employee"
        }
        replace
      />
    );
  };

  // --------------------------------------------------
  // ROUTES
  // --------------------------------------------------

  return (
    <AccessibilityProvider>
      <Routes>

        {/* EMPLOYEE APPLICATION */}
        <Route
          path="/digit-ui/employee/*"
          element={renderProtectedApp("employee")}
        />

        {/* PUBLIC LANDING PAGE */}
        <Route
          path="/digit-ui/home"
          element={<LandingPage {...commonProps} />}
        />

        <Route
          path="/digit-ui/home/about"
          element={<About {...commonProps} />}
        />

        <Route
          path="/digit-ui/home/contact"
          element={<ContactUs {...commonProps} />}
        />

        <Route
          path="/digit-ui/home/privacy-policy"
          element={<PrivacyPolicy {...commonProps} />}
        />

        <Route
          path="/digit-ui/home/user-guide"
          element={<UserGuide {...commonProps} />}
        />

        <Route
          path="/digit-ui/home/training"
          element={<UserGuide {...commonProps} />}
        />

        {/* CITIZEN CALLBACK */}
        <Route
          path="/digit-ui/citizen/home"
          element={renderKeycloakCallback()}
        />

        {/* CITIZEN PUBLIC PAGES */}
        <Route
          path="/digit-ui/citizen/about"
          element={<About {...commonProps} />}
        />

        <Route
          path="/digit-ui/citizen/contact"
          element={<ContactUs {...commonProps} />}
        />

        <Route
          path="/digit-ui/citizen/privacy-policy"
          element={<PrivacyPolicy {...commonProps} />}
        />

        <Route
          path="/digit-ui/citizen/user-guide"
          element={<UserGuide {...commonProps} />}
        />

        <Route
          path="/digit-ui/citizen/training"
          element={<UserGuide {...commonProps} />}
        />

        {/* CITIZEN APPLICATION */}
        <Route
          path="/digit-ui/citizen/*"
          element={renderProtectedApp("citizen")}
        />

        {/* ACCESS DENIED */}
        <Route
          path="/digit-ui/access-denied"
          element={<AccessDenied />}
        />

        {/* FALLBACK */}
        <Route
          path="*"
          element={
            <Navigate to="/digit-ui/home" replace />
          }
        />

      </Routes>
    </AccessibilityProvider>
  );
};