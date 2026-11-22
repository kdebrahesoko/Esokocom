import './_group.css';
import { SolutionPage } from './_Source';
import { getSolutionBySlug } from './_data';

// Reuse the exact generic SolutionPage extraction already in this group.
// Both extracted files were compared with the current app source before reuse.
export function DcaasCurrent() {
  return <div className="marketplace-preview esoko-home">
    <SolutionPage solution={getSolutionBySlug('deployments')!} />
  </div>;
}
