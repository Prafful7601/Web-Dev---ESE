// Logo.jsx - the purple "T" badge plus the app name, used in the top bar and on the login page
export default function Logo() {
  return (
    <div className="logo">
      <span className="logo-mark" aria-hidden="true">T</span>
      <span className="logo-name">TaskTrack</span>
    </div>
  );
}
