import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  FORM_SLUG_LABELS,
  FORM_SLUG_TYPES,
  LICENSE_OPTIONS,
  MEMBERSHIP_FEE_SEK,
  TRIAL_GROUP_FEE_INFO,
  TRIAL_GROUP_OPTIONS,
  getTrialMembershipTotal,
  submitSiteForm,
  type FormSlug,
} from './lib/forms';
import {
  HALL_BOOKING_CLEANUP_RULE,
  HALL_BOOKING_KIND_LABELS,
  HALL_BOOKING_MAX_HOURS,
  HALL_BOOKING_NON_MEMBER_NOTE,
  HALL_BOOKING_PRICE_WINDOW,
  HALL_BOOKING_PRICES,
  TABLE_BOOKING_PRICES,
  fetchHallBookingAvailability,
  formatHallBookingDateLabel,
  startHourOptions,
  endHourOptions,
  type HallBookingAvailableDate,
  type HallBookingKind,
} from './lib/hall-booking';
import {
  fetchPublicSignupGroups,
  getSignupGroupByName,
  type PublicSignupGroup,
} from './lib/signup-groups';
import { validateSwedishPersonalId } from './lib/personal-id';
import { buildSwishMessage } from './lib/swish';
import { FormHoneypot } from './FormHoneypot';
import { SignupGroupInfoPanel } from './SignupGroupInfoPanel';
import { SwishPaymentPanel } from './SwishPaymentPanel';

type FormPageProps = {
  slug: FormSlug;
};

type FormShellProps = {
  title: string;
  intro: ReactNode;
  children: ReactNode;
};

function FormShell({ title, intro, children }: FormShellProps) {
  return (
    <main className="section form-page">
      <a className="text-link form-back" href="/">
        Tillbaka till startsidan
      </a>
      <div className="section-heading">
        <p className="eyebrow">Formulär</p>
        <h1>{title}</h1>
        <div className="form-intro">{intro}</div>
      </div>
      <div className="form-panel">{children}</div>
    </main>
  );
}

function useSiteForm(formType: string) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
    buildPayload: (formData: FormData) => Record<string, unknown>,
  ) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      const formData = new FormData(event.currentTarget);
      await submitSiteForm({
        form_type: formType,
        website: String(formData.get('website') ?? ''),
        ...buildPayload(formData),
      });
      setSuccess(true);
      event.currentTarget.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kunde inte skicka formuläret.');
    } finally {
      setPending(false);
    }
  }

  return { pending, error, success, handleSubmit };
}

