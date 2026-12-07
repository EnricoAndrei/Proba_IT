import "./App.css";
import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import MainPage from "./pages/main/main.jsx";
import VlogsPage from "./pages/vlogs/VlogsPage.jsx";
import VlogDetailPage from "./pages/vlogs/VlogDetailPage.jsx";
import LoginPage from "./pages/login/LoginPage.jsx";
import RegisterPage from "./pages/register/RegisterPage.jsx";
import ProfilePage from "./pages/profile/ProfilePage.jsx";

function loadSavedUser() {
  try {
    const rawUser = localStorage.getItem("user");
    if (!rawUser) {
      return null;
    }
    return JSON.parse(rawUser);
  } 
  catch {
    return null;
  }
}

export default function App() {
  const [token, setToken] = useState(function initToken() {
    return localStorage.getItem("token");
  });
  const [user, setUser] = useState(loadSavedUser);

  useEffect(
    function verifySavedSession() {
      if (!token) {
        return;
      }

      let isCancelled = false;

      async function checkSession() {
        try {
          const response = await fetch("http://localhost:5000/api/auth/me", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (isCancelled) {
            return;
          }

          if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            setToken(null);
            setUser(null);
            return;
          }

          if (response.ok) {
            const data = await response.json();
            if (data.user) {
              setUser(data.user);
              localStorage.setItem("user", JSON.stringify(data.user));
            }
          }
        } catch {
          // Keep local state if the server is temporarily unreachable.
        }
      }

      checkSession();

      return function cleanup() {
        isCancelled = true;
      };
    },
    [token]
  );

  function handleLogin(newToken, newUser) {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout user={user} onLogout={handleLogout} />}>
          <Route path="/" element={<MainPage />} />
          <Route path="/vlogs" element={<VlogsPage />} />
          <Route path="/vlogs/:id" element={<VlogDetailPage />} />
          <Route
            path="/login"
            element={<LoginPage user={user} onLogin={handleLogin} />}
          />
          <Route path="/register" element={<RegisterPage user={user} />} />
          <Route
            path="/profile"
            element={<ProfilePage user={user} token={token} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
