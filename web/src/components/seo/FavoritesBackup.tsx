"use client";

import { Download, Upload } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent } from "react";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { downloadFile } from "@/lib/download-file";
import { MAX_FAVORITES_BACKUP_BYTES, readFavoritesBackup, writeFavoritesBackup } from "@/lib/favorites-backup";

const labels: Record<string, readonly [string, string, string, string]> = {
  en: ["Import favourites", "Export favourites", "Favourites imported.", "The favourites file could not be processed."],
  "en-US": ["Import favorites", "Export favorites", "Favorites imported.", "The favorites file could not be processed."],
  de: ["Favoriten importieren", "Favoriten exportieren", "Favoriten importiert.", "Die Favoritendatei konnte nicht verarbeitet werden."],
  fr: ["Importer les favoris", "Exporter les favoris", "Favoris importés.", "Impossible de traiter le fichier de favoris."],
  es: ["Importar favoritos", "Exportar favoritos", "Favoritos importados.", "No se pudo procesar el archivo de favoritos."],
  it: ["Importa preferiti", "Esporta preferiti", "Preferiti importati.", "Impossibile elaborare il file dei preferiti."],
  pt: ["Importar favoritos", "Exportar favoritos", "Favoritos importados.", "Não foi possível processar o ficheiro de favoritos."],
  nl: ["Favorieten importeren", "Favorieten exporteren", "Favorieten geïmporteerd.", "Het favorietenbestand kon niet worden verwerkt."],
  pl: ["Importuj ulubione", "Eksportuj ulubione", "Zaimportowano ulubione.", "Nie udało się przetworzyć pliku z ulubionymi."],
  ru: ["Импортировать избранное", "Экспортировать избранное", "Избранное импортировано.", "Не удалось обработать файл избранного."],
  uk: ["Імпортувати обране", "Експортувати обране", "Обране імпортовано.", "Не вдалося обробити файл обраного."],
  ro: ["Importă favoritele", "Exportă favoritele", "Favoritele au fost importate.", "Fișierul cu favorite nu a putut fi procesat."],
  el: ["Εισαγωγή αγαπημένων", "Εξαγωγή αγαπημένων", "Τα αγαπημένα εισήχθησαν.", "Δεν ήταν δυνατή η επεξεργασία του αρχείου αγαπημένων."],
  cs: ["Importovat oblíbené", "Exportovat oblíbené", "Oblíbené položky byly importovány.", "Soubor s oblíbenými položkami se nepodařilo zpracovat."],
  sk: ["Importovať obľúbené", "Exportovať obľúbené", "Obľúbené položky boli importované.", "Súbor s obľúbenými položkami sa nepodarilo spracovať."],
  hu: ["Kedvencek importálása", "Kedvencek exportálása", "A kedvencek importálva.", "A kedvencek fájlja nem dolgozható fel."],
  sv: ["Importera favoriter", "Exportera favoriter", "Favoriterna har importerats.", "Det gick inte att läsa in favoritfilen."],
  da: ["Importér favoritter", "Eksportér favoritter", "Favoritterne er importeret.", "Favoritfilen kunne ikke behandles."],
  fi: ["Tuo suosikit", "Vie suosikit", "Suosikit on tuotu.", "Suosikkitiedostoa ei voitu käsitellä."],
  nb: ["Importer favoritter", "Eksporter favoritter", "Favorittene er importert.", "Favorittfilen kunne ikke behandles."],
  bg: ["Импортиране на любими", "Експортиране на любими", "Любимите са импортирани.", "Файлът с любими не можа да бъде обработен."],
  hr: ["Uvezi favorite", "Izvezi favorite", "Favoriti su uvezeni.", "Datoteku favorita nije moguće obraditi."],
  lv: ["Importēt izlasi", "Eksportēt izlasi", "Izlase importēta.", "Izlases failu neizdevās apstrādāt."],
  et: ["Impordi lemmikud", "Ekspordi lemmikud", "Lemmikud on imporditud.", "Lemmikute faili ei õnnestunud töödelda."],
  ca: ["Importa els preferits", "Exporta els preferits", "S’han importat els preferits.", "No s’ha pogut processar el fitxer de preferits."],
  is: ["Flytja inn uppáhaldsstaði", "Flytja út uppáhaldsstaði", "Uppáhaldsstaðir voru fluttir inn.", "Ekki tókst að vinna úr skránni."],
  tr: ["Favorileri içe aktar", "Favorileri dışa aktar", "Favoriler içe aktarıldı.", "Favoriler dosyası işlenemedi."],
  ar: ["استيراد المفضلة", "تصدير المفضلة", "تم استيراد المفضلة.", "تعذرت معالجة ملف المفضلة."],
  sl: ["Uvozi priljubljene", "Izvozi priljubljene", "Priljubljeni kraji so uvoženi.", "Datoteke s priljubljenimi ni bilo mogoče obdelati."],
  lt: ["Importuoti mėgstamas vietas", "Eksportuoti mėgstamas vietas", "Mėgstamos vietos importuotos.", "Nepavyko apdoroti mėgstamų vietų failo."],
  fa: ["وارد کردن علاقه‌مندی‌ها", "خروجی گرفتن از علاقه‌مندی‌ها", "علاقه‌مندی‌ها وارد شدند.", "فایل علاقه‌مندی‌ها پردازش نشد."],
  ja: ["お気に入りを読み込む", "お気に入りを書き出す", "お気に入りを読み込みました。", "お気に入りファイルを処理できませんでした。"],
  zh: ["导入收藏", "导出收藏", "已导入收藏。", "无法处理收藏文件。"],
  ko: ["즐겨찾기 가져오기", "즐겨찾기 내보내기", "즐겨찾기를 가져왔습니다.", "즐겨찾기 파일을 처리할 수 없습니다."],
  vi: ["Nhập địa điểm yêu thích", "Xuất địa điểm yêu thích", "Đã nhập các địa điểm yêu thích.", "Không thể xử lý tệp địa điểm yêu thích."],
};

export function FavoritesBackup() {
  const { code } = useLocale();
  const { favorites, importFavorites } = useLocation();
  const [importLabel, exportLabel, successLabel, errorLabel] = labels[code] ?? labels.en;
  const picker = useRef<HTMLInputElement>(null);
  const statusId = useId();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"success" | "error" | null>(null);

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setBusy(true);
    setResult(null);
    try {
      if (file.size > MAX_FAVORITES_BACKUP_BYTES) throw new Error("Favorites file is too large");
      importFavorites(readFavoritesBackup(await file.text()));
      setResult("success");
    } catch {
      setResult("error");
    } finally {
      setBusy(false);
    }
  }

  function exportFile() {
    setResult(null);
    try {
      downloadFile(writeFavoritesBackup(favorites), "application/json;charset=utf-8", "weathervio-favorites.json");
    } catch {
      setResult("error");
    }
  }

  return (
    <div className="mt-3">
      <input ref={picker} type="file" accept=".json,application/json" hidden onChange={importFile} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="chip-icon min-h-11 disabled:opacity-50" disabled={busy}
          aria-describedby={result ? statusId : undefined} onClick={() => picker.current?.click()}>
          <Upload className="size-4" aria-hidden="true" />{importLabel}
        </button>
        {favorites.length > 0 && (
          <button type="button" className="chip-icon min-h-11" onClick={exportFile}>
            <Download className="size-4" aria-hidden="true" />{exportLabel}
          </button>
        )}
      </div>
      {result && <p id={statusId} role={result === "success" ? "status" : "alert"} className="mt-2 text-sm text-ink-soft">
        {result === "success" ? successLabel : errorLabel}
      </p>}
    </div>
  );
}
