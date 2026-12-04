import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  CreditCard,
  Key,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import { clearStoredAuth, getStoredUser, PortalShell } from "../shared";

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    clearStoredAuth();
    navigate("/login");
  };

  const navGroups = [
    {
      label: "Overview",
      items: [{ label: "Dashboard", to: "/dashboard", icon: LayoutDashboard }],
    },
    {
      label: "Operations",
      items: [
        { label: "Payments", to: "/payments", icon: CreditCard },
        { label: "Razorpay Accounts", to: "/razorpay-accounts", icon: Building2 },
      ],
    },
    {
      label: "Platform",
      items: [
        { label: "Apps & API Keys", to: "/apps", icon: Key },
        { label: "Settings", to: "/settings", icon: Settings },
      ],
    },
  ];

  return (
    <PortalShell
      portalName="CENTRAL PAYMENT"
      portalSubtitle="GATEWAY PORTAL"
      systemTitle="Payment Management System"
      portalIcon={CreditCard}
      navGroups={navGroups}
      user={user}
      onLogout={handleLogout}
      versionLabel="Portal Payment v2.0"
    >
      {children}
    </PortalShell>
  );
};

export default Layout;
