import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Dashboard, Auth } from "@/layouts";
import { useAuth } from "@/context/auth";
import { Spinner } from "@material-tailwind/react";

function App() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner />
      </div>
    );
  }
  return (
    <Routes>
      {/* Protected Dashboard Routes */}
      <Route
        path="/dashboard/*"
        element={
          isAuthenticated ? (
            <Dashboard />
          ) : (
            <Navigate to="/auth/sign-in" replace />
          )
        }
      />

      {/* Authentication Routes */}
      <Route
        path="/auth/*"
        element={
          isAuthenticated ? <Navigate to="/dashboard/home" replace /> : <Auth />
        }
      />

      {/* Default Redirect */}
      <Route
        path="*"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard/home" replace />
          ) : (
            <Navigate to="/auth/sign-in" replace />
          )
        }
      />
    </Routes>
  );
}

export default App;