function TrialSignupForm() {
  const { pending, error, success, handleSubmit } = useSiteForm(FORM_SLUG_TYPES['borja-spela']);
  const [parentMembership, setParentMembership] = useState(false);
  const [name, setName] = useState('');
  const [group, setGroup] = useState('');
  const [signupGroups, setSignupGroups] = useState<PublicSignupGroup[]>([]);

  useEffect(() => {
    void fetchPublicSignupGroups().then(setSignupGroups);
  }, []);

  const selectedGroup = getSignupGroupByName(signupGroups, group);
  const groupFeeInfo =
    TRIAL_GROUP_FEE_INFO[group as (typeof TRIAL_GROUP_OPTIONS)[number]] ?? null;
  const membershipTotal = group ? getTrialMembershipTotal(group) : null;
  const membershipSwishMessage = buildSwishMessage({
    purpose: 'Medlemsavgift och träning',
    name,
    detail: group || undefined,
  });

  if (success) {
    return (
      <FormShell
        title="Tack för din anmälan"
        intro={
          <>
            <p>
              {group
                ? `Din anmälan till ${group} är mottagen. Du behöver inte vänta på svar från oss.`
                : "Din anmälan är mottagen. Du behöver inte vänta på svar från oss."}{" "}
              All information finns här och i bekräftelsen till din e-post.
            </p>
            <ol className="form-next-steps">
              <li>
                Kom till en träning i din gruppkategori. Tiderna finns under{" "}
                <a href="/#traning">Träningstider</a>.
              </li>
              <li>
                Vill du fortsätta? Swisha medlems- och träningsavgiften inom en vecka. Belopp och
                Swish-nummer finns under <a href="/#avgifter">Avgifter</a>.
              </li>
            </ol>
          </>
        }
      >
        <a className="button primary" href="/">
          Till startsidan
        </a>
      </FormShell>
    );
  }

  return (
    <FormShell
      title="Börja spela"
      intro={
        <p>
          Anmäl dig till en gruppkategori och kom till en träning. Tiderna finns under
          Träningstider. Vill du fortsätta swishar du medlems- och träningsavgiften senast inom en
          vecka — då registreras du som medlem. Allt du behöver veta finns på hemsidan.
        </p>
      }
    >
      <form
        className="site-form"
        onSubmit={(event) =>
          void handleSubmit(event, (formData) => {
            const personalId = validateSwedishPersonalId(
              String(formData.get('personal_id_date') ?? ''),
              String(formData.get('personal_id_suffix') ?? ''),
            );
            if (!personalId.ok) {
              throw new Error(personalId.message);
            }

            return {
              group: formData.get('group'),
              name: formData.get('name'),
              email: formData.get('email'),
              phone: formData.get('phone'),
              personal_id_date: personalId.normalizedDate,
              personal_id_suffix: personalId.normalizedSuffix,
              experience: formData.get('experience'),
              parent_membership: formData.get('parent_membership') === 'on',
              parent_swish_confirmed: formData.get('parent_swish_confirmed') === 'on',
              continue_intent_confirmed: formData.get('continue_intent_confirmed') === 'on',
            };
          })
        }
      >
        <FormHoneypot />
        <label>
          Välj gruppkategori att provträna i
          <select
            name="group"
            required
            defaultValue=""
            onChange={(event) => setGroup(event.target.value)}
          >
            <option value="" disabled>
              Välj gruppkategori
            </option>
            {TRIAL_GROUP_OPTIONS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </label>
        <SignupGroupInfoPanel group={selectedGroup} />

        <label>
          Namn
          <input
            name="name"
            required
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        <label>
          Mejladress
          <input name="email" type="email" required autoComplete="email" />
        </label>

        <label>
          Telefonnummer
          <input name="phone" type="tel" required autoComplete="tel" />
        </label>

        <label>
          Personnummer (ååååmmdd)
          <input
            name="personal_id_date"
            inputMode="numeric"
            pattern="[0-9]{8}"
            maxLength={8}
            required
            placeholder="19900101"
          />
        </label>

        <label>
          Personnummer (fyra siffror)
          <input
            name="personal_id_suffix"
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            required
            placeholder="1234"
          />
        </label>
        <p className="form-hint">Vi kontrollerar att datum och kontrollsiffra är giltiga.</p>

        <label>
          Tidigare erfarenhet
          <textarea
            name="experience"
            rows={4}
            placeholder="Hjälp oss placera dig i rätt grupp."
          />
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            name="parent_membership"
            checked={parentMembership}
            onChange={(event) => setParentMembership(event.target.checked)}
          />
          <span>
            Jag är förälder till ett barn i KBTK och vill dessutom betala
            föräldramedlemskap (+{MEMBERSHIP_FEE_SEK.toLocaleString('sv-SE')}{' '}
            kr/säsong).
          </span>
        </label>

        {group && groupFeeInfo && name.trim() && membershipSwishMessage ? (
          <SwishPaymentPanel
            purpose="Medlemsavgift och träning"
            amount={membershipTotal}
            feeBreakdown={[
              { label: 'Medlemsavgift', amountSek: MEMBERSHIP_FEE_SEK },
              ...(groupFeeInfo.trainingFeeSek !== null
                ? [
                    {
                      label: `Träningsavgift (${groupFeeInfo.trainingLabel})`,
                      amountSek: groupFeeInfo.trainingFeeSek,
                    },
                  ]
                : []),
            ]}
            feeNote={groupFeeInfo.trainingNote}
            message={membershipSwishMessage}
            timing="after_trial"
            checkboxName="continue_intent_confirmed"
            checkboxLabel="Jag förstår att jag swishar medlems- och träningsavgiften inom en vecka om jag vill fortsätta efter provträningen."
          />
        ) : (
          <p className="form-hint">
            {group && groupFeeInfo
              ? name.trim()
                ? 'Kunde inte skapa Swish-meddelande. Kontrollera att namn är ifyllt.'
                : 'Fyll i namn ovan för att se Swish-instruktioner.'
              : 'Välj grupp ovan för att se avgifter och Swish-instruktioner.'}
          </p>
        )}

        {parentMembership && name.trim() ? (
          <SwishPaymentPanel
            purpose="Föräldramedlemskap"
            amount={MEMBERSHIP_FEE_SEK}
            message={buildSwishMessage({
              purpose: 'Föräldramedlemskap',
              name,
            })}
            checkboxName="parent_swish_confirmed"
            checkboxLabel={`Jag har swishat ${MEMBERSHIP_FEE_SEK.toLocaleString('sv-SE')} kr för föräldramedlemskap innan jag skickar in.`}
          />
        ) : null}

        {error ? <p className="form-error">{error}</p> : null}
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? 'Skickar…' : 'Skicka in'}
        </button>
      </form>
    </FormShell>
  );
}

