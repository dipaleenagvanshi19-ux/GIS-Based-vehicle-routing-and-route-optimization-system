import { useEffect, useState } from "react";
import {
  FiUsers,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";
import AdminNavbar from "../components/AdminNavbar";
import API_URL from "../services/api";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const formData = new URLSearchParams();
      formData.append(
        "tag",
        "get-admin-users"
      );
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
        body: formData.toString(),
      });

      const data = await response.json();
      if (data.success) {
        setUsers(data.users || []);
      }

    } catch (error) {
      console.error(
        "Users error:",
        error
      );

    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchUsers();
  }, []);


  const filteredUsers = users.filter((user) => {
    const text =
      `${user.name} ${user.mobile}`
        .toLowerCase();
    return text.includes(
      search.toLowerCase()
    );

  });


  return (
    <div className="bg-light min-vh-100">
      <AdminNavbar />
      <main className="container-fluid px-4 py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">
              Users
            </h2>
            <p className="text-muted mb-0">
              Manage registered RouteGuard users
            </p>
          </div>


          <button
            className="btn btn-outline-primary"
            onClick={fetchUsers}
          >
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
                    type="text"
                    className="form-control"
                    placeholder="Search user..."
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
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
                    <th>Mobile</th>
                    <th>Vehicle</th>
                    <th>Vehicle Number</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-5"
                      >
                        <div className="spinner-border text-primary" />
                      </td>
                    </tr>

                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-5 text-muted"
                      >
                        No users found
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td>
                          {user.id}
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                          <div
                              className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center me-2"
                              style={{
                                width: "38px",
                                height: "38px",
                              }}
                            >
                              <FiUsers />
                            </div>
                            <strong>
                              {user.name}
                            </strong>
                          </div>
                        </td>
                        <td>
                          {user.mobile}
                        </td>
                        <td>
                          {user.vehicle_type || "-"}
                        </td>
                        <td>
                          {user.vehicle_number || "-"}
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

export default Users;