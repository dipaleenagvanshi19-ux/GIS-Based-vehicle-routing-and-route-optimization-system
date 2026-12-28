import { useEffect, useState } from "react";
import {
  FiUsers,
  FiMap,
  FiCheckCircle,
  FiXCircle,
  FiActivity,
  FiMapPin,
  FiBarChart2,
  FiRefreshCw,
} from "react-icons/fi";
import API_URL from "../services/api";
import { BsFillRouterFill } from "react-icons/bs";
import AdminNavbar from "./AdminNavbar";

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = async (manual = false) => {
    try {
      if (manual) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      const formData = new URLSearchParams();
      formData.append("tag", "get-admin-dashboard");
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },

        body: formData.toString(),
      });
      if (!response.ok) {
        throw new Error("Server returned an error");
      }
      const data = await response.json();
      console.log("Admin Dashboard:", data);
      if (data.success) {
        setDashboard(data);
      } else {
        setError(data.message || "Failed to load dashboard");
      }
    } catch (err) {
      console.error("Dashboard error:", err);

      setError("Unable to connect to server");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(() => {
      fetchDashboard();
    }, 10000);
    return () => {
      clearInterval(interval);
    };
  }, []);

  if (loading && !dashboard) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" />
          <h6 className="fw-semibold">Loading Dashboard...</h6>
          <small className="text-muted">Fetching latest RouteGuard data</small>
        </div>
      </div>
    );
  }

  const stats = dashboard?.statistics || {};
  const totalUsers = stats.total_users || 0;
  const totalRoutes = stats.total_routes || 0;
  const activeRoutes = stats.active_routes || 0;
  const completedRoutes = stats.completed_routes || 0;
  const cancelledRoutes = stats.cancelled_routes || 0;
  const totalStops = stats.total_stops || 0;
  const completedStops = stats.completed_stops || 0;
  const pendingStops = stats.pending_stops || 0;
  const totalDistance = stats.total_distance || 0;
  const recentRoutes = dashboard?.recent_routes || [];

  const completedPercentage =
    totalRoutes > 0 ? Math.round((completedRoutes / totalRoutes) * 100) : 0;
  const activePercentage =
    totalRoutes > 0 ? Math.round((activeRoutes / totalRoutes) * 100) : 0;
  const cancelledPercentage =
    totalRoutes > 0 ? Math.round((cancelledRoutes / totalRoutes) * 100) : 0;

  return (
    <div className="bg-light min-vh-100">
      <AdminNavbar />
      <main className="container-fluid px-4 py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">Dashboard</h2>
            <p className="text-muted mb-0">
              Overview of RouteGuard activity and route performance
            </p>
          </div>

          <button
            className="btn btn-outline-primary d-flex align-items-center gap-2"
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
          >
            <FiRefreshCw className={refreshing ? "spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center">
            <span>{error}</span>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => fetchDashboard(true)}
            >
              Retry
            </button>
          </div>
        )}

        <div className="row g-4 mb-4">
          <div className="col-xl-3 col-md-6">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between">
                  <div>
                    <p className="text-muted mb-2">Total Users</p>
                    <h3 className="fw-bold mb-1">{totalUsers}</h3>
                    <small className="text-muted">Registered users</small>
                  </div>
                  <div
                    className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FiUsers size={25} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between">
                  <div>
                    <p className="text-muted mb-2">Total Routes</p>
                    <h3 className="fw-bold mb-1">{totalRoutes}</h3>
                    <small className="text-muted">All routes</small>
                  </div>

                  <div
                    className="bg-info bg-opacity-10 text-info rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FiMap size={25} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between">
                  <div>
                    <p className="text-muted mb-2">Active Routes</p>
                    <h3 className="fw-bold mb-1">{activeRoutes}</h3>
                    <small className="text-warning">Currently active</small>
                  </div>
                  <div
                    className="bg-warning bg-opacity-10 text-warning rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FiActivity size={25} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-md-6">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between">
                  <div>
                    <p className="text-muted mb-2">Completed Routes</p>
                    <h3 className="fw-bold mb-1">{completedRoutes}</h3>
                    <small className="text-success">
                      {completedPercentage}% completion
                    </small>
                  </div>
                  <div
                    className="bg-success bg-opacity-10 text-success rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FiCheckCircle size={25} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex align-items-center">
                  <div
                    className="bg-danger bg-opacity-10 text-danger rounded-3 d-flex align-items-center justify-content-center me-3"
                    style={{
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FiXCircle size={24} />
                  </div>
                  <div>
                    <p className="text-muted mb-1">Cancelled Routes</p>
                    <h4 className="fw-bold mb-0">{cancelledRoutes}</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex align-items-center">
                  <div
                    className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center me-3"
                    style={{
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FiMapPin size={24} />
                  </div>

                  <div>
                    <p className="text-muted mb-1">Total Stops</p>
                    <h4 className="fw-bold mb-0">{totalStops}</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex align-items-center">
                  <div
                    className="bg-info bg-opacity-10 text-info rounded-3 d-flex align-items-center justify-content-center me-3"
                    style={{
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <BsFillRouterFill size={24} />
                  </div>
                  <div>
                    <p className="text-muted mb-1">Total Distance</p>
                    <h4 className="fw-bold mb-0">{totalDistance} km</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div>
                    <h5 className="fw-bold mb-1">Route Status</h5>
                    <small className="text-muted">
                      Overall route distribution
                    </small>
                  </div>
                  <FiBarChart2 size={24} className="text-primary" />
                </div>

                <div className="mb-4">
                  <div className="d-flex justify-content-between mb-2">
                    <span>
                      <FiCheckCircle className="text-success me-2" />
                      Completed
                    </span>
                    <strong>{completedRoutes}</strong>
                  </div>

                  <div
                    className="progress"
                    style={{
                      height: "9px",
                    }}
                  >
                    <div
                      className="progress-bar bg-success"
                      style={{
                        width: `${completedPercentage}%`,
                      }}
                    />
                  </div>
                  <small className="text-muted">
                    {completedPercentage}% of all routes
                  </small>
                </div>

                <div className="mb-4">
                  <div className="d-flex justify-content-between mb-2">
                    <span>
                      <FiActivity className="text-warning me-2" />
                      Active
                    </span>
                    <strong>{activeRoutes}</strong>
                  </div>

                  <div
                    className="progress"
                    style={{
                      height: "9px",
                    }}
                  >
                    <div
                      className="progress-bar bg-warning"
                      style={{
                        width: `${activePercentage}%`,
                      }}
                    />
                  </div>
                  <small className="text-muted">
                    {activePercentage}% of all routes
                  </small>
                </div>

                <div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>
                      <FiXCircle className="text-danger me-2" />
                      Cancelled
                    </span>
                    <strong>{cancelledRoutes}</strong>
                  </div>

                  <div
                    className="progress"
                    style={{
                      height: "9px",
                    }}
                  >
                    <div
                      className="progress-bar bg-danger"
                      style={{
                        width: `${cancelledPercentage}%`,
                      }}
                    />
                  </div>
                  <small className="text-muted">
                    {cancelledPercentage}% of all routes
                  </small>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div>
                    <h5 className="fw-bold mb-1">Stop Summary</h5>
                    <small className="text-muted">
                      Overall stop completion
                    </small>
                  </div>
                  <FiMapPin size={24} className="text-primary" />
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span>Total Stops</span>
                  <strong>{totalStops}</strong>
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-success">Completed Stops</span>
                  <strong>{completedStops}</strong>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span className="text-warning">Pending Stops</span>
                  <strong>{pendingStops}</strong>
                </div>

                <div
                  className="progress"
                  style={{
                    height: "12px",
                  }}
                >
                  <div
                    className="progress-bar bg-success"
                    style={{
                      width: `${
                        totalStops > 0
                          ? Math.round((completedStops / totalStops) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <div className="d-flex justify-content-between mt-2">
                  <small className="text-muted">Completion</small>
                  <small className="fw-semibold">
                    {totalStops > 0
                      ? Math.round((completedStops / totalStops) * 100)
                      : 0}
                    %
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-body p-0">
            <div className="p-4 border-bottom">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="fw-bold mb-1">Recent Routes</h5>
                  <small className="text-muted">Latest route activity</small>
                </div>
                <span className="badge bg-primary-subtle text-primary">
                  {recentRoutes.length} routes
                </span>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="px-4">User</th>
                    <th>Date</th>
                    <th>Zone</th>
                    <th>Stops</th>
                    <th>Distance</th>
                    <th>Progress</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRoutes.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-5">
                        <FiMap size={35} className="text-muted mb-2" />

                        <p className="text-muted mb-0">No routes available</p>
                      </td>
                    </tr>
                  ) : (
                    recentRoutes.map((route) => (
                      <tr key={route.id}>
                        <td className="px-4">
                          <div className="d-flex align-items-center">
                            <div
                              className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center me-2"
                              style={{
                                width: "35px",
                                height: "35px",
                              }}
                            >
                              <FiUsers size={16} />
                            </div>
                            <div>
                              <div className="fw-semibold">
                                {route.user_name}
                              </div>
                              <small className="text-muted">
                                ID: {route.driver_id}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>{route.route_date}</td>
                        <td>
                          <span className="badge bg-light text-dark border">
                            {route.zone || "Mysuru"}
                          </span>
                        </td>
                        <td>
                          <strong>{route.total_stops}</strong>
                        </td>
                        <td>{route.distance_km} km</td>
                        <td
                          style={{
                            minWidth: "150px",
                          }}
                        >
                          <div
                            className="progress mb-1"
                            style={{
                              height: "7px",
                            }}
                          >
                            <div
                              className={`progress-bar ${
                                route.status === "completed"
                                  ? "bg-success"
                                  : route.status === "cancelled"
                                    ? "bg-danger"
                                    : "bg-primary"
                              }`}
                              style={{
                                width: `${route.progress}%`,
                              }}
                            />
                          </div>
                          <small className="text-muted">
                            {route.progress}%
                          </small>
                        </td>

                        <td>
                          {route.status === "completed" ? (
                            <span className="badge bg-success-subtle text-success">
                              <FiCheckCircle className="me-1" />
                              Completed
                            </span>
                          ) : route.status === "cancelled" ? (
                            <span className="badge bg-danger-subtle text-danger">
                              <FiXCircle className="me-1" />
                              Cancelled
                            </span>
                          ) : (
                            <span className="badge bg-warning-subtle text-warning">
                              <FiActivity className="me-1" />

                              {route.status || "Active"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="text-center py-4">
          <small className="text-muted">
            © 2026 RouteGuard — Smart Route Management
          </small>

          <div>
            <small className="text-success">● Database connected</small>
            <small className="text-muted ms-3">Auto refresh: 10 seconds</small>
          </div>
        </div>
      </main>

      <style>
        {`
          .spin {
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            from {
              transform: rotate(0deg);
            }

            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>
    </div>
  );
};

export default Dashboard;
