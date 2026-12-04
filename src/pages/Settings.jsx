import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Key, Save, Shield } from "lucide-react";
import api from "../services/api";
import { invalidatePortalQueries, useConfirm, usePortalQuery, useToast } from "../shared";

const Settings = () => {
  const confirm = useConfirm();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const { data: settingsData, loading } = usePortalQuery(
    "payment-settings",
    async () => (await api.get("/admin/settings")).data,
    { staleTime: 30000 }
  );

  const [globalEnabled, setGlobalEnabled] = useState(true);
  const [defaultCurrency, setDefaultCurrency] = useState("INR");

  useEffect(() => {
    if (settingsData) {
      setGlobalEnabled(settingsData.global_payment_enabled !== "false");
      if (settingsData.default_currency) setDefaultCurrency(settingsData.default_currency);
    }
  }, [settingsData]);

  const handleGlobalToggle = async () => {
    const nextVal = !globalEnabled;
    const ok = await confirm({
      title: nextVal ? "Enable Global Payments?" : "Disable Global Payments?",
      message: nextVal
        ? "Resume accepting payment order requests across all connected applications."
        : "Disabling global payments immediately rejects new payment creation across ALL apps.",
      confirmLabel: nextVal ? "Enable Payments" : "Pause Payments",
      variant: nextVal ? "primary" : "danger",
    });
    if (!ok) return;
    await api.post("/admin/settings", {
      global_payment_enabled: nextVal ? "true" : "false",
    });
    setGlobalEnabled(nextVal);
    invalidatePortalQueries("payment-settings");
    toast.success(`Global payments ${nextVal ? "enabled" : "paused"}`);
  };

  const handleSaveDefaults = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/admin/settings", { default_currency: defaultCurrency });
      invalidatePortalQueries("payment-settings");
      toast.success("Payment defaults saved");
    } catch {
      toast.error("Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="portal-h1">Portal Settings</h2>
        <p className="portal-subtitle">
          Global payment gateway kill-switch and default settlement currency.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="portal-card bg-white rounded-xl border border-[#EAECEF] p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#F4F5F6] text-[#141517]">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="portal-h2">Global Payment Gateway</h3>
              <p className="text-xs text-gray-500">Master switch for all checkout creations</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#EAECEF]">
            <span className="text-sm font-medium text-gray-700">
              Status:{" "}
              <strong className={globalEnabled ? "text-emerald-600" : "text-rose-600"}>
                {loading ? "..." : globalEnabled ? "Active" : "Paused"}
              </strong>
            </span>
            <button
              type="button"
              disabled={loading}
              onClick={handleGlobalToggle}
              className={`px-4 py-2 rounded-xl text-sm font-medium text-white transition-colors ${
                globalEnabled ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {globalEnabled ? "Pause Gateway" : "Enable Gateway"}
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSaveDefaults}
          className="portal-card bg-white rounded-xl border border-[#EAECEF] p-6 shadow-xs space-y-4"
        >
          <h3 className="text-base font-semibold text-gray-900">Default Settlement Currency</h3>
          <select
            value={defaultCurrency}
            onChange={(e) => setDefaultCurrency(e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-[#EAECEF] rounded-xl"
          >
            <option value="INR">Indian Rupee (INR)</option>
            <option value="USD">US Dollar (USD)</option>
            <option value="EUR">Euro (EUR)</option>
          </select>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save Defaults"}
            </button>
          </div>
        </form>
      </div>

      <div className="portal-card bg-white rounded-xl border border-[#EAECEF] p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Key className="w-5 h-5 text-primary-600" />
          <div>
            <div className="text-sm font-semibold text-gray-900">
              Need to toggle Sandbox/Live mode, Razorpay Accounts, or Allowed Domains?
            </div>
            <div className="text-xs text-gray-500">
              Per-application credentials and policies live in Apps & API Keys.
            </div>
          </div>
        </div>
        <Link
          to="/apps"
          className="px-4 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 shrink-0"
        >
          Open Apps & API Keys
        </Link>
      </div>
    </div>
  );
};

export default Settings;
