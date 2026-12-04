import React from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard } from "lucide-react";
import api from "../services/api";
import { LoginView, setStoredAuth } from "../shared";

const Login = () => {
  const navigate = useNavigate();

  const handleSubmit = async ({ email, password }) => {
    const res = await api.post("/auth/login", { email, password });
    const data = res.data;
    if (data.access_token) {
      setStoredAuth(data.access_token, data.user || { email: data.email || email, role: "admin" });
      navigate("/dashboard");
    }
  };

  return (
    <LoginView
      portalName="Central Payment Portal"
      subtitle="Multi-Account Razorpay Gateway & Transaction Ledger"
      icon={CreditCard}
      onSubmit={handleSubmit}
    />
  );
};

export default Login;
