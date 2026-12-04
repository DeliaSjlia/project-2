import { Navigate, Route, Routes } from "react-router";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CompletionSaveStatus from "./components/CompletionSaveStatus";
import { useAuth } from "./hooks/useAuth.js";
import useCompletionSaver from "./hooks/useCompletionSaver";
import HomePage from "./pages/HomePage.jsx";
import ExercisePage from "./pages/ExercisePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import PasswordPage from "./pages/PasswordPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";

export default function App() {
  const { user, isLoading: authLoading } = useAuth();
  const userId = user?.uid;
  const saving = useCompletionSaver(userId);

  function guestOnly(page) {
    return user ? <Navigate to="/" replace /> : page;
  }

  return (
    <>
      <Header />

      <main>
        <CompletionSaveStatus attempts={saving.attempts} onRetry={saving.retry} />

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
          <Route path="/login" element={guestOnly(<LoginPage />)} />
          <Route
            path="/login/password"
            element={guestOnly(<PasswordPage />)}
          />
          <Route path="/register" element={guestOnly(<RegisterPage />)} />
          <Route
            path="/forgot-password"
            element={guestOnly(<ForgotPasswordPage />)}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
}
