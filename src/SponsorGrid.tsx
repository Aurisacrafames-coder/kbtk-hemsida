import { sponsors, type Sponsor } from './lib/sponsors';

function SponsorCard({ sponsor }: { sponsor: Sponsor }) {
  const content = (
    <>
      <span className="sponsor-logo-frame">
        {sponsor.logo ? (
          <img src={sponsor.logo} alt={sponsor.logoAlt} />
        ) : (
          <strong className="sponsor-wordmark">{sponsor.name}</strong>
        )}
      </span>
      <span>{sponsor.name}</span>
    </>
  );

  if (!sponsor.href) {
    return <div className="sponsor-card">{content}</div>;
  }

  return (
    <a className="sponsor-card" href={sponsor.href} rel="noreferrer" target="_blank">
      {content}
    </a>
  );
}

export function SponsorGrid() {
  return (
    <div className="sponsor-grid">
      {sponsors.map((sponsor) => (
        <SponsorCard key={sponsor.name} sponsor={sponsor} />
      ))}
    </div>
  );
}
