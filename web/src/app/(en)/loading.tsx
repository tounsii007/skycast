// Sofortiges Ladegerüst für den gesamten un-präfixierten (englischen) Baum.
//
// Bis v1.24.13 gab es in der ganzen App KEINE loading.tsx. Gemessen am 31.08.2026: die URL
// stand nach 110 ms, der Inhaltsbereich blieb danach bis zu sieben Sekunden leer. Diese
// Datei legt Next eine Suspense-Grenze um jede Seite dieses Baums und zeigt bis zum
// Eintreffen des Inhalts das Gerüst — für ALLE ~60 Ansichten mit einer Datei.
//
// Einzelne Ansichten dürfen eine eigene loading.tsx daneben legen (die tiefere gewinnt),
// wenn ihr Aufbau stark abweicht — siehe app/(en)/weather-map/loading.tsx.
export { ViewSkeleton as default } from "@/components/shell/ViewSkeleton";
