import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

const handle = "lesdrive";
const profiles = [
  {
    name: "Instagram",
    icon: FaInstagram,
    url: `https://www.instagram.com/${handle}/`,
  },
  {
    name: "Facebook",
    icon: FaFacebook,
    url: `https://www.facebook.com/${handle}`,
  },
  { name: "TikTok", icon: FaTiktok, url: `https://www.tiktok.com/@${handle}` },
  { name: "X", icon: FaXTwitter, url: `https://x.com/${handle}` },
  {
    name: "YouTube",
    icon: FaYoutube,
    url: `https://www.youtube.com/@${handle}`,
  },
  {
    name: "LinkedIn",
    icon: FaLinkedin,
    url: `https://www.linkedin.com/company/${handle}/`,
  },
];

export function SocialLinks() {
  return (
    <section className="socials" aria-label="Social media">
      <p>
        Coming soon · <strong>@{handle}</strong>
      </p>
      <ul>
        {profiles.map(({ name, icon: Icon, url }) => (
          <li key={name}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label={`${name} (opens in a new tab)`}
              title={name}
            >
              <Icon size={21} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
