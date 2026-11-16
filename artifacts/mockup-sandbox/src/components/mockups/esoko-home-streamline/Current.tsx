import "./_group.css";
import { CurrentFooter } from "./_CurrentFooter";
import { CurrentTrustSection } from "./_CurrentTrustSection";

/** Exact source extracts of two nonadjacent current sections, not a full page. */
export function Current() {
  return (
    <div className="esoko-streamline stream-current">
      <p className="stream-baseline-label">
        Extracted current baseline · TrustSection and Footer only · nonadjacent sections, not the full page
      </p>
      <div className="esoko-current-trust">
        <CurrentTrustSection />
      </div>
      <CurrentFooter />
    </div>
  );
}
