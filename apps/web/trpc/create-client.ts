import { httpLink, httpBatchStreamLink } from "@repo/trpc/client";
import { env } from "~/env.js";

interface CreateTRPCHttpBatchClientClientOpts {
  enableStreaming?: boolean;
}

const trpcUrl = () => {
  if (!env.NEXT_PUBLIC_API_URL) {
    return "http://localhost:8000/trpc";
  }

  const normalized = env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
  return normalized.endsWith("/trpc") ? normalized : `${normalized}/trpc`;
};

export const createTRPCHttpBatchClientClient = (opts?: CreateTRPCHttpBatchClientClientOpts) => {
  const c = opts?.enableStreaming ? httpBatchStreamLink : httpLink;
  return c({
    url: trpcUrl(),
    fetch(url, options) {
      return fetch(url, {
        ...options,
        credentials: "include",
      });
    },
  });
};
