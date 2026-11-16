import { SocialBrandIcon, type SocialPlatform } from "./_SocialBrandIcon";

export type { SocialPlatform };

/** Public organisation profiles copied from the Next site's site-config. */
export const SITE_SOCIAL_LINKS: {
  name: SocialPlatform;
  context: string;
  href: string;
}[] = [
  { name: "Facebook", context: "Life in the field", href: "https://www.facebook.com/EsokoNews" },
  { name: "Instagram", context: "Life in the field", href: "https://www.instagram.com/esoko_news" },
  { name: "LinkedIn", context: "Company news and stories", href: "https://www.linkedin.com/company/1402657" },
  { name: "X", context: "Updates and announcements", href: "https://x.com/Esoko" },
  { name: "YouTube", context: "Videos from Esoko", href: "https://www.youtube.com/user/esokonetworks" },
];

/** Source SocialLinks markup, with profiles/icons local and no tracking or SDKs. */
export function SocialLinks({ compact = false }: { compact?: boolean }) {
  return (
    <nav
      className={compact ? "esoko-social-footer-icons" : "esoko-social-platforms"}
      aria-label={compact ? "Follow Esoko on social media" : "Esoko social channels"}
    >
      {SITE_SOCIAL_LINKS.map(platform => (
        <a
          key={platform.name}
          className={compact ? "esoko-social-footer-link" : "esoko-social-platform-link"}
          href={platform.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Esoko on ${platform.name} (opens in a new tab)`}
        >
          <span className="esoko-social-icon"><SocialBrandIcon platform={platform.name} /></span>
          {!compact && (
            <>
              <span className="esoko-social-platform-name">{platform.name}</span>
              <span className="esoko-social-context">{platform.context}</span>
              <span className="esoko-social-visit">Visit {platform.name}</span>
            </>
          )}
        </a>
      ))}
    </nav>
  );
}