function LicenseForm() {
  const { pending, error, success, handleSubmit } = useSiteForm(FORM_SLUG_TYPES.licens);
  const [fee, setFee] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [licenseLabel, setLicenseLabel] = useState('');

  if (success) {
    return (
      <FormShell title="Tack!" intro={<p>Licensanmälan är mottagen.</p>}>
        <a className="button primary" href="/">
          Till startsidan
        </a>
      </FormShell>
    );
  }

  return (
    <FormShell
      title="Licensanmälan"
      intro={
        <div className="form-intro-rich">
          <p>
            Alla som tävlar eller spelar seriespel för klubben behöver en giltig SBTF-licens för
            säsongen. Välj rätt typ och ålderskategori, swisha avgiften till klubben och skicka in
            formuläret. Klubben registrerar licensen i Profixio.
          </p>
          <ul className="license-guide">
            <li>
              <strong>A-licens</strong> behövs för nationella tävlingar (Sweden Tour, SM m.m.),
              nationellt seriespel och distriktsserier i den vanliga seriepyramiden (t.ex. division
              4–5 och uppåt).
            </li>
            <li>
              <strong>B-licens</strong> räcker till distriktstävlingar och lokala tourer (även i
              andra distrikt), ungdoms-/veteran-/pensionärsserier på distriktsnivå samt vissa
              riktade klasser (t.ex. para, parkinson, tjejer). Med B-licens får man prova en
              nationell tävling en gång och delta högst en seriehelg per säsong.
            </li>
            <li>
              Ålder för säsongen 2026–2027: <strong>barn</strong> född 2015 eller senare,{' '}
              <strong>ungdom</strong> 2006–2014, <strong>vuxen</strong> 1963–2005,{' '}
              <strong>pensionär</strong> född 1962 eller tidigare.
            </li>
          </ul>
        </div>
      }
    >
      <form
        className="site-form"
        onSubmit={(event) =>
          void handleSubmit(event, (formData) => ({
            name: formData.get('name'),
            email: formData.get('email'),
            license_type: formData.get('license_type'),
            swish_confirmed: formData.get('swish_confirmed') === 'on',
          }))
        }
      >
        <FormHoneypot />
        <label>
          Namn
          <input
            name="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label>
          Mejladress
          <input name="email" type="email" required />
        </label>
        <label>
          Välj licens
          <select
            name="license_type"
            required
            defaultValue=""
            onChange={(event) => {
              const option = LICENSE_OPTIONS.find((item) => item.value === event.target.value);
              setFee(option?.fee ?? null);
              setLicenseLabel(option?.label ?? '');
            }}
          >
            <option value="" disabled>
              Välj licens
            </option>
            {LICENSE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label} ({option.fee} kr)
              </option>
            ))}
          </select>
        </label>
        {fee && name.trim() ? (
          <SwishPaymentPanel
            purpose="Licens"
            amount={fee}
            message={buildSwishMessage({
              purpose: 'Licens',
              name,
              detail: licenseLabel || undefined,
            })}
            checkboxName="swish_confirmed"
            checkboxLabel={`Jag har swishat ${fee.toLocaleString('sv-SE')} kr för licensen innan jag skickar in.`}
          />
        ) : (
          <p className="form-hint">Välj licens ovan för att se belopp och Swish-instruktioner.</p>
        )}
        {error ? <p className="form-error">{error}</p> : null}
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? 'Skickar…' : 'Skicka in'}
        </button>
      </form>
    </FormShell>
  );
}

