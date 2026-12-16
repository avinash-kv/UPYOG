import React from "react";
import { Route, Navigate } from "react-router-dom";

export const PrivateRoute = ({ component: Component, roles, children, ...rest }) => {
  const kc = window.keycloak;

  return (
    <Route
      {...rest}
      render={(props) => {
        const userInfo = Digit.SessionStorage.get("User");
        const userType = userInfo?.info?.type?.toLowerCase();

        const currentPath = props.location.pathname.toLowerCase();

        const isEmployeeRoute = currentPath.includes("/employee");
        const isCitizenRoute = currentPath.includes("/citizen");

        const getLoginRedirectionLink = () => {
          if (isEmployeeRoute) {
            return "/digit-ui/employee/user/login";
          }

          return "/digit-ui/citizen/login";
        };

        // Check authentication
        if (!userInfo || kc?.authenticated !== true) {
          return (
            <Navigate
              to={{
                pathname: getLoginRedirectionLink(),
                state: {
                  from: props.location.pathname + props.location.search,
                },
              }}
            />
          );
        }

        // Prevent cross-portal access
        const isUnauthorized = (isEmployeeRoute && userType === "citizen") || (isCitizenRoute && userType === "employee");

        if (isUnauthorized) {
          return <Navigate to="/digit-ui/access-denied" />;
        }

        // Support both component and children
        if (Component) {
          return <Component {...props} />;
        }

        return children;
      }}
    />
  );
};
