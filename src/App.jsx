import { matchPath, Navigate, Route, Routes, useLocation } from "react-router";
import Header from "./components/Header";
import Footer from "./components/Footer";
import SignedOutRoute from "./components/SignedOutRoute.jsx";
import CompletionSaveNotifications from "./components/CompletionSaveNotifications.jsx";
import CompletionSaveRecovery from "./components/CompletionSaveRecovery.jsx";
import ToastProvider from "./components/ToastProvider.jsx";
import { useAuth } from "./hooks/useAuth.js";
import useCompletionSaver from "./hooks/useCompletionSaver";
import HomePage from "./pages/HomePage.jsx";
import ExercisePage from "./pages/ExercisePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import PasswordPage from "./pages/PasswordPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";

function AppContent() {
  const { pathname } = useLocation();
  const isAuthPage = ["/login", "/login/password", "/register", "/forgot-password"]
    .some((path) => matchPath(path, pathname));
  const { user, isLoading: authLoading } = useAuth();
  const userId = user?.uid;
  const saving = useCompletionSaver(userId);

  return (
    <>
      {!isAuthPage && <Header />}

      <main tabIndex={-1}>
        <CompletionSaveNotifications attempts={saving.attempts} />

        <Routes>
          <Route
            path="/"
            element={
              <HomePage userId={userId} authLoading={authLoading} />
            }
          />
          <Route
            path="/:language/:exercise"
            element={
              <ExercisePage
                userId={userId}
                onRoundComplete={saving.onRoundComplete}
              />
            }
          />
          <Route
            path="/login"
            element={
              <SignedOutRoute user={user}>
                <LoginPage />
              </SignedOutRoute>
            }
          />
          <Route
            path="/login/password"
            element={
              <SignedOutRoute user={user}>
                <PasswordPage />
              </SignedOutRoute>
            }
          />
          <Route
            path="/register"
            element={
              <SignedOutRoute user={user}>
                <RegisterPage />
              </SignedOutRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <SignedOutRoute user={user}>
                <ForgotPasswordPage />
              </SignedOutRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        {!isAuthPage && <CompletionSaveRecovery attempts={saving.attempts} onRetry={saving.retry} />}
      </main>

      <Footer />
    </>
  );
}

export default function App() {
  return <ToastProvider><AppContent /></ToastProvider>;
}
