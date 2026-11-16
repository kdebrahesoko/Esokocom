import { StoryVideos } from "./_StoryVideos";
import "./_group.css";
import "./_evolution.css";

/** Proposed replacement of the source-extracted introduction, not the live homepage. */
export function Evolution() {
  return (
    <div className="esoko-evolution-preview">
      <section className="esoko-story-introduction evolution-story" id="who-is-esoko" aria-labelledby="esoko-story-introduction-title">
        <div className="evolution-inner">
          <header className="evolution-heading">
            <p className="evolution-since">Since <span>2008</span></p>
            <h2 id="esoko-story-introduction-title">Esoko's Evolution into Comprehensive Rural Management Solutions</h2>
          </header>
          <div className="esoko-story-layout evolution-body">
            <div className="esoko-story-copy">
              <p>
                Esoko, established in 2008 as a social enterprise, embarked on a transformative journey within agritech.
                Initially driven by the vision of leveraging information and communication technologies (ICT) to
                revolutionize agricultural markets in Africa, the company recognized the pivotal role of mobile phones
                as accessible communication tools in rural communities. The primary objective was to utilize ICT to
                reshape the dynamics of agricultural markets on the continent.
              </p>
              <p>
                From its inception, Esoko was founded on the fundamental belief that enhanced access to information is
                instrumental in fortifying markets. This conviction stems from the understanding that robust markets,
                in turn, have a positive impact on livelihoods. Over time, Esoko has evolved and diversified its
                offerings, expanding beyond its agritech roots. The introduction of the in-house solution known as the
                Insyt app marked a significant milestone in the company's evolution. This solution, designed for data
                collection, further strengthened Esoko's commitment to facilitating informed decision-making and
                fostering efficient market interactions.
              </p>
              <p>
                Today, Esoko continues to be at the forefront of leveraging technology to empower stakeholders in the
                agricultural value chain. The company's journey, rooted in agritech and propelled by the transformative
                potential of ICT, underscores its dedication to catalyzing positive change in African agricultural markets.
              </p>
              <a className="esoko-story-about-link" href="/esoko-next/company/">Learn more about Esoko</a>
            </div>
            <StoryVideos thumbnail="/__mockup/images/esoko-evolution/evolution-thumbnail.webp" />
          </div>
          <div className="evolution-photographs" aria-label="Esoko in person">
            <figure>
              <img src="/__mockup/images/esoko-evolution/ribbon-cutting.webp" width={1200} height={800}
                alt="People gathered around a ribbon, with a participant wearing an Esoko Marketplace shirt." />
              <figcaption>Connecting in person.</figcaption>
            </figure>
            <figure>
              <img src="/__mockup/images/esoko-evolution/esoko-group.webp" width={1200} height={900}
                alt="A group posing on the steps outside a building bearing the Esoko name." />
              <figcaption>The people behind the work.</figcaption>
            </figure>
          </div>
        </div>
      </section>
    </div>
  );
}
