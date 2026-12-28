// GREEK NAMES FOR GREEK PLACES — one language, one country, and the reason the whole Greek
// campaign has to start here.
//
// ── THE DEFECT, MEASURED IN THIS REPO ──────────────────────────────────────────────────────
//
// scripts/audit-city-exonyms.mjs states the rule this file exists to satisfy: a city missing
// from the exonym tables "prints its Latin name inside otherwise fully localized copy on every
// one of its ~15 vertical pages per language". That audit walked the world's top 600 places,
// so it never reached Greece's own towns — Πάτρα is the 3rd city of Greece and the ~1500th of
// the world.
//
// Run over the 200 Greek rows of lib/outlook-cities on 06.10.2026, localizedCity(name, "el",
// "GR") returned the LATIN spelling for 195 of them. Five resolved: Αθήνα and Θεσσαλονίκη from
// the base table, Ρόδος, Κέρκυρα and Μύκονος because they are holiday destinations. Everything
// else — the 3rd, 4th, 5th and 6th cities of the country among them — went out as:
//
//     /el/weather/greece/patra        H1, <title>, breadcrumb JSON-LD:  "Pátra"
//     /el/pollen/greece/larisa        …                                 "Lárisa"
//     /el/air-quality/greece/ioannina …                                 "Ioánnina"
//
// A Greek reader does not type "Pátra". They type «καιρός πάτρα», and that page carries the
// string «Πάτρα» exactly nowhere — not in the title, not in the H1, not in the structured data,
// not in the breadcrumb. No amount of better Greek prose underneath can fix a page whose
// subject is spelled in the wrong alphabet, which is why this table comes before el-city-facts
// and el-city-copy and not after them.
//
// ── WHY A TABLE OF ITS OWN ─────────────────────────────────────────────────────────────────
//
// Same shape and same merge as MENA_EXONYMS (place-mena-exonyms), for the same reason: it is
// ONE language's column over a list of places that share a country, not a world-wide row per
// city. Merged FILL-ONLY and LAST, so any spelling the curated tables or a native review
// already set wins and this can only ever fill a hole. Athens, Thessaloniki, Rhodes, Corfu and
// Mykonos are therefore absent from the list below: they already have theirs.
//
// Nothing here touches the other 33 languages. The value type is `{ el: string }` and the merge
// writes `el` only, so /de/weather/greece/patra, /fr/…, /en/… keep the spelling they have had.
// That is the brief, and it is enforced by a type, not by care.
//
// ── THE SLUG DOES NOT MOVE ─────────────────────────────────────────────────────────────────
//
// The URL stays `/el/weather/greece/patra`. Slugs are ASCII by design (lib/slug), the canonical
// is verified against the live store (city-canonical), and a Greek-lettered URL would break
// every inbound link for the sake of characters no one types into an address bar. What changes
// is the NAME the page prints — which is the thing a searcher matches and Google indexes.
//
// ── HOW THE SPELLINGS WERE CHOSEN ──────────────────────────────────────────────────────────
//
// The key is the EXACT Latin spelling the place store emits (GeoNames cities500 romanisation,
// accents and all: "Khalándrion", "Thívai", "Argostólion"), because that is the string
// localizedCity() is handed. The value is the name as GREECE WRITES IT TODAY — demotic and
// monotonic, i.e. the form on a road sign, in the municipality's own name and in a Greek
// weather bulletin:
//
//   Thívai        → Θήβα          not Θήβαι     (katharevousa plural, dead since 1976)
//   Irákleion     → Ηράκλειο      not Ηράκλειον (the -ν is katharevousa)
//   Argostólion   → Αργοστόλι
//   Khalándrion   → Χαλάνδρι
//   Kamaterón     → Καματερό
//   Moskháton     → Μοσχάτο
//   Ermoúpolis    → Ερμούπολη     the -ις is katharevousa; the town is Ερμούπολη
//   Zográfos      → Ζωγράφου      the place really is the genitive — Δήμος Ζωγράφου
//   Néon Karlovásion → Νέο Καρλόβασι
//
// Two romanisations of the same Greek name appear in the store and both are kept, because both
// are keys the store can hand in: "Irákleion" (Crete) and "Irákleio" (the Attica suburb) are
// BOTH Ηράκλειο, which is not a collision but the plain truth — Greece has two towns of that
// name and spells them identically.
//
// ── THE ONE NAME THAT NEEDED A COUNTRY GATE ────────────────────────────────────────────────
//
// A cross of the store's 38,509 rows found exactly one Greek name that also exists elsewhere:
// Sparta (GR, and Sparta in Guyana). CITY_LOOKUP is keyed by NAME, so without a gate the
// Guyanese town would wear Σπάρτη on the Greek pages. `EXONYM_CC.Sparta = "GR"` in place-i18n
// closes it, and the Guyanese page falls back to Latin — the right failure, per the note on
// that map.
export const GREEK_EXONYMS: Record<string, { el: string }> = {
  // ── Αττική: Αθήνα, Πειραιάς και τα προάστια ──────────────────────────────────────────────
  "Piraeus": { el: "Πειραιάς" },
  "Peristéri": { el: "Περιστέρι" },
  "Kallithéa": { el: "Καλλιθέα" },
  "Acharnés": { el: "Αχαρνές" },
  "Níkaia": { el: "Νίκαια" },
  "Glyfáda": { el: "Γλυφάδα" },
  "Ílion": { el: "Ίλιον" },
  "Ilioúpoli": { el: "Ηλιούπολη" },
  "Keratsíni": { el: "Κερατσίνι" },
  "Khalándrion": { el: "Χαλάνδρι" },
  "Néa Smýrni": { el: "Νέα Σμύρνη" },
  "Maroúsi": { el: "Μαρούσι" },
  "Agios Dimitrios": { el: "Άγιος Δημήτριος" },
  "Zográfos": { el: "Ζωγράφου" },
  "Aigáleo": { el: "Αιγάλεω" },
  "Néa Ionía": { el: "Νέα Ιωνία" },
  "Palaió Fáliro": { el: "Παλαιό Φάληρο" },
  "Korydallós": { el: "Κορυδαλλός" },
  "Výronas": { el: "Βύρωνας" },
  "Agía Paraskeví": { el: "Αγία Παρασκευή" },
  "Galátsi": { el: "Γαλάτσι" },
  "Petroúpolis": { el: "Πετρούπολη" },
  "Irákleio": { el: "Ηράκλειο" },
  "Fylí": { el: "Φυλή" },
  "Kifisiá": { el: "Κηφισιά" },
  "Chaïdári": { el: "Χαϊδάρι" },
  "Álimos": { el: "Άλιμος" },
  "Ágioi Anárgyroi": { el: "Άγιοι Ανάργυροι" },
  "Argyroúpoli": { el: "Αργυρούπολη" },
  "Áno Liósia": { el: "Άνω Λιόσια" },
  "Cholargós": { el: "Χολαργός" },
  "Vrilissia": { el: "Βριλήσσια" },
  "Asprópyrgos": { el: "Ασπρόπυργος" },
  "Gérakas": { el: "Γέρακας" },
  "Metamórfosi": { el: "Μεταμόρφωση" },
  "Kamaterón": { el: "Καματερό" },
  "Voúla": { el: "Βούλα" },
  "Agía Varvára": { el: "Αγία Βαρβάρα" },
  "Kaisarianí": { el: "Καισαριανή" },
  "Néa Filadélfeia": { el: "Νέα Φιλαδέλφεια" },
  "Moskháton": { el: "Μοσχάτο" },
  "Pérama": { el: "Πέραμα" },
  "Salamína": { el: "Σαλαμίνα" },
  "Elefsína": { el: "Ελευσίνα" },
  "Mégara": { el: "Μέγαρα" },
  "Dhafní": { el: "Δάφνη" },
  "Melíssia": { el: "Μελίσσια" },
  "Artémida": { el: "Αρτέμιδα" },
  "Péfki": { el: "Πεύκη" },
  "Koropí": { el: "Κορωπί" },
  "Néa Erythraía": { el: "Νέα Ερυθραία" },
  "Néa Mákri": { el: "Νέα Μάκρη" },
  "Vári": { el: "Βάρη" },
  "Ellinikó": { el: "Ελληνικό" },
  "Agios Ioannis Rentis": { el: "Άγιος Ιωάννης Ρέντης" },
  "Távros": { el: "Ταύρος" },
  "Pallíni": { el: "Παλλήνη" },
  "Paianía": { el: "Παιανία" },
  "Keratéa": { el: "Κερατέα" },
  "Kalývia Thorikoú": { el: "Καλύβια Θορικού" },
  "Papágou": { el: "Παπάγου" },
  "Drapetsóna": { el: "Δραπετσώνα" },
  "Rafína": { el: "Ραφήνα" },
  "Mándra": { el: "Μάνδρα" },
  "Néo Psychikó": { el: "Νέο Ψυχικό" },
  "Limín Mesoyaías": { el: "Λιμήν Μεσογαίας" },
  "Zefyri": { el: "Ζεφύρι" },
  "Ágios Stéfanos": { el: "Άγιος Στέφανος" },
  "Néa Chalkidóna": { el: "Νέα Χαλκηδόνα" },
  "Lykóvrysi": { el: "Λυκόβρυση" },
  "Psychikó": { el: "Ψυχικό" },
  "Markópoulo": { el: "Μαρκόπουλο" },
  "Spáta": { el: "Σπάτα" },
  "Drosiá": { el: "Δροσιά" },
  "Pikérmi": { el: "Πικέρμι" },
  "Filothéi": { el: "Φιλοθέη" },

  // ── Κεντρική Μακεδονία: Θεσσαλονίκη και η περιφέρειά της ─────────────────────────────────
  "Kalamariá": { el: "Καλαμαριά" },
  "Évosmos": { el: "Εύοσμος" },
  "Stavroúpoli": { el: "Σταυρούπολη" },
  "Sykiés": { el: "Συκιές" },
  "Políchni": { el: "Πολίχνη" },
  "Lagkadás": { el: "Λαγκαδάς" },
  "Pylaía": { el: "Πυλαία" },
  "Neapoli": { el: "Νεάπολη" },
  "Chalkidóna": { el: "Χαλκηδόνα" },
  "Oraiókastro": { el: "Ωραιόκαστρο" },
  "Peraía": { el: "Περαία" },
  "Chortiátis": { el: "Χορτιάτης" },
  "Panórama": { el: "Πανόραμα" },
  "Efkarpía": { el: "Ευκαρπία" },
  "Thérmi": { el: "Θέρμη" },
  "Meneméni": { el: "Μενεμένη" },
  "Péfka": { el: "Πεύκα" },
  "Ágios Athanásios": { el: "Άγιος Αθανάσιος" },
  "Diavatá": { el: "Διαβατά" },
  "Néa Michanióna": { el: "Νέα Μηχανιώνα" },
  "Vasiliká": { el: "Βασιλικά" },
  "Síndos": { el: "Σίνδος" },
  "Epanomí": { el: "Επανομή" },
  "Chalástra": { el: "Χαλάστρα" },
  "Koufália": { el: "Κουφάλια" },
  "Néa Kallikráteia": { el: "Νέα Καλλικράτεια" },
  "Néa Moudhaniá": { el: "Νέα Μουδανιά" },
  "Polýgyros": { el: "Πολύγυρος" },
  "Kateríni": { el: "Κατερίνη" },
  "Véroia": { el: "Βέροια" },
  "Giannitsá": { el: "Γιαννιτσά" },
  "Kilkís": { el: "Κιλκίς" },
  "Náousa": { el: "Νάουσα" },
  "Édessa": { el: "Έδεσσα" },
  "Alexándreia": { el: "Αλεξάνδρεια" },
  "Sérres": { el: "Σέρρες" },
  "Díon": { el: "Δίον" },
  "Platý": { el: "Πλατύ" },

  // ── Ανατολική Μακεδονία και Θράκη ────────────────────────────────────────────────────────
  "Kavála": { el: "Καβάλα" },
  "Dráma": { el: "Δράμα" },
  "Xánthi": { el: "Ξάνθη" },
  "Komotiní": { el: "Κομοτηνή" },
  "Alexandroupoli": { el: "Αλεξανδρούπολη" },
  "Orestiáda": { el: "Ορεστιάδα" },
  "Didymóteicho": { el: "Διδυμότειχο" },
  "Chrysoúpolis": { el: "Χρυσούπολη" },
  "Arrianá": { el: "Αρριανά" },
  "Eleftherés": { el: "Ελευθερές" },

  // ── Δυτική Μακεδονία ─────────────────────────────────────────────────────────────────────
  "Kozáni": { el: "Κοζάνη" },
  "Ptolemaḯda": { el: "Πτολεμαΐδα" },
  "Flórina": { el: "Φλώρινα" },
  "Kastoria": { el: "Καστοριά" },
  "Grevená": { el: "Γρεβενά" },
  "Argos Orestiko": { el: "Άργος Ορεστικό" },

  // ── Θεσσαλία ─────────────────────────────────────────────────────────────────────────────
  "Lárisa": { el: "Λάρισα" },
  "Volos": { el: "Βόλος" },
  "Tríkala": { el: "Τρίκαλα" },
  "Kardítsa": { el: "Καρδίτσα" },
  "Giánnouli": { el: "Γιάννουλη" },
  "Týrnavos": { el: "Τύρναβος" },
  "Fársala": { el: "Φάρσαλα" },
  "Almyrós": { el: "Αλμυρός" },
  "Kalampáka": { el: "Καλαμπάκα" },

  // ── Ήπειρος ──────────────────────────────────────────────────────────────────────────────
  "Ioánnina": { el: "Ιωάννινα" },
  "Árta": { el: "Άρτα" },
  "Préveza": { el: "Πρέβεζα" },
  "Igoumenítsa": { el: "Ηγουμενίτσα" },
  "Párga": { el: "Πάργα" },
  "Anatolí": { el: "Ανατολή" },

  // ── Στερεά Ελλάδα ────────────────────────────────────────────────────────────────────────
  "Chalkída": { el: "Χαλκίδα" },
  "Lamía": { el: "Λαμία" },
  "Thívai": { el: "Θήβα" },
  "Livadeiá": { el: "Λιβαδειά" },
  "Orchomenós": { el: "Ορχομενός" },
  "Makrakómi": { el: "Μακρακώμη" },
  "Néa Artáki": { el: "Νέα Αρτάκη" },

  // ── Δυτική Ελλάδα ────────────────────────────────────────────────────────────────────────
  "Pátra": { el: "Πάτρα" },
  "Agrínio": { el: "Αγρίνιο" },
  "Pýrgos": { el: "Πύργος" },
  "Aígio": { el: "Αίγιο" },
  "Amaliáda": { el: "Αμαλιάδα" },
  "Mesolóngi": { el: "Μεσολόγγι" },
  "Náfpaktos": { el: "Ναύπακτος" },
  "Río": { el: "Ρίο" },
  "Gastoúni": { el: "Γαστούνη" },
  "Archaía Olympía": { el: "Αρχαία Ολυμπία" },
  "Paralía": { el: "Παραλία" },

  // ── Πελοπόννησος ─────────────────────────────────────────────────────────────────────────
  "Kalamata": { el: "Καλαμάτα" },
  "Kórinthos": { el: "Κόρινθος" },
  "Trípoli": { el: "Τρίπολη" },
  "Árgos": { el: "Άργος" },
  "Náfplio": { el: "Ναύπλιο" },
  "Sparta": { el: "Σπάρτη" },
  "Loutráki": { el: "Λουτράκι" },
  "Kiáto": { el: "Κιάτο" },

  // ── Κρήτη ────────────────────────────────────────────────────────────────────────────────
  "Irákleion": { el: "Ηράκλειο" },
  "Chaniá": { el: "Χανιά" },
  "Rethymno": { el: "Ρέθυμνο" },
  "Ágios Nikólaos": { el: "Άγιος Νικόλαος" },
  "Ierápetra": { el: "Ιεράπετρα" },
  "Sitia": { el: "Σητεία" },
  "Néa Alikarnassós": { el: "Νέα Αλικαρνασσός" },
  "Gázi": { el: "Γάζι" },
  "Arkalochóri": { el: "Αρκαλοχώρι" },

  // ── Νησιά Αιγαίου ────────────────────────────────────────────────────────────────────────
  "Mytilene": { el: "Μυτιλήνη" },
  "Chios": { el: "Χίος" },
  "Kos": { el: "Κως" },
  "Kálymnos": { el: "Κάλυμνος" },
  "Karpathos": { el: "Κάρπαθος" },
  "Ialysós": { el: "Ιαλυσός" },
  "Archángelos": { el: "Αρχάγγελος" },
  "Ermoúpolis": { el: "Ερμούπολη" },
  "Kalloní": { el: "Καλλονή" },
  "Néon Karlovásion": { el: "Νέο Καρλόβασι" },
  "Pythagóreio": { el: "Πυθαγόρειο" },

  // ── Ιόνια νησιά ──────────────────────────────────────────────────────────────────────────
  "Zakynthos": { el: "Ζάκυνθος" },
  "Lefkáda": { el: "Λευκάδα" },
  "Argostólion": { el: "Αργοστόλι" },

  // ── ΧΑΡΓΗ 1: ΤΑ ΝΗΣΙΑ ─────────────────────────────────────────────────────────────────────
  //
  // Οι έδρες των νησιωτικών δήμων. Κάθε όνομα μπαίνει ΔΥΟ ΦΟΡΕΣ, με και χωρίς τόνο στη λατινική
  // γραφή: το registerSpellings κάνει μόνο lowercase και ΔΕΝ διπλώνει τόνους, άρα το κλειδί
  // πρέπει να πετύχει ακριβώς τη γραφή που κρατάει ο Ορτσσπεϊχερ — και αυτή δεν είναι ελέγξιμη
  // από εδώ (ο proxy απαγορεύει τη ζωντανή σελίδα, ο δείκτης του GeoNames δεν είναι στο repo).
  // Δύο κλειδιά με την ίδια τιμή δεν κοστίζουν τίποτε· ένα λάθος κλειδί θα άφηνε το όνομα
  // λατινικό, που είναι ακριβώς το σφάλμα της v1.38.70.
  //
  // Η ΣΑΝΤΟΡΙΝΗ ΚΑΙ Η ΘΗΡΑ ΕΙΝΑΙ ΔΥΟ ΟΝΟΜΑΤΑ, ΟΧΙ ΕΝΑ. Ο οικισμός λέγεται Θήρα (και Φηρά), το
  // νησί Σαντορίνη — και η ελληνική αναζήτηση γράφει συντριπτικά «Σαντορίνη». Κάθε γραφή παίρνει
  // εδώ το ΔΙΚΟ της ελληνικό όνομα, άρα ό,τι κρατάει ο Ορτσσπεϊχερ βγαίνει σωστά και καμία
  // ψευδής ταύτιση δεν γράφεται. Η καρτέλα είναι κοινή, μέσω του EL_SYNONYMA.
  "Thíra": { el: "Θήρα" },
  "Thira": { el: "Θήρα" },
  "Santorini": { el: "Σαντορίνη" },
  "Fira": { el: "Φηρά" },
  "Páros": { el: "Πάρος" },
  "Paros": { el: "Πάρος" },
  "Parikia": { el: "Παροικιά" },
  "Náxos": { el: "Νάξος" },
  "Naxos": { el: "Νάξος" },
  "Mílos": { el: "Μήλος" },
  "Milos": { el: "Μήλος" },
  "Adámas": { el: "Αδάμαντας" },
  "Adamas": { el: "Αδάμαντας" },
  "Íos": { el: "Ίος" },
  "Ios": { el: "Ίος" },
  "Sífnos": { el: "Σίφνος" },
  "Sifnos": { el: "Σίφνος" },
  "Tínos": { el: "Τήνος" },
  "Tinos": { el: "Τήνος" },
  "Ándros": { el: "Άνδρος" },
  "Andros": { el: "Άνδρος" },
  "Amorgós": { el: "Αμοργός" },
  "Amorgos": { el: "Αμοργός" },
  "Folégandros": { el: "Φολέγανδρος" },
  "Folegandros": { el: "Φολέγανδρος" },
  "Sérifos": { el: "Σέριφος" },
  "Serifos": { el: "Σέριφος" },
  "Kéa": { el: "Κέα" },
  "Kea": { el: "Κέα" },
  "Kýthnos": { el: "Κύθνος" },
  "Kythnos": { el: "Κύθνος" },
  "Pátmos": { el: "Πάτμος" },
  "Patmos": { el: "Πάτμος" },
  "Léros": { el: "Λέρος" },
  "Leros": { el: "Λέρος" },
  "Sými": { el: "Σύμη" },
  "Symi": { el: "Σύμη" },
  "Tílos": { el: "Τήλος" },
  "Tilos": { el: "Τήλος" },
  "Nísyros": { el: "Νίσυρος" },
  "Nisyros": { el: "Νίσυρος" },
  "Astypálaia": { el: "Αστυπάλαια" },
  "Astypalaia": { el: "Αστυπάλαια" },
  "Líndos": { el: "Λίνδος" },
  "Lindos": { el: "Λίνδος" },

  // ── ΧΑΡΓΗ 2 ───────────────────────────────────────────────────────────────────────────────
  //
  // Ίδιος κανόνας με τη Χαργή 1: κάθε όνομα δύο φορές, με και χωρίς τόνο, γιατί το
  // registerSpellings κάνει μόνο lowercase. Οι δύο εναλλακτικές γραφές που κυκλοφορούν ευρύτερα
  // μπαίνουν και αυτές — «Paleochora» και «Paleokastritsa» γράφονται συχνά χωρίς το -ai-, και
  // «Delphi» είναι η μορφή που ξέρει όλος ο κόσμος εκτός Ελλάδας.
  "Chersónisos": { el: "Χερσόνησος" },
  "Chersonisos": { el: "Χερσόνησος" },
  "Mália": { el: "Μάλια" },
  "Malia": { el: "Μάλια" },
  "Plataniás": { el: "Πλατανιάς" },
  "Platanias": { el: "Πλατανιάς" },
  "Palaióchora": { el: "Παλαιόχωρα" },
  "Palaiochora": { el: "Παλαιόχωρα" },
  "Palaiokastrítsa": { el: "Παλαιοκαστρίτσα" },
  "Palaiokastritsa": { el: "Παλαιοκαστρίτσα" },
  "Sidári": { el: "Σιδάρι" },
  "Sidari": { el: "Σιδάρι" },
  "Lixoúri": { el: "Ληξούρι" },
  "Lixouri": { el: "Ληξούρι" },
  "Sámi": { el: "Σάμη" },
  "Sami": { el: "Σάμη" },
  "Nydrí": { el: "Νυδρί" },
  "Nydri": { el: "Νυδρί" },
  "Vasilikí": { el: "Βασιλική" },
  "Vasiliki": { el: "Βασιλική" },
  "Laganás": { el: "Λαγανάς" },
  "Laganas": { el: "Λαγανάς" },
  "Monemvasía": { el: "Μονεμβασιά" },
  "Monemvasia": { el: "Μονεμβασιά" },
  "Gýtheio": { el: "Γύθειο" },
  "Gytheio": { el: "Γύθειο" },
  "Pýlos": { el: "Πύλος" },
  "Pylos": { el: "Πύλος" },
  "Methóni": { el: "Μεθώνη" },
  "Methoni": { el: "Μεθώνη" },
  "Koróni": { el: "Κορώνη" },
  "Koroni": { el: "Κορώνη" },
  "Ermióni": { el: "Ερμιόνη" },
  "Ermioni": { el: "Ερμιόνη" },
  "Pórto Chéli": { el: "Πόρτο Χέλι" },
  "Porto Cheli": { el: "Πόρτο Χέλι" },
  "Delfoí": { el: "Δελφοί" },
  "Delfoi": { el: "Δελφοί" },
  "Galaxídi": { el: "Γαλαξίδι" },
  "Galaxidi": { el: "Γαλαξίδι" },
  "Itéa": { el: "Ιτέα" },
  "Itea": { el: "Ιτέα" },
  "Aráchova": { el: "Αράχωβα" },
  "Arachova": { el: "Αράχωβα" },
  "Métsovo": { el: "Μέτσοβο" },
  "Metsovo": { el: "Μέτσοβο" },
  "Karpenísi": { el: "Καρπενήσι" },
  "Karpenisi": { el: "Καρπενήσι" },
  "Paleochora": { el: "Παλαιόχωρα" },
  "Paleokastritsa": { el: "Παλαιοκαστρίτσα" },
  "Delphi": { el: "Δελφοί" },

  // ── ΧΑΡΓΗ 3 ───────────────────────────────────────────────────────────────────────────────
  //
  // Βόρειο Αιγαίο, Σποράδες και Αργοσαρωνικός. Μαζί με τις δύο αγγλικές γραφές που κυκλοφορούν
  // ευρύτερα από τις ελληνικές — «Aegina» και «Hydra» — γιατί ο Ορτσσπεϊχερ μπορεί να κρατάει
  // εκείνες, και χωρίς αυτές το όνομα θα έμενε λατινικό σε δύο από τα πιο αναζητημένα νησιά.
  "Skiáthos": { el: "Σκιάθος" },
  "Skiathos": { el: "Σκιάθος" },
  "Skópelos": { el: "Σκόπελος" },
  "Skopelos": { el: "Σκόπελος" },
  "Alónnisos": { el: "Αλόννησος" },
  "Alonnisos": { el: "Αλόννησος" },
  "Thásos": { el: "Θάσος" },
  "Thasos": { el: "Θάσος" },
  "Liménas": { el: "Λιμένας" },
  "Limenas": { el: "Λιμένας" },
  "Ágios Kírykos": { el: "Άγιος Κήρυκος" },
  "Agios Kirykos": { el: "Άγιος Κήρυκος" },
  "Aígina": { el: "Αίγινα" },
  "Aigina": { el: "Αίγινα" },
  "Póros": { el: "Πόρος" },
  "Poros": { el: "Πόρος" },
  "Ýdra": { el: "Ύδρα" },
  "Ydra": { el: "Ύδρα" },
  "Spétses": { el: "Σπέτσες" },
  "Spetses": { el: "Σπέτσες" },
  "Aegina": { el: "Αίγινα" },
  "Hydra": { el: "Ύδρα" },
};
