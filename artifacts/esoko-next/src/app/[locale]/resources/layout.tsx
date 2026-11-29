import { initRequestLocale } from "@/i18n/server";
import type { ReactNode } from "react";
import "./resources.css";

export default async function ResourcesLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  await initRequestLocale(params);
  return <div className="resources-site">
    {children}
  </div>;
}
