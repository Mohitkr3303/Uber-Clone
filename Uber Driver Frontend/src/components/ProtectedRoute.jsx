import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { setDriver } from "../redux/Slices/authSlice.js";

function ProtectedRoute() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const driver = sessionStorage.getItem("driver");

      if (driver) {
        dispatch(setDriver(JSON.parse(driver)));
        setAuthenticated(true);
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(
          "https://ride-app-backend-uydz.onrender.com/api/v1/driver/refresh-token",
          {
            withCredentials: true,
          },
        );

        if (res.data.success) {
          // res.data.data is now the driver profile (not the raw tokens)
          sessionStorage.setItem("driver", JSON.stringify(res.data.data));
          dispatch(setDriver(res.data.data));

          setAuthenticated(true);
        } else {
          setAuthenticated(false);
        }
      } catch {
        setAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) return <h1>Loading...</h1>;

  return authenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
