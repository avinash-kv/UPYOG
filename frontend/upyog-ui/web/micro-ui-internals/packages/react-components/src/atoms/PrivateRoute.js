// import React from "react";
// import { Navigate, useLocation } from "react-router-dom";

// /**
//  * PrivateRoute component for React Router v6
//  * Protects routes that require authentication
//  * 
//  * Usage:
//  * <Route path="profile" element={<PrivateRoute><ProfileComponent /></PrivateRoute>} />
//  * 
//  * @param {Object} props
//  * @param {React.ReactNode} props.children - Component to render if authenticated
//  * @returns {React.ReactNode}
//  */
// export const PrivateRoute = ({ children }) => {
//   const user = Digit.UserService.getUser();
//   const userType = Digit.UserService.getType();
//   const location = useLocation();
  
//   /**
//    * Get login redirection link based on user type
//    * @returns {string} Login page URL
//    */
//   const getLoginRedirectionLink = () => {
//     if (userType === "employee") {
//       return "/upyog-ui/employee/user/login";
//     } else {
//       return "/upyog-ui/citizen/login";
//     }
//   };

//   // Check if user is authenticated
//   if (!user || !user.access_token) {
//     // Not logged in - redirect to login page with return URL
//     return (
//       <Navigate 
//         to={getLoginRedirectionLink()} 
//         state={{ from: location.pathname + location.search }} 
//         replace 
//       />
//     );
//   }

//   // User is authenticated - render protected content
//   return children;
// };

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
