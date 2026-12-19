import { matchPath, Navigate, Route, Routes, useLocation } from "react-router";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import SignedOutRoute from "./components/SignedOutRoute.jsx";
import CompletionSaveStatus from "./components/CompletionSaveStatus";
import { useAuth } from "./hooks/useAuth.js";
import useCompletionSaver from "./hooks/useCompletionSaver";
import HomePage from "./pages/HomePage.jsx";
import ExercisePage from "./pages/ExercisePage.jsx";
import OwnVocabularyPage from "./pages/OwnVocabularyPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import PasswordPage from "./pages/PasswordPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";

export default function App() {
  const { pathname } = useLocation();
  const isAuthPage = ["/login", "/login/password", "/register", "/forgot-password"]
    .some((path) => matchPath(path, pathname));
  const { user, isLoading: authLoading } = useAuth();
  const userId = user?.uid;
  const saving = useCompletionSaver(userId);

  return (
    <>
      {!isAuthPage && <Header />}

      <main>
        <CompletionSaveStatus attempts={saving.attempts} onRetry={saving.retry} />

        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute user={user} isLoading={authLoading}>
                <HomePage userId={userId} authLoading={authLoading} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/:language/:exercise"
            element={
              <ProtectedRoute user={user} isLoading={authLoading}>
                <ExercisePage
                  userId={userId}
                  onRoundComplete={saving.onRoundComplete}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/:language/vocabulary/own"
            element={
              <ProtectedRoute user={user} isLoading={authLoading}>
                <OwnVocabularyPage userId={userId} />
              </ProtectedRoute>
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
      </main>

      <Footer />
    </>
  );
}
