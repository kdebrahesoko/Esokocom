import "./_group.css";
import { StreamNavbar, StreamFooter } from "./_Chrome";
import { StreamHome } from "./_Home";

/** Full retained homepage composition assembled from source sections and content. */
export function Proposed() {
  return (
    <div className="esoko-streamline stream-proposed">
      <StreamNavbar />
      <main id="main-content">
        <StreamHome />
      </main>
      <StreamFooter />
    </div>
  );
}
