import { FiNavigation, FiLogOut } from "react-icons/fi";
import { NavLink, useNavigate } from "react-router-dom";

const AdminNavbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container-fluid px-4">
        <NavLink
          to="/dashboard"
          className="navbar-brand d-flex align-items-center fw-bold"
        >
          <span
            className="bg-primary rounded-3 d-flex align-items-center justify-content-center me-2"
            style={{
              width: "38px",
              height: "38px",
            }}
          >
            <FiNavigation size={20} />
          </span>
          RouteGuard
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#adminNavbar"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="adminNavbar">
          <ul className="navbar-nav ms-4 gap-lg-2">
            <li className="nav-item">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active fw-semibold" : ""}`
                }
              >
                Dashboard
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/users"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active fw-semibold" : ""}`
                }
              >
                Users
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/routes"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active fw-semibold" : ""}`
                }
              >
                Routes
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/history"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active fw-semibold" : ""}`
                }
              >
                Route History
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/analytics"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active fw-semibold" : ""}`
                }
              >
                Analytics
              </NavLink>
            </li>
          </ul>

          <div className="dropdown ms-auto">
            <button
              className="btn btn-dark dropdown-toggle d-flex align-items-center"
              data-bs-toggle="dropdown"
            >
              <span
                className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-2"
                style={{
                  width: "34px",
                  height: "34px",
                }}
              >
                A
              </span>
              Admin
            </button>

            <ul className="dropdown-menu dropdown-menu-end shadow">
              <li>
                <button
                  className="dropdown-item text-danger"
                  onClick={handleLogout}
                >
                  <FiLogOut className="me-2" />
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;
