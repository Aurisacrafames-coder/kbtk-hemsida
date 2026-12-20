import {
  FASTNINGSSPELEN_EMAIL,
  FASTNINGSSPELEN_PDF,
  FASTNINGSSPELEN_POSTER,
  saturdayClasses,
  sundayClasses,
} from './lib/fastningsspelen';

function ClassTable({
  title,
  pass1,
  pass2,
}: {
  title: string;
  pass1: string[];
  pass2: string[];
}) {
  const rows = Math.max(pass1.length, pass2.length);
  return (
    <div className="fs-class-block">
      <h3>{title}</h3>
      <div className="fs-class-table-wrap">
        <table className="fs-class-table">
          <thead>
            <tr>
              <th scope="col">Pass 1</th>
              <th scope="col">Pass 2</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, index) => (
              <tr key={`${title}-${index}`}>
                <td>{pass1[index] ?? ''}</td>
                <td>{pass2[index] ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function FastningsspelenPage() {
  return (
    <main className="fs-page">
      <section className="fs-hero section">
        <div className="fs-hero-copy">
          <p className="eyebrow">Nationell tävling</p>
          <h1>Fästningsspelen 2027</h1>
          <p className="fs-hero-lead">
            Kungälvs BTK:s stora bordtennisturnering är tillbaka. 24–25 april i
            Mimershallen, med 32 bord och två dagar fyllda av pingis.
          </p>
          <p className="fs-club-note">
            Det är spelarens förening som gör anmälan till Fästningsspelen.
            Spelare anmäler sig inte personligen.
          </p>
          <dl className="fs-facts">
            <div>
              <dt>Datum</dt>
              <dd>24–25 april 2027</dd>
            </div>
            <div>
              <dt>Plats</dt>
              <dd>Mimershallen, Triogatan 1, Kungälv</dd>
            </div>
            <div>
              <dt>Anmälan senast</dt>
              <dd>onsdag 7 april 2027</dd>
            </div>
            <div>
              <dt>Anmälan</dt>
              <dd>
                Föreningen mejlar{' '}
                <a href={`mailto:${FASTNINGSSPELEN_EMAIL}`}>{FASTNINGSSPELEN_EMAIL}</a>
              </dd>
            </div>
          </dl>
          <div className="button-row">
            <a className="button primary" href={`mailto:${FASTNINGSSPELEN_EMAIL}`}>
              Föreningsanmälan via mejl
            </a>
            <a className="button secondary" href={FASTNINGSSPELEN_PDF} rel="noreferrer" target="_blank">
              Läs inbjudan (PDF)
            </a>
          </div>
        </div>
        <figure className="fs-poster">
          <img
            src={FASTNINGSSPELEN_POSTER}
            alt="Affisch för Fästningsspelen 24–25 april 2027 i Mimershallen, Kungälv"
          />
        </figure>
      </section>

      <section className="section fs-section" aria-labelledby="fs-classes-title">
        <div className="section-heading">
          <p className="eyebrow">Klasser</p>
          <h2 id="fs-classes-title">Tävlingsklasser 24–25 april</h2>
          <p>Max en klass per pass. Poolspel i alla klasser, matcher i bäst av 5 set.</p>
        </div>
        <div className="fs-class-grid">
          <ClassTable title="Lördag 24 april" pass1={saturdayClasses.pass1} pass2={saturdayClasses.pass2} />
          <ClassTable title="Söndag 25 april" pass1={sundayClasses.pass1} pass2={sundayClasses.pass2} />
        </div>
      </section>

      <section className="section fs-section" aria-labelledby="fs-info-title">
        <div className="section-heading">
          <p className="eyebrow">Information</p>
          <h2 id="fs-info-title">Viktigt inför tävlingen</h2>
        </div>

        <div className="fs-info-grid">
          <article className="panel">
            <h3>Anmälan och avgifter</h3>
            <ul className="fs-list">
              <li>
                Anmälan görs av spelarens förening. Den anmälda föreningen ansvarar
                för att alla spelare har giltig licens. Spelare anmäler sig inte personligen.
              </li>
              <li>Öppna klasser: 250 kr</li>
              <li>Övriga klasser: 200 kr</li>
              <li>Expeditionsavgift per klubb: 50 kr</li>
              <li>Efteranmälan efter 18 april: 50 kr tillägg</li>
              <li>Giltig spelarlicens krävs. Spelare utan licens får inte anmälas.</li>
              <li>
                Föreningen skickar anmälan till{' '}
                <a href={`mailto:${FASTNINGSSPELEN_EMAIL}`}>{FASTNINGSSPELEN_EMAIL}</a>.
                Vi bekräftar anmälan till föreningen.
              </li>
              <li>
                Om ranking publiceras 5 april och en spelare går över en poänggräns
                meddelar vi klassbyte.
              </li>
            </ul>
          </article>

          <article className="panel">
            <h3>Spelform</h3>
            <ul className="fs-list">
              <li>Poolspel i alla klasser. De två bästa i varje pool går till slutspel.</li>
              <li>B-slutspel: P10, F10, Max 350, Max 400, Max 450 och Max 500.</li>
              <li>Spelarna dömer själva i poolspelet. Fasta domare i slutspelet.</li>
              <li>
                Seedning efter dataranking för april 2027. Ingen seedning i
                poängklasser upp till 500 eller i P10 och F10.
              </li>
              <li>Tävlingsboll: Stiga Perform vit ***</li>
            </ul>
          </article>

          <article className="panel">
            <h3>Program och lottning</h3>
            <ul className="fs-list">
              <li>Program, tider och deltagarlistor publiceras senast 14 april på kungalvsbtk.se.</li>
              <li>Deltagarlistor och resultat uppdateras löpande på hemsidan.</li>
              <li>Lottning sker efter närvaroanmälan med TT Coordinator.</li>
              <li>
                Klasserna i respektive dags pass 1 lottas dagen innan. Avanmälan till
                lördagens pass 1 senast fredag kl. 18, och till söndagens pass 1 senast
                lördag kl. 18.
              </li>
            </ul>
          </article>

          <article className="panel">
            <h3>Praktiskt</h3>
            <ul className="fs-list">
              <li>Cafeteria finns i hallen. Flera restauranger ligger nära.</li>
              <li>
                Boende:{' '}
                <a href="mailto:boende@kungalvsbtk.se">boende@kungalvsbtk.se</a>
              </li>
              <li>Parkering vid hallen och idrottsplats Kongevi, kortare tid även vid Maxi.</li>
              <li>
                Priser: presentkort i öppna klasser, pokaler i poängklasser upp till max
                850 och i åldersklasserna, nyttopriser i övriga klasser.
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section className="section fs-section" aria-labelledby="fs-contact-title">
        <div className="section-heading">
          <p className="eyebrow">Kontakt</p>
          <h2 id="fs-contact-title">Tävlingsledning</h2>
        </div>
        <div className="fs-contact-grid">
          <article className="panel">
            <h3>Upplysningar</h3>
            <p>
              Johan Lindh
              <br />
              <a href="tel:+46761048096">076-104 80 96</a>
            </p>
          </article>
          <article className="panel">
            <h3>Tävlingsledare</h3>
            <p>
              Joacim Ruud Henriksen
              <br />
              <a href="tel:+46702647422">070-264 74 22</a>
            </p>
          </article>
          <article className="panel">
            <h3>Överdomare</h3>
            <p>Martin Kahnberg och Marcus Lyreskog</p>
          </article>
        </div>
        <p className="fs-gdpr">
          Evenemanget dokumenteras med film, foto och livesändning, utom i klasserna
          P10, F10, P12 och F12. Bilder och filmer kan användas för att informera om
          KBTK och marknadsföra evenemanget. Den som inte vill synas, eller vill få
          bild eller film borttagen, kan mejla{' '}
          <a href={`mailto:${FASTNINGSSPELEN_EMAIL}`}>{FASTNINGSSPELEN_EMAIL}</a>.
        </p>
      </section>
    </main>
  );
}
