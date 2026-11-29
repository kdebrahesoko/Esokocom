import { initRequestLocale } from "@/i18n/server";
import type { ReactNode } from "react";
import "./careers.css";
export default async function CareersLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  await initRequestLocale(params);
  return <div className="careers-site">
    {children}
  </div>;
}
