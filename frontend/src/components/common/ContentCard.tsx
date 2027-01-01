import Image from "next/image";
import { Link } from "@/i18n/routing";

interface ContentCardProps {
  href: string;
  title: string;
  summary?: string;
  image?: string;
  imageAlt?: string;
  linkLabel: string;
  headingAs?: "h2" | "h3";
  sizes?: string;
}

/** Liste kartlarının tek biçimi: aynı görsel oranı, başlık, özet ve altta hizalı bağlantı. */
const ContentCard = ({
  href,
  title,
  summary,
  image,
  imageAlt,
  linkLabel,
  headingAs: Heading = "h2",
  sizes = "(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 420px",
}: ContentCardProps) => (
  <article className="content-card">
    <Link href={href} className="content-card__thumb" aria-hidden="true" tabIndex={-1}>
      {image ? (
        <Image src={image} alt={imageAlt || title} fill sizes={sizes} />
      ) : (
        <span>{title.charAt(0).toUpperCase() || "?"}</span>
      )}
    </Link>
    <div className="content-card__body">
      <Heading className="content-card__title">
        <Link href={href}>{title}</Link>
      </Heading>
      {summary && <p>{summary}</p>}
      <Link href={href} className="content-card__link" aria-label={`${linkLabel}: ${title}`}>
        {linkLabel} <i className="fal fa-arrow-right" aria-hidden="true"></i>
      </Link>
    </div>
  </article>
);

export default ContentCard;
