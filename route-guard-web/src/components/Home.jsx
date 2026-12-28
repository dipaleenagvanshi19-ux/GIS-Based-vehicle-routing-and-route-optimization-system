import { useState } from "react";
import {
  FiNavigation,
  FiMapPin,
  FiActivity,
  FiClock,
  FiShield,
  FiUser,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    if (username === "admin" && password === "123") {
      localStorage.setItem("adminLoggedIn", "true");

      navigate("/dashboard");
    } else {
      setError("Invalid username or password");
    }
  };

  return (
    <div
      className="container-fluid min-vh-100 p-0"
      style={{
        background: "#f5f7fb",
      }}
    >
      <div className="row g-0 min-vh-100">
        <div
          className="col-lg-7 d-none d-lg-block text-white position-relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #0b1220, #172554)",
          }}
        >
          <div
            className="position-absolute rounded-circle"
            style={{
              width: "450px",
              height: "450px",
              border: "1px solid rgba(255,255,255,.08)",
              top: "-150px",
              right: "-120px",
            }}
          />
          <div
            className="position-absolute rounded-circle"
            style={{
              width: "650px",
              height: "650px",
              border: "1px solid rgba(255,255,255,.05)",
              bottom: "-350px",
              left: "-200px",
            }}
          />

          <div className="position-relative h-100 p-5 d-flex flex-column">
            <div className="d-flex align-items-center">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center me-3"
                style={{
                  width: "48px",
                  height: "48px",
                  background: "#2563eb",
                }}
              >
                <FiNavigation size={25} />
              </div>

              <div>
                <h4 className="fw-bold mb-0">RouteGuard</h4>
                <small
                  style={{
                    color: "#94a3b8",
                    letterSpacing: "2px",
                    fontSize: "9px",
                  }}
                >
                  SMART ROUTE MANAGEMENT
                </small>
              </div>
            </div>

            <div className="my-auto">
              <span
                className="badge rounded-pill px-3 py-2 mb-4"
                style={{
                  background: "rgba(37,99,235,.15)",
                  color: "#60a5fa",
                }}
              >
                <FiActivity className="me-2" />
                REAL-TIME ROUTE INTELLIGENCE
              </span>

              <h1
                className="fw-bold display-3"
                style={{
                  maxWidth: "650px",
                  lineHeight: "1.05",
                }}
              >
                Navigate smarter.
                <br />
                <span
                  style={{
                    color: "#60a5fa",
                  }}
                >
                  Move better.
                </span>
              </h1>

              <p
                className="mt-4 mb-5"
                style={{
                  color: "#94a3b8",
                  maxWidth: "520px",
                  fontSize: "16px",
                  lineHeight: "1.7",
                }}
              >
                RouteGuard helps users optimize multiple destinations, navigate
                efficiently and monitor journeys in real time.
              </p>

              <div className="row g-3">
                <div className="col-md-4">
                  <div
                    className="p-3 rounded-3 h-100"
                    style={{
                      background: "rgba(255,255,255,.05)",
                      border: "1px solid rgba(255,255,255,.08)",
                    }}
                  >
                    <FiMapPin size={22} className="text-primary mb-3" />
                    <h6 className="fw-bold">Live GPS</h6>
                    <small
                      style={{
                        color: "#94a3b8",
                      }}
                    >
                      Real-time location tracking
                    </small>
                  </div>
                </div>

                <div className="col-md-4">
                  <div
                    className="p-3 rounded-3 h-100"
                    style={{
                      background: "rgba(255,255,255,.05)",
                      border: "1px solid rgba(255,255,255,.08)",
                    }}
                  >
                    <FiNavigation size={22} className="text-primary mb-3" />
                    <h6 className="fw-bold">Smart Routes</h6>
                    <small
                      style={{
                        color: "#94a3b8",
                      }}
                    >
                      Multi-stop optimization
                    </small>
                  </div>
                </div>

                <div className="col-md-4">
                  <div
                    className="p-3 rounded-3 h-100"
                    style={{
                      background: "rgba(255,255,255,.05)",
                      border: "1px solid rgba(255,255,255,.08)",
                    }}
                  >
                    <FiActivity size={22} className="text-primary mb-3" />
                    <h6 className="fw-bold">Live Monitoring</h6>
                    <small
                      style={{
                        color: "#94a3b8",
                      }}
                    >
                      Monitor active journeys
                    </small>
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center">
              <small
                style={{
                  color: "#64748b",
                }}
              >
                © 2026 RouteGuard
              </small>

              <small
                style={{
                  color: "#64748b",
                }}
              >
                Intelligent Mobility Platform
              </small>
            </div>
          </div>
        </div>

        <div className="col-lg-5 d-flex align-items-center justify-content-center p-4">
          <div
            className="w-100"
            style={{
              maxWidth: "430px",
            }}
          >
            <div className="d-lg-none text-center mb-4">
              <div
                className="rounded-3 bg-primary text-white mx-auto mb-2 d-flex align-items-center justify-content-center"
                style={{
                  width: "50px",
                  height: "50px",
                }}
              >
                <FiNavigation size={25} />
              </div>
              <h3 className="fw-bold mb-0">RouteGuard</h3>
              <small className="text-muted">ADMIN PORTAL</small>
            </div>

            <div className="card border-0 shadow-lg rounded-4">
              <div className="card-body p-4 p-md-5">
                <div className="mb-4">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-3 bg-primary bg-opacity-10 text-primary mb-3"
                    style={{
                      width: "45px",
                      height: "45px",
                    }}
                  >
                    <FiShield size={21} />
                  </div>

                  <h2 className="fw-bold mb-2">Admin Login</h2>
                  <p className="text-muted mb-0">
                    Sign in to manage and monitor RouteGuard.
                  </p>
                </div>

                <form onSubmit={handleLogin}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">
                      Username
                    </label>

                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <FiUser className="text-muted" />
                      </span>

                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setError("");
                        }}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small">
                      Password
                    </label>

                    <div className="input-group">
                      <span className="input-group-text bg-white">
                        <FiLock className="text-muted" />
                      </span>

                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError("");
                        }}
                      />

                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <FiEyeOff /> : <FiEye />}
                      </button>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="remember"
                      />

                      <label
                        className="form-check-label small text-muted"
                        htmlFor="remember"
                      >
                        Remember me
                      </label>
                    </div>
                  </div>

                  {error && (
                    <div className="alert alert-danger py-2 small">{error}</div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2"
                  >
                    Login
                    <FiArrowRight />
                  </button>
                </form>

                <div className="mt-4 pt-3 border-top">
                  <div className="d-flex align-items-center justify-content-center gap-2">
                    <span
                      className="bg-success rounded-circle"
                      style={{
                        width: "7px",
                        height: "7px",
                      }}
                    />

                    <small className="text-muted">
                      RouteGuard services operational
                    </small>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center mt-3">
              <small className="text-muted">
                <FiClock className="me-1" />
                Real-time route monitoring platform
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
