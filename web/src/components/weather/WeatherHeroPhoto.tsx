"use client";

/**
 * DAS FOTO IM HERO — die einzige Client-Insel des Hero.
 *
 * Sie ist client, weil sie zwei Dinge braucht, die es serverseitig nicht gibt: den Fehlerfall
 * (§38, "keine Broken-Image Icons") und das Einblenden (§38). Alles andere am Hero — Verlauf,
 * Schutzverlauf, Text, Glas — bleibt serverseitig, damit der LCP-Text ohne Hydration steht.
 *
 * KEIN LAYOUT-SPRUNG (§37). Das Bild liegt `absolute inset-0` in einem Rahmen, dessen Hoehe der
 * Hero selbst setzt — es kann die Seite also gar nicht bewegen, egal wann es kommt oder ob es
 * kommt. Darunter liegt bereits der Wetterverlauf; das Bild blendet darueber ein, und wenn es
 * scheitert, bleibt schlicht der Verlauf stehen.
 *
 * DAS EINBLENDEN HAENGT NICHT AN DER HYDRATION, und das ist der Punkt, an dem ein erster
 * Entwurf dieser Datei falsch war. Steht die Deckkraft anfangs auf 0 und wird erst durch einen
 * React-Zustand auf 1 gesetzt, dann ist ein Bild, das VOR der Hydration fertig geladen ist —
 * also genau der Normalfall beim vorrangigen LCP-Bild —, so lange unsichtbar, bis das
 * Client-Bundel laeuft. Das verschlechtert exakt die Messgroesse, die §35 schuetzen soll.
 *
 * Deshalb:
 *   - Das VORRANGIGE Hero-Bild blendet gar nicht ein. Es steht von der ersten gerenderten
 *     Zeile an auf voller Deckkraft und erscheint, sobald der Browser Daten hat. Verloren geht
 *     ein 400-ms-Effekt; gewonnen ist, dass der LCP nicht an JavaScript haengt.
 *   - Alle anderen blenden ein, und auch die pruefen beim Einhaengen `img.complete` — war das
 *     Bild vor der Hydration da, wird es sofort sichtbar statt eingeblendet.
 *
 * KEIN next/image. Dieses Projekt benutzt es nirgends (kein `images`-Block in next.config), und
 * der Optimierer waere hier auch das falsche Werkzeug: die Breitenvarianten rechnet der
 * Anbieter (lib/images/variants), ausgeliefert wird durch den eigenen Proxy, und eine zweite
 * Optimierungsstufe im Node-Prozess waere CPU auf dem Renderpfad fuer ein passendes Bild.
 */
import { useCallback, useEffect, useRef, useState } from "react";

interface Props {
  src: string;
  srcSet: string;
  sizes: string;
  /** "50% 42%" — damit eine Landmarke nicht abgeschnitten wird (§4). */
  objectPosition: string;
  /** CSS-`filter` des Wetterthemas (§21). */
  filter: string;
  /**
   * Der ALT-Text. §39: "View of Marburg, Germany", nicht "weather background image123".
   * Leer heisst DEKORATIV — dann traegt das Bild `alt=""` und faellt aus dem Screenreader,
   * was richtig ist, solange der Ort im Text daneben steht.
   */
  alt: string;
  /** Ist der Hero oberhalb des Falzes? Dann laedt das Bild mit Vorrang UND ohne Einblenden. */
  priority?: boolean;
}

/** Wie lange ein sichtbares Hero-Foto laden darf, bevor Verlauf + kein Nachweis gilt. */
const LOAD_TIMEOUT_MS = 8_000;

