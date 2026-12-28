import { useEffect, useState } from "react";
import { FiClock, FiRefreshCw, FiCheckCircle, FiXCircle } from "react-icons/fi";
import AdminNavbar from "../components/AdminNavbar";
import API_URL from "../services/api";

const RouteHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const formData = new URLSearchParams();
      formData.append("tag", "get-admin-route-history");
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });
      const data = await response.json();
      if (data.success) {
        setHistory(data.history || []);
      }
    } catch (error) {
      console.error("History error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="bg-light min-vh-100">
      <AdminNavbar />
      <main className="container-fluid px-4 py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">Route History</h2>
            <p className="text-muted mb-0">Completed and cancelled routes</p>
          </div>

          <button className="btn btn-outline-primary" onClick={fetchHistory}>
            <FiRefreshCw className="me-2" />
            Refresh
          </button>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="px-4">Route</th>
                    <th>User</th>
                    <th>Date</th>
                    <th>Stops</th>
                    <th>Distance</th>
                    <th>Completed</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="text-center py-5">
                        <div className="spinner-border text-primary" />
                      </td>
                    </tr>
                  ) : history.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-5 text-muted">
                        <FiClock size={35} className="mb-2" />
                        <div>No route history</div>
                      </td>
                    </tr>
                  ) : (
                    history.map((route) => (
                      <tr key={route.id}>
                        <td className="px-4">
                          <strong>#{route.id}</strong>
                        </td>
                        <td>
                          {route.user_name}
                          <br />
                          <small className="text-muted">
                            ID: {route.driver_id}
                          </small>
                        </td>
                        <td>{route.route_date}</td>
                        <td>{route.total_stops}</td>
                        <td>{route.distance_km} km</td>
                        <td>
                          {route.completed_stops}
                          {" / "}
                          {route.total_stops}
                        </td>

                        <td>
                          {route.status === "completed" ? (
                            <span className="badge bg-success-subtle text-success">
                              <FiCheckCircle className="me-1" />
                              Completed
                            </span>
                          ) : (
                            <span className="badge bg-danger-subtle text-danger">
                              <FiXCircle className="me-1" />
                              Cancelled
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
      </main>
    </div>
  );
};

export default RouteHistory;