function CompetitionForm() {
  const { pending, error, success, handleSubmit } = useSiteForm(FORM_SLUG_TYPES.tavling);
  const [name, setName] = useState('');
  const [competition, setCompetition] = useState('');

  if (success) {
    return (
      <FormShell title="Tack!" intro={<p>Tävlingsanmälan är mottagen.</p>}>
        <a className="button primary" href="/">
          Till startsidan
        </a>
      </FormShell>
    );
  }

  return (
    <FormShell
      title="Tävlingsanmälan"
      intro={
        <p>
          Det går inte att anmäla dig utan giltig licens. Saknar du licens, gör{' '}
          <a className="text-link" href="/form/licens">
            licensanmälan
          </a>{' '}
          först. Fyll sedan i tävlingsuppgifterna, swisha avgiften till klubben och skicka in
          anmälan. Klubben behandlar anmälan när betalningen syns på Swish.
        </p>
      }
    >
      <form
        className="site-form"
        onSubmit={(event) =>
          void handleSubmit(event, (formData) => {
            const personalId = validateSwedishPersonalId(
              String(formData.get('personal_id_date') ?? ''),
              String(formData.get('personal_id_suffix') ?? ''),
            );
            if (!personalId.ok) {
              throw new Error(personalId.message);
            }
            return {
              name: formData.get('name'),
              email: formData.get('email'),
              phone: formData.get('phone'),
              personal_id_date: personalId.normalizedDate,
              personal_id_suffix: personalId.normalizedSuffix,
              competition: formData.get('competition'),
              class_info: formData.get('class_info'),
              team_interest: formData.get('team_interest'),
              swish_amount: formData.get('swish_amount'),
              license_confirmed: formData.get('license_confirmed') === 'on',
              swish_confirmed: formData.get('swish_confirmed') === 'on',
            };
          })
        }
      >
        <FormHoneypot />
        <label>
          Namn
          <input
            name="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label>
          Mejladress
          <input name="email" type="email" required />
        </label>
        <label>
          Telefonnummer
          <input name="phone" type="tel" required />
        </label>
        <label>
          Personnummer (ååååmmdd)
          <input
            name="personal_id_date"
            inputMode="numeric"
            pattern="[0-9]{8}"
            maxLength={8}
            required
            placeholder="19900101"
            autoComplete="off"
          />
        </label>
        <label>
          Personnummer (fyra siffror)
          <input
            name="personal_id_suffix"
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            required
            placeholder="1234"
            autoComplete="off"
          />
        </label>
        <p className="form-hint">
          Hela personnumret behövs för klubbens anmälan till arrangören.
        </p>
        <label>
          Tävling
          <input
            name="competition"
            required
            placeholder="T.ex. Bajen Cup höst"
            value={competition}
            onChange={(event) => setCompetition(event.target.value)}
          />
        </label>
        <label>
          Klass/dag
          <textarea name="class_info" rows={3} placeholder="Skriv klass och dag." />
        </label>
        <label>
          Övrigt
          <textarea
            name="team_interest"
            rows={3}
            placeholder="Valfria kompletterande uppgifter till anmälan."
          />
        </label>
        <label className="checkbox-row">
          <input type="checkbox" name="license_confirmed" required />
          <span>
            Jag bekräftar att jag har giltig licens för de klasser jag anmäler mig till. Utan
            giltig licens får anmälan inte skickas in.
          </span>
        </label>
        {name.trim() ? (
          <SwishPaymentPanel
            purpose="Tävlingsavgift"
            message={buildSwishMessage({
              purpose: 'Tävling',
              name,
              detail: competition || undefined,
            })}
            checkboxName="swish_confirmed"
            checkboxLabel="Jag har swishat tävlingsavgiften innan jag skickar in."
            requireAmountField
          />
        ) : (
          <p className="form-hint">Fyll i namn ovan för att se Swish-instruktioner.</p>
        )}
        {error ? <p className="form-error">{error}</p> : null}
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? 'Skickar…' : 'Skicka in'}
        </button>
      </form>
    </FormShell>
  );
}