export function WeatherHeroPhoto({ src, srcSet, sizes, objectPosition, filter, alt, priority = false }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  // Das vorrangige Bild startet sichtbar (siehe Docblock). Alle anderen starten verborgen und
  // blenden ein.
  const [shown, setShown] = useState(priority);
  const [failed, setFailed] = useState(false);
  // `loaded` ist NICHT `shown`: das vorrangige Bild ist ab dem ersten Anstrich sichtbar,
  // aber erst `loaded` (onLoad bzw. complete-Pruefung) beweist, dass es wirklich da ist.
  // Erst dann darf der Fotonachweis erscheinen — vorher stand er auch ueber einem Bild,
  // das nie ankam. Der Nachweis selbst steht serverseitig im Hero (WeatherHero rendert ihn
  // mit `data-hero-credit`, anfangs opacity-0, damit sein Platz reserviert bleibt und
  // nichts springt); diese Client-Insel schaltet ihn ueber den gemeinsamen Hero-Rahmen.
  const [loaded, setLoaded] = useState(false);
  // Der Nachweis-Knoten, beim Einhaengen festgehalten: nach einem Fehler rendert diese
  // Komponente `null`, das <img> ist weg und ueber `closest` waere nichts mehr zu finden.
  const creditRef = useRef<HTMLElement | null>(null); 

  // War das Bild schon fertig, bevor React es uebernommen hat, feuert `onLoad` nicht mehr —
  // dann waere es ohne diese Pruefung dauerhaft unsichtbar (und der Nachweis bliebe weg).
  useEffect(() => {
    const img = ref.current;
    if (!img) return;
    creditRef.current = img.closest("[data-weather-hero]")?.querySelector<HTMLElement>("[data-hero-credit]") ?? null;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        setShown(true);
        setLoaded(true);
      } else setFailed(true);
    }
  }, []);

  // Timeout: haengt das Laden (langsamer Proxy, toter Anbieter), gilt nach ~8 s dasselbe
  // wie beim Fehler — kein Bild, kein Nachweis, der Verlauf bleibt. Die Uhr startet erst,
  // wenn das Bild sichtbar ist: ein lazy Bild unterhalb des Falzes laedt absichtlich noch
  // nicht und darf nicht fuer sein Warten bestraft werden. Ohne IntersectionObserver
  // (aeltere Browser, Tests) startet sie sofort.
  useEffect(() => {
    if (loaded || failed) return;
    const img = ref.current;
    if (!img) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      timer ??= setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS);
    };
    if (priority || typeof IntersectionObserver === "undefined") {
      start();
      return () => clearTimeout(timer);
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        start();
        io.disconnect();
      }
    });
    io.observe(img);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [loaded, failed, priority]);

  // Nachweis an den Bildzustand koppeln: sichtbar erst nach `loaded`, bei Fehler/Timeout
  // ganz weg (display:none — auch aus dem Screenreader, denn es gibt kein Bild mehr, auf
  // das er sich beziehen koennte).
  useEffect(() => {
    const credit = creditRef.current;
    if (!credit) return;
    if (failed) credit.style.display = "none";
    else if (loaded) credit.style.opacity = "1";
  }, [loaded, failed]);

  const onLoad = useCallback(() => {
    setShown(true);
    setLoaded(true);
  }, []);
  const onError = useCallback(() => setFailed(true), []); 

  // Gescheitert: gar nichts rendern. Der Wetterverlauf darunter ist die fertige Flaeche, und
  // ein leeres <img> waere in manchen Browsern ein Rahmen mit Bruchsymbol.
  if (failed) return null;

  return (
    /* Kein next/image, mit Absicht: die Breitenvarianten rechnet der Anbieter
       (lib/images/variants), ausgeliefert wird durch den eigenen Proxy, und dieses Projekt
       hat keinen `images`-Block in next.config. Siehe den Docblock oben. */
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      // Dekorative Bilder gehoeren nicht in den Screenreader; ein benannter Ort schon.
      aria-hidden={alt ? undefined : true}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      onLoad={onLoad}
      onError={onError}
      data-hero-loaded={loaded || undefined}
      className="absolute inset-0 size-full object-cover motion-safe:transition-opacity motion-safe:duration-500"
      style={{ objectPosition, filter, opacity: shown ? 1 : 0 }}
    />
  );
}
