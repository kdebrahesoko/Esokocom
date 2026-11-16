import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  FormInput,
  Map,
  Mail,
  MessageSquareQuote,
  Pause,
  Phone,
  PhoneCall,
  MapPin,
  Play,
  Store,
  X,
} from "lucide-react";
import { TrustSection } from "./_Chrome";
import { SocialBrandIcon } from "./_SocialBrandIcon";

const ASSETS = "/__mockup/images/esoko-home-streamline";

const heroSlides = [
  {
    image: "hero-field.webp",
    alt: "Three people looking at a handheld device in a maize field.",
    eyebrow: "Sustainability, quality and efficiency",
    title: "Connecting last-mile communities with services through digital innovation",
    copy: "We help organizations improve the quality and efficiency of surveys and last-mile service delivery, and manage development projects seamlessly on one tech-enabled platform.",
    cta: "Request a demo",
    href: "/esoko-next/demo/",
    secondary: "Explore our solutions",
    secondaryHref: "/esoko-next/products-services/",
  },
  {
    image: "marketplace-desktop.webp",
    alt: "Esoko team members standing together at the Esoko Farmer Terminal.",
    eyebrow: "Esoko Marketplace",
    title: "Empowering agricultural trade with innovative solutions",
    copy: "Trade directly with farmers and wholesalers, without intermediaries.",
    cta: "See how it works",
    href: "/esoko-next/solutions/marketplace/",
  },
  {
    image: "service-pillars-desktop.webp",
    alt: "Esoko call centre staff supporting customers with headsets.",
    eyebrow: "Our core service pillars",
    title: "One platform, six integrated services",
    highlights: [
      <>
        <strong>Farmer registration:</strong> digital identity, profiling and traceability for over 800,000 smallholders in Ghana
      </>,
      <>
        <strong>Agronomy and extension:</strong> expert advice, weather intelligence and market price alerts, delivered by SMS, voice and call centre
      </>,
    ],
    cta: "Explore all six pillars",
    href: "/esoko-next/products-services/",
  },
];

const videos = [
  { id: "5TRjt4fyrU0", title: "Transforming Agriculture with Technology – The Esoko Story" },
  { id: "NIzzcknUmRY", title: "Stories from the Field: Northern Ghana" },
  { id: "QJwhX5rIFmg", title: "Real Stories, Real Impact" },
];

