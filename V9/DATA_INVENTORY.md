# V9 duomenų kilmė

## Alpha 5 · 2026-12-21

11 DRUSKININKAI archyvų rinkinyje ir atskiras `Druskininkai-V8-auditas.zip`. Pagrindas lieka V8.2. `MASTER_DATA` pateikia pastatų, kelių, vandens, infrastruktūros ir augmenijos įrašus. `BUILDINGS` pateikia `walls.csv` bei pastatų stebėjimus, `PHOTOS` ir `STREET_01`, `STREET_02` bei trys `IMAGES` rinkiniai pateikia kadrus ir katalogus. `GIS_3D`, `VIDEO` ir `LANDMARKS` išlieka pirminiame inventoriuje. Naujos rekonstrukcijos iš visų vaizdo kadrų ar taškų debesų šiame etape nedarytos.

`categories.csv` apima 18 920 unikalių UID su aukščio ir stogo kilme. 47 priskirti landmark, 12 059 street-facing, 6 814 background. Antroji grupė reikalauja tinkamos orientacijos, bent 4,2 m sienos, kelio arčiau nei 52 m ir krypties atitikties virš 0,42. Tik 4 383 iš 6 330 ankstesnio fasadų rinkinio kandidatų turi tinkamų sienų ir sutampantį pastato ID. Skaitikliai apibūdina atranką. Jie nerodo vienu metu nupieštų ar nepriklausomai patvirtintų pastatų skaičiaus.

### Kadrų kilmė ir panaudojimas

Sutikrintos 2 634 katalogo failų SHA-256 sumos. `photos.csv` saugo originalo vardą, archyvą, datą, licenciją, šaltinį, koordinates, krypties lauką, kandidato UID ir sienos numerį, jei yra pagrindas. 2 432 turi tik kameros vietos nuorodą, 184 vieta nežinoma, 12 susietas tik objektas. Trijų papildomų kadrų sienos kryptis pakankama spalvai parinkti, dar trys gali padėti tik objekto paletei. Visų šešių autorystė įrašyta `game/NOTICES.txt`.

| Failas | Metai ir UID | Sienos kandidatas ir kampo skirtumas | Kaip naudota |
|---|---|---|---|
| 15838697.jpg | 2010 · `-1,-1#0` | 0 · 14,7° | Bažnyčios mūras, smailiaarkių langų motyvas |
| 107393791.jpg | 2021 · `-2,-1#12` | 9 · 2,0° | Vila „Linksma“, portikas, baliustrados |
| 140409351.jpg | 2023 · `1,0#21` | 1 · 49,6° | Istorinė „Maxima XX“ apdaila, vitrinos ir įėjimas |
| 55949141.jpg | 2012 · `-1,-3#2` | 49 · 100,6° | Tik AQUA spalvų atrama |
| 46963852.jpg | 2016 · `1,0#8` | 8 · 67,3° | Tik meno mokyklos spalvų atrama |
| 140026807.jpg | 2023 · `0,0#32` | 2 · 64,9° | Tik „Vynotekos“ spalvų atrama |

Kryptis apskaičiuota nuo archyve nurodyto taško į sienos vidurį. Tai hipotezė, kurios negalima laikyti išmatuotu optinės ašies azimutu. Kartu peržiūrėti UID, vaizduojamas objektas, laikotarpis ir sienos normalė. Kai neatitikimas viršija 55°, į žaidimo paletę sienos indeksas nepatenka. „Maxima XX“ kadro katalogo ID 200030124 vestų prie IKI, M. K. Čiurlionio g. 107. Pagal stebėjimus ir kadro turinį pasirinktas 244061888, M. K. Čiurlionio g. 99. Naujausios rekonstrukcijos šis 2023 m. vaizdas nepatvirtina.

Rankiniu būdu atrinkti iškarpų keturkampiai, pašalinta perspektyva, LAB erdvėje sumažintas nevienodas apšvietimas. Spalvos mediana maišoma su medžiagos tonu. Sobelio kraštų signalas skirtas ritmui tikrinti. Langų, durų, raidžių ir turėklų geometrija sukonstruota atskirai. Automatinio angų segmentavimo ir tikslių gabaritų atkūrimo nėra. Nauji originalūs kadrai nepridedami prie žaidimo.

### Vietų patikra

`locations.csv` susieja visus 59 taškus su kelio ID bei pridėtais įrašais 125 m spinduliu. `nearest_landmark_not_identity` nurodo artimiausią orientyrą, to nepakanka tapatybei. Vidinis nuokrypis iki to paties šaltinio kelių ašių ne didesnis kaip 0,0005 m. `QA/sites.py` sutikrino 51 skirtingo pastato kandidato UID, ID ir išorinį kontūrą su `01_BUILDINGS/footprints.geojson`. Didžiausias abipusis Hausdorffo atstumas 0,00064 m. Tai patvirtina koordinačių konvertavimą. Tikros gatvės paklaidos taip išmatuoti negalima.

`geometry.csv` atskiria modeliuotą atkarpą nuo geometriškai parinktos sienos kandidatės. `start_angle_deg` rodo kampą tarp išorinės normalės ir krypties į automobilio startą. Virš 90° stebėtojas yra už sienos plokštumos. Vilai „Linksma“ taške 36 iš automobilio gauta 137,2°, iš įžanginės kameros 0,2°. Bažnyčiai taške 8 atitinkamai 123° ir 54,5°. Pagrindinis fasadas atsuktas į kitą pusę nei startas. Tikrinti ir įžanginius, ir įprastus kadrus. Kampas nepatikrina užstojimo medžiais ar aplinkiniais pastatais. `review.csv` nurodo likusius klausimus prie kiekvieno kadro.

