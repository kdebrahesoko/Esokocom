import "server-only";
import { cache } from "react";
import { deliveryJob, deliveryJobs } from "./careers-delivery";

function options() {
  return {
    // User-approved QA source. Override server-side when a production source is approved.
    endpoint: process.env.ESOKO_CAREERS_API_URL ??
      "https://qa-content-api.esoko.com/api/v1/delivery/careers/master/entries",
    key: process.env.ESOKO_CAREERS_DELIVERY_KEY ?? "",
  };
}

// React cache deduplicates calls within a render only. Availability is never
// persisted: the delivery fetch uses no-store, including slug/metadata lookups.
export const getJobs = cache(async () => deliveryJobs(options()));
export const getJob = cache(async (slug: string) => deliveryJob(options(), slug));