function Hero() {
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [failed, setFailed] = useState<number[]>([]);
  const [status, setStatus] = useState("");
  const slide = heroSlides[active];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (stopped || interacting || reduced) return;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % heroSlides.length), 7000);
    return () => window.clearTimeout(timer);
  }, [active, stopped, interacting, reduced]);

  function moveTo(next: number) {
    const index = (next + heroSlides.length) % heroSlides.length;
    if (!failed.includes(index)) {
      setActive(index);
      setStopped(true);
      setStatus("");
    } else {
      setStatus("A hero photo could not load. Please choose another slide.");
    }
  }

  return (
    <section
      className="stream-hero"
      id="top"
      aria-label="Esoko services"
      aria-roledescription="carousel"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteracting(false);
      }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft") moveTo(active - 1);
        if (event.key === "ArrowRight") moveTo(active + 1);
      }}
    >
      {!failed.includes(active) ? (
        <img
          className="stream-hero-image"
          src={`${ASSETS}/${slide.image}`}
          alt=""
          aria-hidden="true"
          onError={() => {
            setFailed(previous => previous.includes(active) ? previous : [...previous, active]);
            setStatus("A hero photo could not load. Please choose another slide.");
          }}
        />
      ) : null}
      <div className="stream-hero-shade" aria-hidden="true" />
      <div className="stream-hero-controls" role="group" aria-label="Slide controls">
        <button type="button" className="stream-hero-control" aria-label="Previous slide" onClick={() => moveTo(active - 1)}>
          <ChevronLeft aria-hidden="true" size={19} />
        </button>
        <div className="stream-hero-dots" role="group" aria-label="Choose a slide">
          {heroSlides.map((item, index) => (
            <button
              type="button"
              key={item.eyebrow}
              className={`stream-hero-dot${index === active ? " is-active" : ""}`}
              aria-label={`Slide ${index + 1} of 3: ${item.eyebrow}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => moveTo(index)}
            />
          ))}
        </div>
        <button type="button" className="stream-hero-control" aria-label="Next slide" onClick={() => moveTo(active + 1)}>
          <ChevronRight aria-hidden="true" size={19} />
        </button>
        <button
          type="button"
          className="stream-hero-control"
          aria-label={reduced ? "Automatic slides off for reduced motion" : stopped ? "Resume automatic slides" : "Pause automatic slides"}
          aria-pressed={stopped || reduced}
          onClick={() => setStopped(value => !value)}
        >
          {stopped ? <Play aria-hidden="true" size={15} /> : <Pause aria-hidden="true" size={15} />}
        </button>
      </div>
      <div className="stream-hero-content">
        <div className="stream-hero-copy" key={active}>
          <p className="stream-eyebrow">{slide.eyebrow}</p>
          {active === 0 ? <h1>{slide.title}</h1> : <h2>{slide.title}</h2>}
          {slide.copy && <p>{slide.copy}</p>}
          {slide.highlights && (
            <ul className="stream-hero-highlights">
              {slide.highlights.map((highlight, index) => (
                <li key={index}><span className="stream-hero-marker" aria-hidden="true" /><p>{highlight}</p></li>
              ))}
            </ul>
          )}
          <div className="stream-hero-actions">
            <a className="stream-button stream-button--orange" href={slide.href}>{slide.cta}</a>
            {slide.secondary && <a className="stream-link" href={slide.secondaryHref}>{slide.secondary}</a>}
          </div>
        </div>
      </div>
      <span className="stream-status" role="status">{status}</span>
    </section>
  );
}

function VideoArea() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const active = videos.find(video => video.id === activeId);

  useEffect(() => {
    if (activeId) closeRef.current?.focus();
  }, [activeId]);

  function close() {
    setActiveId(null);
    setLoaded(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }

  return (
    <div>
      <figure className="stream-video-feature">
        <div className="stream-story-screen">
          {active ? (
            <>
              {!loaded && <span className="stream-video-loading" role="status">Loading video player…</span>}
              <iframe
                className="stream-video-player"
                src={`https://www.youtube-nocookie.com/embed/${active.id}?autoplay=1&rel=0&playsinline=1`}
                title={active.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => setLoaded(true)}
              />
              <button ref={closeRef} className="stream-video-close" type="button" aria-label={`Stop video: ${active.title}`} onClick={close}>
                <X aria-hidden="true" size={19} />
              </button>
            </>
          ) : (
            <>
              <button
                ref={triggerRef}
                className="stream-story-play"
                type="button"
                aria-label={`Play video: ${videos[0].title}`}
                onClick={() => { setLoaded(false); setActiveId(videos[0].id); }}
              >
                {!thumbnailFailed ? (
                  <img src={`${ASSETS}/hero-field.webp`} alt="" onError={() => setThumbnailFailed(true)} />
                ) : (
                  <span className="stream-video-loading">Preview unavailable. Play the video or watch on YouTube.</span>
                )}
                <span className="stream-play-mark"><Play aria-hidden="true" fill="currentColor" size={22} /></span>
              </button>
            </>
          )}
        </div>
        <figcaption>
          <p className="stream-video-title">{active?.title ?? videos[0].title}</p>
          {!activeId && <p className="stream-video-note">Preview only · thumbnail source awaits confirmation</p>}
          {thumbnailFailed && !activeId && <p className="stream-video-note">Preview unavailable. Play the video or watch on YouTube.</p>}
          {(activeId || thumbnailFailed) && (
            <a className="stream-video-note" href={`https://www.youtube.com/watch?v=${activeId ?? videos[0].id}`} target="_blank" rel="noopener noreferrer">
              Watch on YouTube if the player does not load
            </a>
          )}
        </figcaption>
      </figure>
      <div className="stream-video-list" aria-label="More Esoko videos">
        {videos.slice(1).map(video => (
          <div className="stream-video-card" key={video.id}>
            <span className="stream-video-card-icon"><Play aria-hidden="true" size={15} /></span>
            <button
              ref={triggerRef}
              type="button"
              onClick={() => { setLoaded(false); setActiveId(video.id); }}
            >
              {video.title}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function WhoIsEsoko() {
  return (
    <section className="stream-who" id="who-is-esoko" aria-labelledby="stream-who-title">
      <div className="stream-container stream-who-layout">
        <div className="stream-who-copy">
          <h2 className="stream-heading" id="stream-who-title">Who is Esoko?</h2>
          <p>
            Esoko was founded in 2008 to use the power of mobile phones to connect
            farmers to markets. Today, we are one of Africa’s leading agritech
            companies, helping organizations that work in rural communities with
            innovative technology.
          </p>
          <a className="stream-link" href="/esoko-next/company/">Learn more about Esoko</a>
        </div>
        <VideoArea />
      </div>
    </section>
  );
}

function QuietSignalSections() {
  return (
    <>
      <section className="stream-about" id="about" aria-labelledby="stream-about-title">
        <div className="stream-container stream-about-layout">
          <div className="stream-about-copy">
            <p className="stream-eyebrow">Local knowledge matters</p>
            <h2 className="stream-heading" id="stream-about-title">The decision is local. Information should meet it there.</h2>
            <p>
              Esoko connects farmers, agribusinesses, NGOs and governments with
              practical agricultural information and services—from field data
              and advisory to communication and market access.
            </p>
            <a className="stream-link" href="/esoko-next/company/">Learn about Esoko</a>
          </div>
          <figure className="stream-quote" id="farmer-voice">
            <blockquote>“Now I compare prices from four buyers and choose the best deal.”</blockquote>
            <figcaption>
              <span className="stream-quote-name">Mariama Diallo</span>
              <span>Smallholder Maize Farmer</span>
              <span>Northern Region, Ghana</span>
              <a href="/esoko-next/solutions/marketplace/">From Esoko’s Marketplace story</a>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="stream-services" id="services" aria-labelledby="stream-services-title">
        <div className="stream-container stream-services-layout">
          <div>
            <p className="stream-eyebrow">Practical services</p>
            <h2 className="stream-heading" id="stream-services-title">Support for the work around a farm decision.</h2>
            <a className="stream-link" href="/esoko-next/products-services/">See products &amp; services</a>
          </div>
          <ul className="stream-service-list">
            <li>
              <h3>Understand what is happening in the field</h3>
              <p>Data collection and field operations for agricultural programmes.</p>
            </li>
            <li>
              <h3>Share guidance in useful ways</h3>
              <p>Advisory and mobile communication, including SMS.</p>
            </li>
            <li>
              <h3>Bring market information within reach</h3>
              <p>Marketplace services and information for farmers and organisations.</p>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}

const platforms = [
  { id: "maps", label: "Maps", icon: Map, image: "maps.webp", alt: "Esoko Insyt geofences screen with a mapped collection boundary in Accra, Ghana." },
  { id: "analytics", label: "Analytics", icon: BarChart3, image: "analytics.webp", alt: "Esoko Insyt reports showing response summary, agent location and agent performance." },
  { id: "survey", label: "Survey Builder", icon: FormInput, image: "survey-builder.webp", alt: "Esoko Insyt market price survey builder. The access code has been concealed." },
  { id: "messaging", label: "Messaging", icon: MessageSquareQuote, image: "messaging.webp", alt: "Esoko Messaging screen with SMS composition, recipient and sender controls." },
  { id: "marketplace", label: "Marketplace", icon: Store, image: "marketplace.webp", alt: "Esoko Marketplace catalog of agricultural products and commodities." },
];

function PlatformShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const active = platforms[activeIndex];

  useEffect(() => {
    setFailed(false);
    setImageLoaded(false);
  }, [activeIndex, attempt]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogOpen && !dialog.open) dialog.showModal();
    if (!dialogOpen && dialog.open) dialog.close();
  }, [dialogOpen]);

  function keyTab(event: KeyboardEvent<HTMLButtonElement>) {
    let next = activeIndex;
    if (event.key === "ArrowRight") next = (activeIndex + 1) % platforms.length;
    else if (event.key === "ArrowLeft") next = (activeIndex - 1 + platforms.length) % platforms.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = platforms.length - 1;
    else return;
    event.preventDefault();
    setActiveIndex(next);
    tabsRef.current?.querySelector<HTMLButtonElement>(`#stream-tab-${platforms[next].id}`)?.focus();
  }

  return (
    <section className="stream-platform" id="demo" aria-labelledby="stream-platform-title">
      <div className="stream-container">
        <div className="stream-platform-heading">
          <div>
            <p className="stream-eyebrow">Products in use</p>
            <h2 className="stream-heading" id="stream-platform-title">See the Platform in Action</h2>
          </div>
          <p>Real product screens, from field data collection to market access.</p>
        </div>
        <div className="stream-tabs" role="tablist" aria-label="Esoko product screenshots" ref={tabsRef}>
          {platforms.map((platform, index) => {
            const TabIcon = platform.icon;
            return (
              <button
                type="button"
                role="tab"
                key={platform.id}
                id={`stream-tab-${platform.id}`}
                aria-controls="stream-platform-panel"
                aria-selected={index === activeIndex}
                tabIndex={index === activeIndex ? 0 : -1}
                className="stream-tab"
                onClick={() => setActiveIndex(index)}
                onKeyDown={keyTab}
              >
                <TabIcon aria-hidden="true" size={17} strokeWidth={1.8} />{platform.label}
              </button>
            );
          })}
        </div>
        <div className="stream-platform-frame" id="stream-platform-panel" role="tabpanel" aria-labelledby={`stream-tab-${active.id}`} tabIndex={0}>
          <div className="stream-platform-bar">
            <span>{active.label}</span>
            <button type="button" className="stream-expand" disabled={failed} onClick={() => setDialogOpen(true)} aria-label={`Enlarge ${active.label} screenshot`}>
              <Expand aria-hidden="true" size={15} />View larger
            </button>
          </div>
          <div className="stream-platform-image-wrap" aria-busy={!failed && !imageLoaded}>
            {failed ? (
              <div role="alert">
                This screenshot could not be loaded.
                <button className="stream-expand" type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button>
              </div>
            ) : (
              <>
                <img
                  src={`${ASSETS}/${active.image}?attempt=${attempt}`}
                  alt={active.alt}
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setFailed(true)}
                />
                {!imageLoaded && <span role="status">Loading {active.label} screenshot…</span>}
              </>
            )}
          </div>
          <p className="stream-platform-note">Product screenshot · Full screen shown</p>
        </div>
      </div>
      <dialog
        ref={dialogRef}
        className="stream-dialog"
        aria-labelledby="stream-viewer-title"
        onClose={() => setDialogOpen(false)}
        onClick={event => { if (event.target === dialogRef.current) setDialogOpen(false); }}
      >
        <div className="stream-dialog-panel">
          <div className="stream-dialog-bar">
            <h3 id="stream-viewer-title">{active.label} screenshot</h3>
            <button type="button" className="stream-dialog-close" onClick={() => setDialogOpen(false)} aria-label="Close enlarged screenshot">
              <X aria-hidden="true" size={18} />
            </button>
          </div>
          {!failed && <img src={`${ASSETS}/${active.image}`} alt={active.alt} />}
          {failed && <p role="alert">This screenshot could not be loaded. Close this view and try again.</p>}
        </div>
      </dialog>
    </section>
  );
}

const impactStats = [
  { value: "5M+", label: "Farmers Reached" },
  { value: "40+", label: "Countries Served" },
  { value: "10,000+", label: "Projects Completed" },
  { value: "500M+", label: "Messages Delivered" },
  { value: "2M+", label: "Surveys Conducted" },
  { value: "1M+", label: "Women Empowered" },
  { value: "100K+", label: "Trees Planted" },
  { value: "500+", label: "Carbon Projects Enabled" },
];

function Impact() {
  return (
    <section className="stream-impact" aria-labelledby="stream-impact-title">
      <div className="stream-container stream-impact-layout">
        <div>
          <img className="stream-impact-photo" src={`${ASSETS}/hands-holding-maize-kernels.webp`} alt="Hands gently holding harvested maize kernels." />
          <p className="stream-impact-caption"><Check aria-hidden="true" size={16} />A closer look at the work behind the numbers</p>
        </div>
        <div className="stream-impact-content">
          <p className="stream-eyebrow">Impact</p>
          <h2 className="stream-heading" id="stream-impact-title">Impact at the Heart of Everything We Do</h2>
          <div className="stream-impact-grid">
            {impactStats.map(stat => (
              <div className="stream-impact-stat" key={stat.label}>
                <strong>{stat.value}</strong><span>{stat.label}</span>
              </div>
            ))}
          </div>
          <p className="stream-impact-footnote">Agriculture information, in service of people and the land <ChevronRight aria-hidden="true" size={15} /></p>
        </div>
      </div>
    </section>
  );
}

const customerStories = [
  {
    title: "Ghana MoFA Farmer Registry",
    org: "Ministry of Food and Agriculture, Ghana",
    category: "Government",
    description: "Registered 1.2 million farmers across all 16 regions using Insyt's digital profiling system, replacing paper-based systems and enabling targeted subsidy delivery.",
    stat: "1.2M farmers registered",
  },
  {
    title: "USAID Feed the Future",
    org: "USAID West Africa",
    category: "Development",
    description: "Deployed Esoko's messaging platform to deliver climate-smart farming advice to 800,000 smallholder farmers across Ghana, Nigeria, and Senegal.",
    stat: "800K farmers reached",
  },
  {
    title: "Cocoa Climate Initiative",
    org: "World Cocoa Foundation",
    category: "Sustainability",
    description: "Used satellite monitoring and AI analytics to track deforestation risks in cocoa growing regions, enabling real-time alerts to field teams.",
    stat: "500K hectares monitored",
  },
  {
    title: "Digital Market Connect",
    org: "AGRA",
    category: "Market Access",
    description: "Connected 150,000 smallholder farmers to verified buyers through Esoko Marketplace, increasing average farm income by 34%.",
    stat: "+34% farmer income",
  },
];

function CustomerStories() {
  const viewport = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);

  function cardStep() {
    const card = viewport.current?.querySelector<HTMLElement>(".stream-case");
    return (card?.getBoundingClientRect().width ?? viewport.current?.clientWidth ?? 0) + 16;
  }
  function move(direction: number) {
    if (!viewport.current) return;
    const next = Math.max(0, Math.min(customerStories.length - 1, selected + direction));
    setSelected(next);
    viewport.current.scrollTo({ left: next * cardStep(), behavior: "smooth" });
  }

  return (
    <section className="stream-stories" id="stories" aria-labelledby="stream-stories-title">
      <div className="stream-container">
        <div className="stream-stories-head">
          <h2 className="stream-heading" id="stream-stories-title">Stories of Transformation</h2>
          <div className="stream-story-controls">
            <button type="button" aria-label="Previous story" onClick={() => move(-1)}><ChevronLeft aria-hidden="true" size={21} /></button>
            <button type="button" aria-label="Next story" onClick={() => move(1)}><ChevronRight aria-hidden="true" size={21} /></button>
          </div>
        </div>
        <div
          className="stream-story-viewport"
          ref={viewport}
          onScroll={event => {
            const current = event.currentTarget;
            const index = Math.round(current.scrollLeft / cardStep());
            setSelected(Math.min(index, customerStories.length - 1));
          }}
        >
          <div className="stream-story-track">
            {customerStories.map(story => (
              <article className="stream-case" key={story.title}>
                <p className="stream-case-tag">{story.category}</p>
                <h3>{story.title}</h3>
                <p className="stream-case-org">{story.org}</p>
                <p className="stream-case-description">“{story.description}”</p>
                <div className="stream-case-foot">
                  <strong>{story.stat}</strong>
                  <a href="/esoko-next/resources/customer-stories/">Read Full Story</a>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="stream-story-dots" aria-label="Choose a story">
          {customerStories.map((story, index) => (
            <button
              key={story.title}
              type="button"
              aria-label={`Go to story ${index + 1}`}
              aria-current={index === selected ? "true" : undefined}
              onClick={() => {
                setSelected(index);
                viewport.current?.scrollTo({ left: index * cardStep(), behavior: "smooth" });
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Careers() {
  return (
    <section className="stream-careers" aria-labelledby="stream-careers-title">
      <div className="stream-container stream-careers-inner">
        <h2 className="stream-heading" id="stream-careers-title">Join Us in Transforming African Agriculture</h2>
        <p className="stream-careers-copy">
          We're building the future of digital agriculture. Join a team of passionate technologists, agronomists, and changemakers across Africa.
        </p>
        <div className="stream-career-points">
          <span>50+ Team Members</span><span aria-hidden="true">|</span><span>8 Countries</span><span aria-hidden="true">|</span><span>Open Positions: 12</span>
        </div>
        <a className="stream-button" href="/esoko-next/careers/">View Open Positions</a>
      </div>
    </section>
  );
}

const contactDetails = [
  { label: "Address", value: <>11 Potato Avenue, East Legon<br />Accra, Ghana</>, icon: MapPin },
  { label: "Phone", value: <a href="tel:+233302211611">+233 30 221 1611</a>, icon: Phone },
  { label: "Call Centre", value: "1900", icon: PhoneCall },
  { label: "Email", value: <a href="mailto:info@esoko.com">info@esoko.com</a>, icon: Mail },
];

function Contact() {
  const [notice, setNotice] = useState("");
  const [message, setMessage] = useState("");

  function preventSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("This preview does not send messages.");
  }

  return (
    <section className="stream-contact" id="contact" aria-labelledby="stream-contact-title">
      <div className="stream-container stream-contact-layout">
        <div className="stream-contact-copy">
          <h2 className="stream-heading" id="stream-contact-title">Get In Touch</h2>
          <p>Whether you want a product demo, have a partnership idea, or simply want to learn more — we'd love to hear from you.</p>
          <ul className="stream-contact-details">
            {contactDetails.map(detail => (
              <li key={detail.label}>
                <span className="stream-contact-icon" aria-hidden="true"><detail.icon size={18} /></span>
                <span><strong>{detail.label}</strong><span>{detail.value}</span></span>
              </li>
            ))}
          </ul>
          <div className="stream-contact-actions">
            <a className="stream-button stream-button--orange" href="/esoko-next/demo/" data-testid="link-contact-book-meeting">Book a Meeting</a>
            <a className="stream-button" href="/esoko-next/demo/">Request Demo</a>
          </div>
        </div>
        <div className="stream-form-card">
          <h3>Send us a message</h3>
          <p className="stream-form-preview-note">Preview only. This form is not connected and no message will be sent.</p>
          <form onSubmit={preventSend}>
            <div className="stream-form-grid">
              <label className="stream-field"><span>Name</span><input name="name" placeholder="Your name" autoComplete="name" maxLength={100} /></label>
              <label className="stream-field"><span>Email</span><input name="email" type="email" placeholder="you@example.com" autoComplete="email" /></label>
            </div>
            <label className="stream-field"><span>Subject</span><input name="subject" placeholder="How can we help?" maxLength={200} /></label>
            <label className="stream-field">
              <span>Message</span>
              <textarea
                name="message"
                rows={4}
                maxLength={2000}
                placeholder="Tell us about your project, team size, or any questions you have…"
                value={message}
                onChange={event => setMessage(event.target.value)}
              />
            </label>
            <p className="stream-form-preview-note" aria-live="polite">{message.length}/2000 characters</p>
            <button className="stream-form-button" type="submit">Send Message · Preview only</button>
            <p className="stream-form-status" role="status">{notice}</p>
          </form>
        </div>
      </div>
    </section>
  );
}

const socialProfiles = [
  { name: "Facebook", context: "Life in the field", href: "https://www.facebook.com/EsokoNews" },
  { name: "Instagram", context: "Life in the field", href: "https://www.instagram.com/esoko_news" },
  { name: "LinkedIn", context: "Company news and stories", href: "https://www.linkedin.com/company/1402657" },
  { name: "X", context: "Updates and announcements", href: "https://x.com/Esoko" },
  { name: "YouTube", context: "Videos from Esoko", href: "https://www.youtube.com/user/esokonetworks" },
] as const;

function SocialFollow() {
  return (
    <section className="stream-social" aria-labelledby="stream-social-title">
      <div className="stream-container stream-social-inner">
        <div className="stream-social-copy">
          <p className="stream-eyebrow">Stay close to the work</p>
          <h2 className="stream-heading" id="stream-social-title">Follow our work in the field</h2>
          <p>See how Esoko connects farmers, field teams and organisations. Follow along for stories and updates from our work.</p>
        </div>
        <nav className="stream-social-links" aria-label="Esoko social channels">
          {socialProfiles.map(profile => (
            <a key={profile.name} href={profile.href} target="_blank" rel="noopener noreferrer" aria-label={`Esoko on ${profile.name} (opens in a new tab)`} title={profile.context}>
              <span className="stream-social-brand-icon"><SocialBrandIcon platform={profile.name} /></span>
              <span>{profile.name}</span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}

export function StreamHome() {
  return (
    <>
      <Hero />
      <TrustSection />
      <WhoIsEsoko />
      <QuietSignalSections />
      <PlatformShowcase />
      <Impact />
      <CustomerStories />
      <Careers />
      <Contact />
      <SocialFollow />
    </>
  );
}
