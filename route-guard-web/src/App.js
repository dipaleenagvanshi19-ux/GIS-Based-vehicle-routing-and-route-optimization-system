import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import "../node_modules/bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import Dashboard from "./components/Dashboard";
import RoutesDetails from "./components/RoutesDetails";
import Users from "./components/Users";
import RouteHistory from "./components/RouteHistory";
import Analytics from "./components/Analytics";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<h1>404 Not Found</h1>} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/routes" element={<RoutesDetails />} />
        <Route path="/users" element={<Users />} />
        <Route path="/history" element={<RouteHistory />} />
        <Route path="/analytics" element={<Analytics />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
