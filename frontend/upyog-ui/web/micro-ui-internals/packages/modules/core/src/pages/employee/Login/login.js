import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import useInitializeUser from "../../../hooks/useInitializeUser";

const Login = () => {
  const history = useNavigate();
  const location = useLocation();

  const {
    user,
    loading,
    error,
  } = useInitializeUser();

  useEffect(() => {
    if (!user?.info) return;

    const params = new URLSearchParams(location.search);
    const redirectPath = params.get("from");

    const defaultPath =
      user.info.type?.toUpperCase() === "CITIZEN"
        ? "/digit-ui/citizen"
        : "/digit-ui/employee";

    history.replace(redirectPath || defaultPath);
  }, [user, history, location.search]);

  if (error) {
    return <div style={{ padding: 20 }}>{error.message}</div>;
  }

  return (
    <div style={{ padding: 20, textAlign: "center" }}>
      <p>{loading ? "Initializing user session..." : "Loading..."}</p>
    </div>
  );
};

export default Login;