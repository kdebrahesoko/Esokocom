import "server-only";
import { cache } from "react";
import { deliveryJob, deliveryJobs } from "./careers-delivery";
import { websiteDeliveryOptions } from "./website-delivery-config";

function options() {
  return {
    ...websiteDeliveryOptions(),
    contentType: "careers" as const,
  };
}

// React cache deduplicates calls within a render only. Availability is never
// persisted: the delivery fetch uses no-store, including slug/metadata lookups.
export const getJobs = cache(async () => deliveryJobs(options()));
export const getJob = cache(async (slug: string) => deliveryJob(options(), slug));