function DoorAccessForm() {
  const { pending, error, success, handleSubmit } = useSiteForm(FORM_SLUG_TYPES.doraccess);

  if (success) {
    return (
      <FormShell title="Tack!" intro={<p>Din ansökan om dörraccess är mottagen.</p>}>
        <a className="button primary" href="/">
          Till startsidan
        </a>
      </FormShell>
    );
  }

  return (
    <FormShell
      title="Ansök om dörraccess"
      intro={
        <p>
          För föräldrar till barn i träningsgrupp som behöver kunna öppna dörren själva, t.ex.
          under fria tider i hallen. Medlemmens inchecknings-tagg vid träning är något annat — läs
          mer under <a href="/#incheckning">check-in i hallen</a>.
        </p>
      }
    >
      <form
        className="site-form"
        onSubmit={(event) =>
          void handleSubmit(event, (formData) => ({
            parent_name: formData.get('parent_name'),
            child_name: formData.get('child_name'),
            group_info: formData.get('group_info'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            rules_accepted: formData.get('rules_accepted') === 'on',
          }))
        }
      >
        <FormHoneypot />
        <label>
          Förälderns namn
          <input name="parent_name" required />
        </label>
        <label>
          Barnets namn
          <input name="child_name" required />
        </label>
        <label>
          Vilken grupp tränar barnet i?
          <textarea
            name="group_info"
            rows={3}
            required
            placeholder="T.ex. 10, 11, 12, 13, 14, D, C eller B."
          />
        </label>
        <label>
          Mejladress
          <input name="email" type="email" required />
        </label>
        <label>
          Telefonnummer
          <input name="phone" type="tel" required />
        </label>
        <label className="checkbox-row">
          <input type="checkbox" name="rules_accepted" required />
          <span>Jag försäkrar att uppgifterna stämmer och att jag följer klubbens regler.</span>
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? 'Skickar…' : 'Skicka in'}
        </button>
      </form>
    </FormShell>
  );
}

