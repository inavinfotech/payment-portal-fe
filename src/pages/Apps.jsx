import React from "react";
import api from "../services/api";
import { ApiKeysManager, invalidatePortalQueries, usePortalQuery } from "../shared";

const Apps = () => {
  const { data: apps = [], loading } = usePortalQuery(
    "payment-apps",
    async () => (await api.get("/admin/apps")).data,
    { staleTime: 30000 }
  );

  const { data: accounts = [] } = usePortalQuery(
    "payment-rp-accounts",
    async () => (await api.get("/admin/razorpay-accounts")).data,
    { staleTime: 60000 }
  );

  const handleCreateApp = async (form) => {
    const res = await api.post("/admin/apps", {
      name: form.name,
      is_live_mode: Boolean(form.is_live_mode),
      webhook_url: form.webhook_url || null,
      webhook_secret: form.webhook_secret || null,
      razorpay_account_id: form.razorpay_account_id || null,
    });
    if (form.allowed_domains && form.allowed_domains !== "*") {
      await api.put(`/admin/apps/${res.data.id}/domains`, {
        allowed_domains: form.allowed_domains,
      });
    }
    invalidatePortalQueries("payment-apps");
    return res.data;
  };

  const handleUpdateApp = async (app, form) => {
    await api.put(`/admin/apps/${app.id}`, {
      name: form.name,
      webhook_url: form.webhook_url || null,
      ...(form.webhook_secret ? { webhook_secret: form.webhook_secret } : {}),
      razorpay_account_id: form.razorpay_account_id || null,
    });
    if (form.allowed_domains !== app.allowed_domains) {
      await api.put(`/admin/apps/${app.id}/domains`, {
        allowed_domains: form.allowed_domains || "*",
      });
    }
    if (Boolean(form.is_live_mode) !== Boolean(app.is_live_mode)) {
      await api.put(`/admin/apps/${app.id}/mode`, {
        is_live_mode: Boolean(form.is_live_mode),
      });
    }
    invalidatePortalQueries("payment-apps");
  };

  const handleToggleStatus = async (app) => {
    await api.put(`/admin/apps/${app.id}/status`, { is_active: !app.is_active });
    invalidatePortalQueries("payment-apps");
  };

  const handleToggleMode = async (app) => {
    await api.put(`/admin/apps/${app.id}/mode`, { is_live_mode: !app.is_live_mode });
    invalidatePortalQueries("payment-apps");
  };

  const handleRotateSecret = async (app) => {
    const res = await api.post(`/admin/apps/${app.id}/regenerate-secret`);
    invalidatePortalQueries("payment-apps");
    return res.data;
  };

  const handleDeleteApp = async (app) => {
    await api.delete(`/admin/apps/${app.id}`);
    invalidatePortalQueries("payment-apps");
  };

  return (
    <ApiKeysManager
      title="Apps & API Keys"
      subtitle="Register payment consumers, assign Razorpay accounts, configure allowed domains, and manage webhooks."
      apps={apps}
      loading={loading}
      apiBaseUrl={import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api/v1"}
      sampleEndpoint="/payments/create-order"
      supportsMode={true}
      supportsDomains={true}
      supportsWebhook={true}
      supportsRotate={true}
      supportsEdit={true}
      extraFields={[
        {
          key: "razorpay_account_id",
          label: "Razorpay Account",
          type: "select",
          options: accounts.map((a) => ({ value: a.id, label: a.name })),
        },
      ]}
      onCreateApp={handleCreateApp}
      onUpdateApp={handleUpdateApp}
      onToggleStatus={handleToggleStatus}
      onToggleMode={handleToggleMode}
      onRotateSecret={handleRotateSecret}
      onDeleteApp={handleDeleteApp}
    />
  );
};

export default Apps;
