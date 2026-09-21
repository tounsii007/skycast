"use client";

/**
 * DIE ORTSZEIT IM HERO, LAUFEND.
 *
 * Auf der Ortsseite stand hier bis zum 21.09.2026 gar keine Uhr, sondern der Zeitstempel der
 * Vorhersage (`current.time`, auf die Stunde gerundet) — serverseitig gerendert und bis zu
 * dreissig Minuten zwischengespeichert. Wer die Seite um 08:47 oeffnete, las "08:00" und blieb
 * dabei. Die Uebersicht tickte zwar, aber ab dem Einhaengen statt ab der vollen Minute.
 *
 * Diese Insel zeigt die echte Uhrzeit IN DER ZEITZONE DES ORTES und springt genau zur
 * Minutengrenze um (siehe useMinuteClock). Bis zum Einhaengen steht der Text, den der Server
 * gerendert hat — so stimmt der erste Anstrich mit dem HTML ueberein, und der Wechsel auf die
 * echte Zeit ist ein einziger Textaustausch ohne Layoutsprung.
 *
 * NUR SERIALISIERBARE PROPS. Die Ortsseite ist eine Serverkomponente, und eine Funktion als
 * Prop ueber diese Grenze wirft die ganze Seite (mit Status 200 — siehe die Erinnerung
 * "HTTP 200 beweist nichts"). Deshalb kommt das Format als Liste von Teilen: Intl-Optionen
 * oder fester Text, beides reine Daten.
 */
import { useMinuteClock } from "@/lib/use-minute-clock";
import { fmtZoned } from "@/lib/units";

export type ClockPart = { opts: Intl.DateTimeFormatOptions } | { text: string };

interface Props {
  /** IANA-Zeitzone des Ortes ("Europe/Berlin"). */
  timeZone?: string;
  /** BCP-47-Sprachkennung fuer das Format ("de-DE"). */
  tag: string;
  /** Das Format in Teilen — z. B. Datum, " · ", Uhrzeit, " Ortszeit". */
  parts: ClockPart[];
  /** Was der Server gerendert hat; steht bis zum Einhaengen. */
  initial: string;
}

export function LiveClock({ timeZone, tag, parts, initial }: Props) {
  const now = useMinuteClock();
  if (now == null) return <span suppressHydrationWarning>{initial}</span>;

  const iso = new Date(now).toISOString();
  const text = parts.map((p) => ("text" in p ? p.text : fmtZoned(iso, tag, p.opts, timeZone))).join("");
  return (
    <time dateTime={iso} suppressHydrationWarning>
      {text}
    </time>
  );
}
