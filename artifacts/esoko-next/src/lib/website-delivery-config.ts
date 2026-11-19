import "server-only";

/** Only server components/adapters may access this credential. */
export function websiteDeliveryOptions() {
  return {
    endpoint: process.env.ESOKO_WEBSITE_DELIVERY_API_URL ??
      "https://qa-content-api.esoko.com/api/v1/delivery/esoko-website/master/entries",
    key: process.env.ESOKO_WEBSITE_DELIVERY_KEY ?? "",
  };
}
