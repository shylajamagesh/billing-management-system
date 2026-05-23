import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import ManageEmployees from "./pages/ManageEmployees";
import AddProduct from "./pages/AddProduct";
import ViewProducts from "./pages/ViewProducts";
import StockHistory from "./pages/StockHistory";
import CreateBill from "./pages/CreateBill";
import ViewBills from "./pages/ViewBills";
import RevenueOverview from "./pages/RevenueOverview";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <div style={{ padding: "20px" }}>
        

        <Routes>
          <Route path="/" element={<Login />} />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/employee-dashboard"
            element={
              <ProtectedRoute allowedRole="employee">
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manage-employees"
            element={<ManageEmployees />}
          />
          <Route
            path="/add-product"
            element={<AddProduct />}
          />

          <Route
            path="/view-products"
            element={<ViewProducts />}
          />
          <Route
            path="/stock-history"
            element={<StockHistory />}
          />
          <Route
            path="/stock-history"
            element={<StockHistory />}
          />

          <Route
            path="/create-bill"
            element={<CreateBill />}
          />
  
          <Route
            path="/view-bills"
            element={
              <ProtectedRoute>
                <ViewBills />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/revenue-overview"
            element={<RevenueOverview />}
          />

        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;