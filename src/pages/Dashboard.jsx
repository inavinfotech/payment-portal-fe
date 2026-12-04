import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { IndianRupee, CreditCard, Activity, ArrowRight, Key } from "lucide-react";
import { StatCard } from "../shared";

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const adminToken = localStorage.getItem("adminToken");
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/admin/dashboard-summary`,
          {
            headers: { Authorization: `Bearer ${adminToken}` },
          },
        );
        setSummary(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard summary", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 h-36 rounded-xl bg-gray-100 animate-pulse" />
          <div className="lg:col-span-7 h-36 rounded-xl bg-gray-100 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <StatCard key={i} title="" value="" loading />
          ))}
        </div>
      </div>
    );
  }

  // Minimalist monochrome + subtle semantic palette
  const COLORS = {
    paid: "#141517",
    created: "#71717A",
    unprocessed: "#A1A1AA",
    cancelled: "#D4D4D8",
    failed: "#DC2626",
  };

  const formattedStatusData =
    summary?.payment_status_counts?.map((item) => ({
      name: item.status,
      value: item.count,
    })) || [];

  return (
    <div className="space-y-8">
      {/* Top Quick-Action Pastel Strip (Reference Image Top Row) */}
      <section className="space-y-3">
        <p className="text-xs font-medium text-gray-500">Payments Hub</p>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Link
            to="/payments"
            className="lg:col-span-5 banner-pastel-lavender rounded-xl p-6 flex flex-col justify-between min-h-[144px] hover:border-gray-300 transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-white/80 border border-[#EAECEF] flex items-center justify-center text-gray-700">
              <CreditCard className="w-4 h-4" />
            </div>
            <div className="pt-4 flex items-end justify-between gap-3">
              <p className="text-sm font-medium text-gray-900 leading-snug">
                Inspect Live Transactions, Exports &amp; Razorpay Routing
              </p>
              <ArrowRight className="w-4 h-4 text-gray-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </div>
          </Link>

          <Link
            to="/apps"
            className="lg:col-span-7 banner-pastel-sand rounded-xl p-6 flex flex-col justify-between min-h-[144px] hover:border-gray-300 transition-colors group"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Manage Checkout Keys &amp; Razorpay Accounts
                </h2>
                <p className="text-xs text-gray-600 mt-1 max-w-md">
                  Connect storefront services via `x-api-key` and route orders across sandbox or live merchant accounts.
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/75 border border-[#E6D7B7] flex items-center justify-center text-gray-800 shrink-0">
                <Key className="w-4 h-4" />
              </div>
            </div>
            <div className="pt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-900">
              <span>Manage API Keys</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>
      </section>

      {/* Editorial Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="portal-h1">
            Payment Volume &amp; Settlement Analytics
          </h1>
          <p className="portal-subtitle">
            Real-time payment collections, status distribution, and app attribution.
          </p>
        </div>
        <Link
          to="/payments"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#141517] text-white text-xs font-medium rounded-lg hover:bg-zinc-800 transition-colors self-start sm:self-auto"
        >
          <span>View Ledger</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Metrics + Status Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 space-y-4">
          <StatCard
            title="Total Revenue"
            value={`₹${summary?.total_revenue?.toLocaleString("en-IN") || 0}`}
            icon={IndianRupee}
            subtitle="Captured payment volume"
          />
          <StatCard
            title="Total Payments"
            value={(summary?.total_payments ?? 0).toLocaleString()}
            icon={CreditCard}
            subtitle="All recorded transactions"
          />
        </div>

        <div className="lg:col-span-8 bg-white rounded-xl border border-[#EAECEF] p-5 flex flex-col min-h-[260px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Activity size={16} className="text-gray-500" />
              Payment Status Distribution
            </h3>
            <span className="text-xs text-gray-400">Live breakdown</span>
          </div>
          <div className="flex-1 flex items-center justify-center min-h-[200px]">
            {formattedStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={formattedStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={76}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {formattedStatusData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[entry.name] || "#52525B"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #EAECEF",
                      boxShadow: "none",
                      fontSize: "12px",
                    }}
                  />
                  <Legend verticalAlign="middle" align="right" layout="vertical" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm">
                No payment transactions recorded yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Revenue by App Table */}
      <div className="bg-white rounded-xl border border-[#EAECEF] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EAECEF] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            Revenue Contribution by Application
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#EAECEF]">
            <thead className="bg-[#FAFAFA]">
              <tr>
                <th className="px-5 py-3 text-left text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                  Application Identifier
                </th>
                <th className="px-5 py-3 text-right text-[11px] font-medium text-gray-500 uppercase tracking-wider">
                  Generated Revenue
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-[#EAECEF]">
              {summary?.revenue_by_app?.length > 0 ? (
                summary.revenue_by_app.map((item) => (
                  <tr key={item.app_id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3.5 whitespace-nowrap text-sm font-medium text-gray-800">
                      {item.app_id}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-sm font-semibold text-gray-900 text-right tabular-nums">
                      ₹{item.total?.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="2" className="px-5 py-8 text-center text-gray-400 text-sm">
                    No application revenue data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
