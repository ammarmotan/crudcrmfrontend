import { useState, useEffect } from "react";
import home from "./home.module.css";
import Sidebar from "./Components/sidebar";

export default function Setting() {
  // --- Theme ---
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "system");

  const [saveMessage, setSaveMessage] = useState("");

  // Apply theme to the whole app
  useEffect(() => {
    const applyTheme = (value) => {
      let effective = value;
      if (value === "system") {
        effective = window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
      }
      document.documentElement.setAttribute("data-theme", effective);
    };

    applyTheme(theme);
    localStorage.setItem("theme", theme);

    // Listen for system theme changes if "system" is selected
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => applyTheme("system");
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [theme]);

  const showSaved = (msg = "Settings saved") => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(""), 2000);
  };

  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
      />
      <div className={home.container}>
        {/* Sidebar */}
        <div className={home.sidebar}>
          <div className={home.logo}>
            <h2>UserManager</h2>
            <p>Enterprise User Management</p>
          </div>
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className={home.mainContent}>
          <div className={home.header}>
            <h1>Dashboard Settings</h1>
            <div className={home.headerActions}>
              {saveMessage && (
                <span style={{ color: "#4da6ff", fontSize: "0.9rem" }}>
                  <i className="fas fa-check-circle"></i> {saveMessage}
                </span>
              )}

              {/* User Info */}
              <div className={home.userInfo}>
                <img src="profile.png" alt="Admin" />
                <div className={home.userDetails}>
                  <div className={home.name}>Ammar Motan</div>
                  <div className={home.role}>Super Administrator</div>
                </div>
              </div>
            </div>
          </div>

          <div className={home.chartsContainer}>
            {/* Appearance / Theme */}
            <div className={home.chartCard}>
              <h3><i className="fas fa-palette"></i> Appearance</h3>
              <p>Choose how the dashboard looks to you</p>
              <div className={home.formGroup} style={{ display: "flex", gap: "12px", marginTop: "12px" }}>
                {[
                  { value: "light", label: "Light", icon: "fa-sun" },
                  { value: "dark", label: "Dark", icon: "fa-moon" },
                  { value: "system", label: "System", icon: "fa-desktop" },
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => { setTheme(opt.value); showSaved(); }}
                    className={home.actionCard}
                    style={{
                      cursor: "pointer",
                      border: theme === opt.value ? "2px solid #4da6ff" : "1px solid #ddd",
                      flex: 1,
                    }}
                  >
                    <i className={`fas ${opt.icon}`}></i>
                    <h3>{opt.label}</h3>
                  </button>
                ))}
              </div>
            </div>


          </div>
        </div>
      </div>
    </>
  );
}