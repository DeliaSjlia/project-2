import beePhoto from "../assets/images/bee-422797_1280.jpg";

// Decorative photo for the split layout of the sign-in pages (.auth-page--split).
export default function AuthImage() {
  return (
    <img
      className="auth-image"
      src={beePhoto}
      alt=""
      width="1280"
      height="718"
    />
  );
}
