import { SponsorGrid } from './SponsorGrid';

export default function SponsorsPage() {
  return (
    <main className="section sponsors-page">
      <div className="section-heading">
        <p className="eyebrow">Sponsorer</p>
        <h1>Tack till våra sponsorer</h1>
        <p>
          Kungälvs BTK drivs av ideella krafter. Våra sponsorer gör det möjligt att
          utveckla träningen, tävlingarna och verksamheten för barn, ungdomar och
          vuxna.
        </p>
      </div>

      <SponsorGrid />

      <section className="panel sponsor-cta" aria-labelledby="bli-sponsor-title">
        <h2 id="bli-sponsor-title">Vill ni synas tillsammans med klubben?</h2>
        <p>
          Hör av er till Kungälvs BTK om sponsorskap. Vi berättar gärna hur ett
          samarbete kan se ut.
        </p>
        <a className="button primary" href="/form/kontakt">
          Kontakta klubben
        </a>
      </section>
    </main>
  );
}
