# Migracijos būsena

## Alpha 5 · 2026-12-21

### Funkcinė migracija

Paleidžiamos Windows x64 ir vienos gijos Web versijos. Įkeliami visi 59 startai. Tikrinamas kelio ir žolės pagreitis, kamerų valdymas, rankinis stabdis, posūkiai, kokybės perjungimas ir plytelių sandūros. V8.0.1 rezervinė kopija nepakeista, zoną teikia V8.2 duomenys. Šiame etape nekeista vairavimo lygtis. Garso, žaidimo režimų ir ankstesnių UI funkcijų lygybės patvirtinimas nebaigtas.

### Grafika ir turinys

| Sritis | Alpha 5 būklė | Ko dar trūksta |
|---|---|---|
| Miestas | GIS susieti keliai, šaligatvių kraštai, mažoji architektūra ir tiltai | Nepriklausomo trasos ir aukščių matavimo |
| Fasadai | 3 sienų spalvų atramos, 3 pastatų paletės, individuali geometrija bei kelio pusės atranka | Patvirtintų „Aido“ ir 2026 m. prekybos fasadų, tikslių langų matmenų |
| Automobiliai | 4 apdailos rinkiniai, ratų detalės, signalai | Kiekvieno salono ir kėbulo tinklo permodeliavimo |
| Apšvietimas | Pakeista diena, rūkas, nakties šviesa | Natūralaus saulės kampo ir šešėlių palyginimo su vietos kadrais |
| Paviršiai | Stiklo bei kėbulo atspindžių sluoksniai ir šlapias asfaltas | Aukšto tikslumo konkrečių paviršių PBR |
| Fizika | Išlaikytas greitis ant žolės ir ankstesnis slydimo modelis | Kontroliuoto V8 ir V9 vairo bei slydimo palyginimo |
| Efektai | Balų ir lietaus purslų pakeitimai | Ilgo važiavimo per skirtingą orą |
| Sparta | Trumpesni plytelių prijungimo darbai | LOW FPS, MEDIUM RSS ir 720p / 30 FPS patikros realiame įrenginyje |

Alpha 4 ir Alpha 5 palyginti tuo pačiu Godot maršrutu. Visų aštuonių sričių pranašumas prieš HTML kol kas neįrodytas.

---

## Ankstesnių versijų archyvas

## Etapų riba

**1. Funkcinė migracija.** Važiuojama visoje V8.2 zonoje, tačiau funkcijų atitikimas dar dalinis. Žemiau išlaikytas pradinio perkėlimo auditas.

**2. Grafika ir turinys.** Alpha 4 apima „Aido“ kvartalą, E36 ir bendrą procedūrinių detalių sistemą. Šis etapas tebevyksta. [Grafikos apžvalga](GRAPHICS.md) atnaujina ankstesnį aprašą ten, kur atsirado naujų funkcijų. [Testai](TEST_RESULTS.md) atskiria vizualines išvadas nuo našumo matavimų.

## Pradinis auditas

2026-12-20. Patikrinti V8.0.1 HTML, V8.2 HTML ir modulinio projekto šaltiniai, V3–V5 ataskaitos, V7–V8 auditai bei GIS paketai. V8.3 apšvietimo darbas buvo tarpinis. Paskutinė panaudota vientisa žaidimo versija yra V8.2.

