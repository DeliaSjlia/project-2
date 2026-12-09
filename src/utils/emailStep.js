import { getAuthErrorMessage } from "./authErrors.js";

// Decides where the login email step leads: existing accounts to the
// password page, unknown addresses to registration.
export async function resolveEmailStep(email, checkEmailExists) {
  const trimmedEmail = email.trim();

  try {
    const exists = await checkEmailExists(trimmedEmail);
    return {
      path: exists ? "/login/password" : "/register",
      email: trimmedEmail,
    };
  } catch (error) {
    return { error: getAuthErrorMessage(error) };
  }
}
