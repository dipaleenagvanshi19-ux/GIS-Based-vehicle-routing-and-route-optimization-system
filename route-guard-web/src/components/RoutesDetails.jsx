import { useEffect, useState } from "react";
import {
  FiMap,
  FiRefreshCw,
  FiSearch,
  FiCheckCircle,
  FiXCircle,
  FiActivity,
} from "react-icons/fi";
import AdminNavbar from "./AdminNavbar";
import API_URL from "../services/api";

const RoutesDetails = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const formData = new URLSearchParams();
      formData.append("tag", "get-admin-routes");
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });
      const data = await response.json();
      if (data.success) {
        setRoutes(data.routes || []);
      }
    } catch (error) {
      console.error("Routes error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const filteredRoutes = routes.filter((route) => {
    const text = `${route.user_name}
          ${route.zone}
          ${route.status}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  const getStatus = (status) => {
    if (status === "completed") {
      return (
        <span className="badge bg-success-subtle text-success">
          <FiCheckCircle className="me-1" />
          Completed
        </span>
      );
    }

    if (status === "cancelled") {
      return (
        <span className="badge bg-danger-subtle text-danger">
          <FiXCircle className="me-1" />
          Cancelled
        </span>
      );
    }

    return (
      <span className="badge bg-warning-subtle text-warning">
        <FiActivity className="me-1" />
        {status || "Active"}
      </span>
    );
  };

  return (
    <div className="bg-light min-vh-100">
      <AdminNavbar />
      <main className="container-fluid px-4 py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">Routes</h2>
            <p className="text-muted mb-0">View RouteGuard routes</p>
          </div>
          <button className="btn btn-outline-primary" onClick={fetchRoutes}>
            <FiRefreshCw className="me-2" />
            Refresh
          </button>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="row mb-4">
              <div className="col-md-5">
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <FiSearch />
                  </span>

                  <input
                    className="form-control"
                    placeholder="Search user, zone or status..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Date</th>
                    <th>Zone</th>
                    <th>Stops</th>
                    <th>Distance</th>
                    <th>Progress</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="text-center py-5">
                        <div className="spinner-border text-primary" />
                      </td>
                    </tr>
                  ) : filteredRoutes.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-5 text-muted">
                        <FiMap size={35} className="mb-2" />
                        <div>No routes found</div>
                      </td>
                    </tr>
                  ) : (
                    filteredRoutes.map((route) => (
                      <tr key={route.id}>
                        <td>#{route.id}</td>
                        <td>
                          <strong>{route.user_name}</strong>
                          <br />
                          <small className="text-muted">
                            ID: {route.driver_id}
                          </small>
                        </td>
                        <td>{route.route_date}</td>
                        <td>{route.zone}</td>
                        <td>{route.total_stops}</td>
                        <td>{route.distance_km} km</td>
                        <td
                          style={{
                            minWidth: "140px",
                          }}
                        >
                          <div
                            className="progress"
                            style={{
                              height: "7px",
                            }}
                          >
                            <div
                              className="progress-bar"
                              style={{
                                width: `${route.progress}%`,
                              }}
                            />
                          </div>
                          <small>{route.progress}%</small>
                        </td>
                        <td>{getStatus(route.status)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RoutesDetails;