| V8 sistema | V9 būsena | Kas skiriasi |
|---|---|---|
| Suspaustas window.zone, bindGIS, ortofoto, hidro, reljefas | Konvertuota visa žaidimo bazė | V9 skaito vietinius blokus, o dekoderis naudojamas tik konvertavimui |
| OSM, GRPK pastatai, stogai, fasadai, field8, vitrinos, vietovardžiai | Perkelta iš V8 tinklelių, spalvų, piešinių ir užrašų | Dalies metaduomenų ir nuotraukų įrodymų reikia ieškoti pirminiuose audituose. Nėra garantijos, kad sutampa kiekviena V8 medžiaga ar anga |
| Sankryžos, perėjos, takai, asfaltas, aikštelės, vanduo | Atlasai, originalios kreivės, dangų šešėliuoklis | Ženklinimas iškeptas, o ne vektorinis keičiant mastelį |
| Tiltai, medžiai, žibintai, kelio ženklai, parkavimas | Atkurtas aukščio skaičiavimas, MultiMesh, sankryžų ciklas | Lajos naudoja V8 kryžmines plokštumas, atskiri kamienai sumažinti. Signalų ir juostų atitikimą verta tikrinti vietoje |
| V8.2 Drift Sport V4, M3 E30, E36, E46 | Tikri ankstesnio projekto trikampiai, medžiagų grupės, dažai, ratai ir stabdžiai | Nauji PBR parametrai. Kai kurių Three.js DataTexture lipdukų, padangų ir švytėjimo išvaizda skiriasi |
| Rapier, stabdžiai, atbulinė eiga, kontravimas, drifto kampas ir taškai | Perrašyta 90 Hz GDScript simuliacija. Vienoda žolės trauka, žolė taškų neduoda | Plokštuminis kontaktas, regimas pakabos judėjimas ir ašių apkrova. Nėra keturių spyruoklių 3D standaus kūno ar viso Rapier CCD atitikmens |
| Judantis eismas | Perkeltas kryptinis grafas, juostų poslinkis, šviesoforai, stabdymas | Paprastesnė sankryžų pirmenybė ir kontaktai. Bendras lengvas siluetas, nėra tikslaus V8 dviejų modelių eismo LOD |
| Kelionės, kameros, vietų apžvalgos | 59 vietos, 7 pradiniai rakursai, chase, 1,6 m, kapotas, keturi invertavimo pasirinkimai | Nustatymai per ConfigFile. Naršyklės V8 localStorage automatiškai neimportuojama |
| Žemėlapis, gatvė, nuolydis, taškai, apsukos, greitis, slydimo kampas, meniu, garsas | Atkurta Godot UI ir WAV ciklais | Radarui naudojamas kelių grafikas ir eismas. Originalios visų žemėlapio sluoksnių stilistikos ir garso sintezės nėra |
| Klaviatūra, pelė, lietimas | Perkelta, papildomai valdiklis ir rankinės pavaros | Kelių pirštų kontrolę ir tikrą pultelį reikia patikrinti fiziniuose įrenginiuose |
| Grafika, oro sąlygos, apšvietimas, žymės | Compatibility, dangus, ACES, šešėliai, oras, aiškūs profiliai, prisitaikanti raiška | Atspindžių šaltinis yra dangus. Aukštų profilių glow nėra izoliuotas pagal žibintų kaukę. Ne visi efektai išmatuoti |
| Atskira V8.2 garažo demonstracija | Žaidimo pasirinkimas ir spalvos veikia | Atskira komponentų bandymo scena su slankikliais liko atsarginėje kopijoje |
| Vienas HTML ir modulinis dev | Godot projektas, EXE su integruotu PCK, viengijis Web eksportas | Naršyklėje reikia HTTP(S), WebGL 2 ir viso PCK užkrovimo |

## Tikslumo ribos

Datos, šaltiniai ir licencijos priklauso konkretiems sluoksniams. Koordinatės, kontūrai ir pasirinkti profiliai turi šaltinius. Supaprastinti stogai, interjerai, dalis sienų, dalis želdinių, parkavimo užpildymas, apšvietimas, oro sąlygos ir eismas yra modeliavimas. V6 BUILDINGS apraše 18 881 modelio angos ir spalvos nepatvirtintos nuotraukomis. Vėlesni individualūs pataisymai šio skaičiaus nepaverčia viso miesto patikra. Vieta ar data nuotraukų kataloge savaime neįrodo pastato tapatybės. Šį leidimą laikome alfa.