function HallBookingInfoPanel() {
  return (
    <section className="hall-booking-info" aria-labelledby="hall-booking-info-title">
      <div className="hall-booking-info-intro">
        <h2 id="hall-booking-info-title">Boka hallen eller bord</h2>
        <p>
          När det inte är träning eller match kan du boka hela hallen (t.ex. Pingiskalas) eller ett
          bord. Betalning sker via <strong>Swish</strong> enligt priserna nedan.
        </p>
        <p className="hall-booking-info-window">
          Priserna gäller <strong>{HALL_BOOKING_PRICE_WINDOW}</strong>.
        </p>
      </div>

      <div className="hall-booking-offer">
        <h3>Pingiskalas / hela hallen</h3>
        <p>Max {HALL_BOOKING_MAX_HOURS.hall} timmar. För kalas med yngre eller vuxengrupp.</p>
        <div className="hall-booking-price-grid">
          {HALL_BOOKING_PRICES.map((group) => (
            <div key={group.category} className="hall-booking-price-card">
              <h4>{group.category}</h4>
              <ul>
                {group.rows.map((row) => (
                  <li key={row.label}>
                    <span>
                      {row.label}
                      {'note' in row && row.note ? <sup>*</sup> : null}
                    </span>
                    <strong>{row.price}</strong>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="hall-booking-offer">
        <h3>Boka bord</h3>
        <p>
          Ett bord, minst 1 timme och max {HALL_BOOKING_MAX_HOURS.table} timmar.
        </p>
        <div className="hall-booking-price-card hall-booking-table-prices">
          <ul>
            {TABLE_BOOKING_PRICES.map((row) => (
              <li key={row.label}>
                <span>
                  {row.label}
                  {'note' in row && row.note ? <sup>*</sup> : null}
                </span>
                <strong>{row.price}</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="hall-booking-info-note">
        <sup>*</sup> {HALL_BOOKING_NON_MEMBER_NOTE}
      </p>
      <p className="hall-booking-info-rule">{HALL_BOOKING_CLEANUP_RULE}</p>
    </section>
  );
}

function HallBookingForm() {
  const { pending, error, success, handleSubmit } = useSiteForm(FORM_SLUG_TYPES['boka-hall']);
  const [bookingKind, setBookingKind] = useState<HallBookingKind>('hall');
  const [isMember, setIsMember] = useState(true);
  const [dates, setDates] = useState<HallBookingAvailableDate[]>([]);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  useEffect(() => {
    void fetchHallBookingAvailability()
      .then((data) => setDates(data.dates))
      .catch((err) =>
        setLoadError(err instanceof Error ? err.message : 'Kunde inte ladda bokningsschema.'),
      )
      .finally(() => setLoading(false));
  }, []);

  const maxHours = HALL_BOOKING_MAX_HOURS[bookingKind];
  const selected = dates.find((item) => item.date === selectedDate) ?? null;
  const startOptions = selected ? startHourOptions(selected) : [];
  const endOptions =
    selected && startTime ? endHourOptions(selected, startTime, maxHours) : [];
  const canSubmit = Boolean(selected && startTime && endTime);

  useEffect(() => {
    if (!selected || !startTime || !endTime) return;
    const ends = endHourOptions(selected, startTime, maxHours);
    if (!ends.includes(endTime)) setEndTime('');
  }, [bookingKind, selected, startTime, endTime, maxHours]);

  if (success) {
    return (
      <FormShell
        title="Tack!"
        intro={
          <p>
            Bokningsförfrågan är mottagen. Vi återkommer med beviljande eller avslag per e-post.
          </p>
        }
      >
        <a className="button primary" href="/">
          Till startsidan
        </a>
      </FormShell>
    );
  }

  return (
    <FormShell
      title="Boka hallen eller bord"
      intro={
        <>
          <p>
            Boka hela hallen (Pingiskalas eller vuxengrupp) eller ett bord när ingen träning eller
            match är inplanerad. Välj bland lediga tider tre månader framåt.
          </p>
          <p>
            <strong>Endast tider som syns i listan är bokningsbara</strong> — upptagna tider (träning,
            match, seriespel m.m.) visas inte och går inte att boka.
          </p>
          <p>
            Det här är en <strong>förfrågan</strong>, inte en bekräftad bokning. Klubben återkommer
            med ja eller nej. Swisha enligt prislistan först efter beviljande.
          </p>
        </>
      }
    >
      <HallBookingInfoPanel />

      {loading ? <p className="form-hint">Laddar lediga tider…</p> : null}
      {loadError ? <p className="form-error">{loadError}</p> : null}
      {!loading && !loadError && dates.length === 0 ? (
        <p className="form-hint">Det finns inga öppna bokningstider just nu.</p>
      ) : null}

      {!loading && !loadError && dates.length > 0 ? (
        <form
          className="site-form"
          onSubmit={(event) =>
            void handleSubmit(event, (formData) => ({
              booking_kind: bookingKind,
              booking_kind_label: HALL_BOOKING_KIND_LABELS[bookingKind],
              first_name: formData.get('first_name'),
              last_name: formData.get('last_name'),
              email: formData.get('email'),
              phone: formData.get('phone'),
              booking_date: selectedDate,
              start_time: startTime,
              end_time: endTime,
              is_member: formData.get('is_member') === 'on',
              guest_count: formData.get('guest_count'),
              member_reference: formData.get('member_reference'),
              details: formData.get('details'),
            }))
          }
        >
        <FormHoneypot />
          <h2 className="hall-booking-form-heading">Skicka bokningsförfrågan</h2>
          <p className="form-hint hall-booking-availability-hint">
            Listan visar bara lediga tider. Upptagna pass går inte att välja.
          </p>
          <fieldset className="hall-booking-kind">
            <legend>Vad vill du boka?</legend>
            <label className="checkbox-row">
              <input
                type="radio"
                name="booking_kind"
                checked={bookingKind === 'hall'}
                onChange={() => setBookingKind('hall')}
              />
              <span>
                {HALL_BOOKING_KIND_LABELS.hall} (max {HALL_BOOKING_MAX_HOURS.hall} timmar)
              </span>
            </label>
            <label className="checkbox-row">
              <input
                type="radio"
                name="booking_kind"
                checked={bookingKind === 'table'}
                onChange={() => setBookingKind('table')}
              />
              <span>
                {HALL_BOOKING_KIND_LABELS.table} (1–{HALL_BOOKING_MAX_HOURS.table} timmar)
              </span>
            </label>
          </fieldset>
          <label>
            Datum
            <select
              required
              value={selectedDate}
              onChange={(event) => {
                setSelectedDate(event.target.value);
                setStartTime('');
                setEndTime('');
              }}
            >
              <option value="" disabled>
                Välj datum
              </option>
              {dates.map((item) => (
                <option key={item.date} value={item.date}>
                  {formatHallBookingDateLabel(item)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Starttid
            <select
              required
              value={startTime}
              disabled={!selected}
              onChange={(event) => {
                const nextStart = event.target.value;
                setStartTime(nextStart);
                const nextEnds = selected
                  ? endHourOptions(selected, nextStart, maxHours)
                  : [];
                setEndTime(nextEnds.includes(endTime) ? endTime : '');
              }}
            >
              <option value="" disabled>
                {selected ? 'Välj starttid' : 'Välj datum först'}
              </option>
              {startOptions.map((hour) => (
                <option key={hour} value={hour}>
                  {hour}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sluttid
            <select
              required
              value={endTime}
              disabled={!startTime}
              onChange={(event) => setEndTime(event.target.value)}
            >
              <option value="" disabled>
                {startTime
                  ? `Välj sluttid (max ${maxHours} tim)`
                  : 'Välj starttid först'}
              </option>
              {endOptions.map((hour) => (
                <option key={hour} value={hour}>
                  {hour}
                </option>
              ))}
            </select>
          </label>
          <label>
            Förnamn
            <input name="first_name" required />
          </label>
          <label>
            Efternamn
            <input name="last_name" required />
          </label>
          <label>
            Mejladress
            <input name="email" type="email" required />
          </label>
          <label>
            Telefonnummer
            <input name="phone" type="tel" required />
          </label>
          <label>
            Antal personer
            <input name="guest_count" type="number" min={1} required />
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              name="is_member"
              checked={isMember}
              onChange={(event) => setIsMember(event.target.checked)}
            />
            <span>Jag är medlem</span>
          </label>
          {!isMember ? (
            <label>
              Medlemsreferens (minst en medlem ska vara närvarande)
              <input name="member_reference" required />
            </label>
          ) : null}
          <label>
            Övrig info
            <textarea name="details" rows={4} />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="button primary" type="submit" disabled={pending || !canSubmit}>
            {pending ? 'Skickar…' : 'Skicka förfrågan'}
          </button>
        </form>
      ) : null}
    </FormShell>
  );
}

function ContactForm() {
  const { pending, error, success, handleSubmit } = useSiteForm(FORM_SLUG_TYPES.kontakt);

  if (success) {
    return (
      <FormShell title="Tack!" intro={<p>Ditt meddelande är skickat. Vi återkommer så snart vi kan.</p>}>
        <a className="button primary" href="/">
          Till startsidan
        </a>
      </FormShell>
    );
  }

  return (
    <FormShell
      title="Kontakta oss"
      intro={<p>Skicka ett meddelande till klubben så återkommer vi.</p>}
    >
      <form
        className="site-form"
        onSubmit={(event) =>
          void handleSubmit(event, (formData) => ({
            name: formData.get('name'),
            email: formData.get('email'),
            subject: formData.get('subject'),
            message: formData.get('message'),
          }))
        }
      >
        <FormHoneypot />
        <label>
          Namn
          <input name="name" required />
        </label>
        <label>
          Mejladress
          <input name="email" type="email" required />
        </label>
        <label>
          Ämne
          <input name="subject" required />
        </label>
        <label>
          Meddelande
          <textarea name="message" rows={6} required />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button className="button primary" type="submit" disabled={pending}>
          {pending ? 'Skickar…' : 'Skicka meddelande'}
        </button>
      </form>
    </FormShell>
  );
}

export function FormPage({ slug }: FormPageProps) {
  switch (slug) {
    case 'borja-spela':
      return <TrialSignupForm />;
    case 'licens':
      return <LicenseForm />;
    case 'tavling':
      return <CompetitionForm />;
    case 'doraccess':
      return <DoorAccessForm />;
    case 'boka-hall':
      return <HallBookingForm />;
    case 'kontakt':
      return <ContactForm />;
    default:
      return null;
  }
}

export function FormPageTitle({ slug }: FormPageProps) {
  return FORM_SLUG_LABELS[slug];
}
