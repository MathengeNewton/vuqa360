import React, { createContext, useState, useEffect, useContext } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userDetails, setUserDetails] = useState(null);

  useEffect(() => {
    const sessionData = JSON.parse(localStorage.getItem("sessionData"));
    const storedUserDetails = JSON.parse(localStorage.getItem("userDetails"));
    if (sessionData && storedUserDetails) {
      const { expiry, isAuthenticated: sessionAuth } = sessionData;
      if (expiry > Date.now() && sessionAuth) {
        setIsAuthenticated(sessionAuth);
        setUserDetails(storedUserDetails);
      } else {
        localStorage.removeItem("sessionData");
        localStorage.removeItem("userDetails");
      }
    }
    setTimeout(() => setIsLoading(false), 0);
  }, []);

  const login = (token, userDetails) => {
    setIsAuthenticated(true);
    setUserDetails(userDetails);
    localStorage.setItem("token", token);
    localStorage.setItem("userDetails", JSON.stringify(userDetails));
    const expiry = Date.now() + 24 * 60 * 60 * 1000;
    localStorage.setItem(
      "sessionData",
      JSON.stringify({ isAuthenticated: true, expiry })
    );
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUserDetails(null);
    localStorage.clear();
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, login, logout, isLoading, userDetails }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
