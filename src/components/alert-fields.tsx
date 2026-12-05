import { Field, SelectField, TextArea } from "@/components/fields";
import { ALERT_CHANNELS, ALERT_STATUSES } from "@/lib/constants";
import { labelize } from "@/lib/labels";

export function AlertFields({
  values,
  withStatus,
  idPrefix = "",
}: {
  values?: {
    merchant?: string;
    amountCents?: number;
    channel?: string;
    receivedOn?: string;
    bankName?: string;
    cardLabel?: string;
    lastFour?: string;
    referenceCode?: string;
    notes?: string;
    status?: string;
  };
  withStatus?: boolean;
  idPrefix?: string;
}) {
  const id = (name: string) => (idPrefix ? `${idPrefix}-${name}` : name);
  return (
    <>
      <Field label="Merchant" name="merchant" id={id("merchant")} required defaultValue={values?.merchant} hint="The name printed on the alert you already received." />
      <Field label="Amount in cents" name="amountCents" id={id("amountCents")} type="number" min={1} required defaultValue={values?.amountCents} hint="8640 means 86.40 dollars." />
      <SelectField label="Channel" name="channel" id={id("channel")} defaultValue={values?.channel ?? "SMS"} hint="How the bank already reached you.">
        {ALERT_CHANNELS.map((channel) => (
          <option key={channel} value={channel}>
            {labelize(channel)}
          </option>
        ))}
      </SelectField>
      <Field label="Received on" name="receivedOn" id={id("receivedOn")} type="date" required defaultValue={values?.receivedOn} />
      <Field label="Bank" name="bankName" id={id("bankName")} required defaultValue={values?.bankName} />
      <Field label="Card label" name="cardLabel" id={id("cardLabel")} required defaultValue={values?.cardLabel} hint="A nickname such as everyday debit. Not the card number." />
      <Field label="Last four" name="lastFour" id={id("lastFour")} inputMode="numeric" maxLength={4} defaultValue={values?.lastFour} hint="Optional. Four digits only." />
      <Field label="Bank reference" name="referenceCode" id={id("referenceCode")} defaultValue={values?.referenceCode} hint="The reference already printed on the alert." />
      {withStatus ? (
        <SelectField label="Status" name="status" id={id("status")} defaultValue={values?.status ?? "LOGGED"}>
          {ALERT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {labelize(status)}
            </option>
          ))}
        </SelectField>
      ) : null}
      <TextArea label="Notes" name="notes" id={id("notes")} defaultValue={values?.notes} hint="What you want to remember. Do not paste a full card number." />
    </>
  );
}
