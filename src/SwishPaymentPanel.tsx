import { useState } from 'react';
import {
  CLUB_SWISH_NUMBER,
  CLUB_SWISH_NUMBER_DISPLAY,
  SWISH_MESSAGE_MAX_LENGTH,
  copyText,
} from './lib/swish';

export type SwishFeeLine = {
  label: string;
  amountSek: number;
};

type SwishPaymentPanelProps = {
  purpose: string;
  amount?: number | null;
  message: string;
  checkboxName: string;
  checkboxLabel: string;
  requireAmountField?: boolean;
  /** `after_trial` = betalning efter provträning, inte före inskick. */
  timing?: 'before_submit' | 'after_trial';
  feeBreakdown?: SwishFeeLine[];
  feeNote?: string;
  /** T.ex. "anmälan" så sista steget pekar på rätt knapp. */
  submitNoun?: string;
  onConfirmedChange?: (confirmed: boolean) => void;
};

export function SwishPaymentPanel({
  purpose,
  amount,
  message,
  checkboxName,
  checkboxLabel,
  requireAmountField = false,
  timing = 'before_submit',
  feeBreakdown,
  feeNote,
  submitNoun = 'formuläret',
  onConfirmedChange,
}: SwishPaymentPanelProps) {
  const [copiedField, setCopiedField] = useState<'number' | 'message' | null>(null);
  const afterTrial = timing === 'after_trial';

  async function handleCopy(field: 'number' | 'message', value: string) {
    const ok = await copyText(value);
    if (!ok) return;
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 2000);
  }

  return (
    <section className="swish-flow" aria-labelledby="swish-flow-title">
      <h3 id="swish-flow-title">
        {afterTrial
          ? 'Så swishar du medlems- och träningsavgiften'
          : 'Betala med Swish — och skicka sedan in'}
      </h3>
      <p className="swish-flow-lead">
        {afterTrial
          ? 'Du swishar inte nu. Om du vill fortsätta efter provträningen gör du det senast inom en vecka.'
          : `Swisha först, gå sedan tillbaka hit och skicka ${submitNoun}. Du är klar när du har skickat ${submitNoun}.`}
      </p>
      {!afterTrial ? (
        <p className="swish-flow-warning" role="status">
          Efter att du swishat: kom tillbaka hit och tryck på knappen längst ner. Då skickas{' '}
          {submitNoun} till klubben.
        </p>
      ) : null}

      <ol className="swish-flow-steps">
        <li>
          <span className="swish-step-title">Swisha till klubben</span>
          <div className="swish-copy-row">
            <strong>{CLUB_SWISH_NUMBER_DISPLAY}</strong>
            <button
              type="button"
              className="swish-copy-button"
              onClick={() => void handleCopy('number', CLUB_SWISH_NUMBER)}
            >
              {copiedField === 'number' ? 'Kopierat' : 'Kopiera nummer'}
            </button>
          </div>
          {feeBreakdown && feeBreakdown.length > 0 ? (
            <ul className="swish-fee-breakdown">
              {feeBreakdown.map((line) => (
                <li key={line.label}>
                  {line.label}: <strong>{line.amountSek.toLocaleString('sv-SE')} kr</strong>
                </li>
              ))}
            </ul>
          ) : null}
          {amount ? (
            <p className="swish-fee-total">
              Totalt att swisha: <strong>{amount.toLocaleString('sv-SE')} kr</strong>
            </p>
          ) : null}
          {!amount && feeNote ? <p className="swish-step-note">{feeNote}</p> : null}
          {!feeBreakdown?.length && amount && !afterTrial ? (
            <p className="swish-step-note">
              Belopp: <strong>{amount.toLocaleString('sv-SE')} kr</strong>
            </p>
          ) : null}
          {!afterTrial ? (
            <p className="swish-step-note">
              När betalningen är klar: gå tillbaka till den här sidan.
            </p>
          ) : null}
        </li>

        <li>
          <span className="swish-step-title">Skriv detta i Swish-meddelandet</span>
          <div className="swish-copy-row">
            <code className="swish-message-preview">{message || purpose}</code>
            <button
              type="button"
              className="swish-copy-button"
              onClick={() => void handleCopy('message', message || purpose)}
            >
              {copiedField === 'message' ? 'Kopierat' : 'Kopiera text'}
            </button>
          </div>
          <p className="swish-step-note">
            Meddelandet ska innehålla ditt namn och vad betalningen gäller. Max{' '}
            {SWISH_MESSAGE_MAX_LENGTH} tecken i Swish.
            {!message ? ' Fyll i namn ovan först.' : null}
          </p>
        </li>

        <li>
          <span className="swish-step-title">
            {afterTrial
              ? 'Bekräfta och skicka intresseanmälan'
              : 'Gå tillbaka hit och bekräfta att du swishat'}
          </span>
          {requireAmountField ? (
            <label className="swish-amount-field">
              Belopp du swishat (kr)
              <input
                name="swish_amount"
                type="number"
                min={1}
                step={1}
                required
                inputMode="numeric"
                placeholder="T.ex. 200"
              />
            </label>
          ) : null}
          <label className="checkbox-row swish-confirm-row">
            <input
              type="checkbox"
              name={checkboxName}
              required
              onChange={(event) => onConfirmedChange?.(event.target.checked)}
            />
            <span>{checkboxLabel}</span>
          </label>
          {!afterTrial ? (
            <p className="swish-step-note">
              Efter kryssrutan: tryck på knappen längst ner så att {submitNoun} skickas till
              klubben.
            </p>
          ) : null}
        </li>
      </ol>
    </section>
  );
}