---

## Ankstesnių versijų archyvas

## Alpha 4 fasadų patikra

`Druskininkai-V8-auditas.zip` lentelė `buildings.csv` sulyginta su 18 920 V8.2 žaidimo pastatų įrašų. Išsaugoti 6 330 įrašų 1 160 dalyse. 162 įrašai apsaugoti vardų, profilių ar duomenų patikimumo filtrais, 4 970 neatitiko kontūro ir ploto sąlygų, 7 400 nepraėjo aukščio ar aukštų patikros, 58 neturėjo pakankamai susietų sienų viršūnių. Šios grupės nesikerta. Filtrai nereiškia, kad nesutapęs pastatas pašalintas iš pasaulio. „Aidas“ išskirtas atskirai kaip individualus modelis. Žr. [GRAPHICS.md](GRAPHICS.md). Vaizdiniai pavyzdžiai nenaudoti kaip žaidimo tekstūros.

## Pradiniai archyvai

| Šaltinis | MB | GLB | CSV eilutės | JPG ir WebP | MP4 kadrai |
|---|---:|---:|---:|---:|---:|
| DRUSKININKAI_BUILDINGS.zip | 22.33 | 18920 | 136081 | 0 | 0 |
| DRUSKININKAI_GIS_3D.zip | 218.23 | 157 | 60008 | 61 | 0 |
| DRUSKININKAI_IMAGES_2018-2023.zip | 261.38 | 0 | 20455 | 368 | 0 |
| DRUSKININKAI_IMAGES_2024-2025.zip | 150.45 | 0 | 337 | 175 | 0 |
| DRUSKININKAI_IMAGES_2026.zip | 264.13 | 0 | 3342 | 340 | 0 |
| DRUSKININKAI_LANDMARKS.zip | 0.32 | 5 | 14 | 0 | 0 |
| DRUSKININKAI_MASTER_DATA.zip | 31.5 | 0 | 160205 | 293 | 0 |
| DRUSKININKAI_PHOTOS.zip | 230.61 | 0 | 2184 | 1081 | 0 |
| DRUSKININKAI_STREET_01.zip | 281.05 | 0 | 699 | 349 | 0 |
| DRUSKININKAI_STREET_02.zip | 254.53 | 0 | 643 | 321 | 0 |
| DRUSKININKAI_VIDEO.zip | 170.2 | 0 | 747 | 0 | 747 |
| Druskininkai-Copernicus-DEM-originalai.zip | 122.96 | 0 | 6 | 0 | 0 |
| Druskininkai-Digital-Twin-15km.zip | 475.1 | 157 | 72611 | 1146 | 0 |
| Druskininkai-Drift-V8.2.html | 28.9 | 0 | 0 | 0 | 0 |
| Druskininkai-V3-ataskaita.md | 0.0 | 0 | 0 | 0 | 0 |
| Druskininkai-V4-ataskaita.md | 0.01 | 0 | 0 | 0 | 0 |
| Druskininkai-V5-ataskaita.md | 0.0 | 0 | 0 | 0 | 0 |
| Druskininkai-V7-GIS-auditas.zip | 1.96 | 0 | 54258 | 4 | 0 |
| Druskininkai-V8-auditas.zip | 8.79 | 0 | 240277 | 10 | 0 |
| Druskininkai-auditas.md | 0.0 | 0 | 0 | 0 | 0 |
| Druskininkai-pastatu-katalogas-V3.csv | 4.33 | 0 | 0 | 0 | 0 |
| Druskininkai-pastatu-katalogas.csv | 2.66 | 0 | 0 | 0 | 0 |
| Druskininkai_GPT63_Astra_Faktine_Informacija.zip | 0.02 | 0 | 66 | 0 | 0 |

Šaltinių kontrolinės sumos pateiktos `sources.json`. `inventory.ndjson.gz` saugo ZIP įrašų kelią, dydį, SHA-256 ir pagal tipą papildomus rodiklius. CSV įrašai gali kartotis. Žaidime GIS indikatorius skaičiuoja su langeliu susietus skirtingus CSV kontrolinius kodus arba taškus ir atskirai vaizdo sekų GPS įrašus. Tai nėra informacija apie patvirtintus fasadus. KartaView MP4 yra nuotraukų sekos. Originalios nuotraukos bei vaizdo įrašai nepakuojami.

Geometrijos šaltinis yra jungtinė V8.2 bazė, kad vienas namas netaptų keliomis sutampančiomis versijomis. Atskiri GLB ir DEM archyvai audituojami, o ne antrą kartą uždedami ant esamos geometrijos. Senesni projektai palikti palyginimui. Naujų požymių, kurių nėra V8.2, automatinis sutapatinimas dar nebaigtas.


Patikrinta 23 įvesties failų, 29 311 ZIP įrašų ir 747 vaizdo kadrų. 3 833 dalių turi bent vieną aprėpties įrašą. V9 rinkinyje 4 935 dalys, 18 920 pastatų, 12 487 kelių linijos, 1 571 stovintis automobilis ir 30 tiltų. V8.2 yra vienintelis galutinės geometrijos šaltinis. Visi 11 reikalautų archyvų gauti. Atskiras V8.3 galutinis paketas šiame leidime nenaudotas.
