import React, { Suspense, lazy } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { PortalProviders, LoadingScreen } from "./shared";

const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Apps = lazy(() => import("./pages/Apps"));
const Payments = lazy(() => import("./pages/Payments"));
const RazorpayAccounts = lazy(() => import("./pages/RazorpayAccounts"));
const Settings = lazy(() => import("./pages/Settings"));

function App() {
  const basename =
    import.meta.env.VITE_ROUTER_BASENAME ?? import.meta.env.VITE_BASENAME ?? "/payment";

  return (
    <PortalProviders>
      <Router basename={basename}>
        <Suspense fallback={<LoadingScreen fullScreen label="Loading Payment Portal" />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/apps" element={<Apps />} />
                      <Route path="/payments" element={<Payments />} />
                      <Route path="/razorpay-accounts" element={<RazorpayAccounts />} />
                      <Route path="/settings" element={<Settings />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      </Router>
    </PortalProviders>
  );
}

export default App;
