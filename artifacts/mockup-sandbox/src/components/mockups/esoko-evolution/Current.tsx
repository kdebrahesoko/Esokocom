import { StoryVideos } from "./_StoryVideos";
import "./_group.css";

/** Current introduction, extracted from the Next.js source. Only routing and next/image are adapted. */
export function Current() {
  return (
    <div className="esoko-evolution-preview">
      <section className="esoko-story-introduction" id="who-is-esoko" aria-labelledby="esoko-story-introduction-title">
        <div className="esoko-story-layout">
          <div className="esoko-story-copy">
            <h2 id="esoko-story-introduction-title">Who is Esoko?</h2>
            <p>
              Esoko was founded in 2008 to use the power of mobile phones to connect
              farmers to markets. Today, we are one of Africa’s leading agritech
              companies, helping organizations that work in rural communities with
              innovative technology.
            </p>
            <a className="esoko-story-about-link" href="/esoko-next/company/">
              Learn more about Esoko
            </a>
          </div>
          <StoryVideos />
        </div>
      </section>
    </div>
  );
}
