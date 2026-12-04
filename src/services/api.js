import { createPortalApiClient } from "../shared";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api/v1";
const basename = import.meta.env.VITE_ROUTER_BASENAME ?? import.meta.env.VITE_BASENAME ?? "/payment";

const api = createPortalApiClient(baseURL, `${basename}/login`);

export default api;

