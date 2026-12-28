import { createAuthClient } from "better-auth/react";
import { APP_CONFIG } from "@/lib/constants";

const betterAuthBaseUrl = APP_CONFIG.apiUrl.replace(/\/api\/v1\/?$/, "");

export const betterAuthClient = createAuthClient({
  baseURL: betterAuthBaseUrl,
  fetchOptions: {
    credentials: "include",
  },
});
