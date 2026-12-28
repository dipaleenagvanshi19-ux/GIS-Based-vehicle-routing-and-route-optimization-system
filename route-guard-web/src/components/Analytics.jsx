import { useEffect, useState } from "react";
import {
  FiBarChart2,
  FiCheckCircle,
  FiXCircle,
  FiActivity,
} from "react-icons/fi";
import AdminNavbar from "../components/AdminNavbar";
import API_URL from "../services/api";

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchAnalytics = async () => {
    try {
      const formData = new URLSearchParams();
      formData.append("tag", "get-admin-dashboard");
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });

      const result = await response.json();
      if (result.success) {
        setData(result.statistics);
      }
    } catch (error) {
      console.error("Analytics error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  const stats = data || {};
  const totalRoutes = stats.total_routes || 0;
  const completed = stats.completed_routes || 0;
  const active = stats.active_routes || 0;
  const cancelled = stats.cancelled_routes || 0;

  return (
    <div className="bg-light min-vh-100">
      <AdminNavbar />
      <main className="container-fluid px-4 py-4">
        <div className="mb-4">
          <h2 className="fw-bold mb-1">Analytics</h2>

          <p className="text-muted mb-0">
            RouteGuard route performance overview
          </p>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-md-3">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <FiBarChart2 className="text-primary mb-3" size={25} />
                <small className="text-muted">Total Routes</small>
                <h3 className="fw-bold">{totalRoutes}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <FiCheckCircle className="text-success mb-3" size={25} />
                <small className="text-muted">Completed</small>
                <h3 className="fw-bold">{completed}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <FiActivity className="text-warning mb-3" size={25} />
                <small className="text-muted">Active</small>
                <h3 className="fw-bold">{active}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <FiXCircle className="text-danger mb-3" size={25} />
                <small className="text-muted">Cancelled</small>
                <h3 className="fw-bold">{cancelled}</h3>
              </div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-4">Route Distribution</h5>
            <div className="mb-4">
              <div className="d-flex justify-content-between mb-2">
                <span>Completed</span>
                <strong>{completed}</strong>
              </div>
             <div className="progress">
                <div
                  className="progress-bar bg-success"
                  style={{
                    width: `${
                      totalRoutes ? (completed / totalRoutes) * 100 : 0
                    }%`,
                  }}
                />
              </div>
            </div>
            <div className="mb-4">
              <div className="d-flex justify-content-between mb-2">
                <span>Active</span>
                <strong>{active}</strong>
              </div>

              <div className="progress">
                <div
                  className="progress-bar bg-warning"
                  style={{
                    width: `${totalRoutes ? (active / totalRoutes) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="d-flex justify-content-between mb-2">
                <span>Cancelled</span>
                <strong>{cancelled}</strong>
              </div>
              <div className="progress">
                <div
                  className="progress-bar bg-danger"
                  style={{
                    width: `${
                      totalRoutes ? (cancelled / totalRoutes) * 100 : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
