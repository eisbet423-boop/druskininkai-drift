# Druskininkų žemėlapio būsena

## Alpha 9 · 2026-12-26

[Žaisti](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/) · [15 palyginimų](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/palyginimas.html) · [Windows ir Web](https://github.com/eisbet423-boop/druskininkai-drift/actions/runs/51925726197)

**Reljefo etapas atviras.** Tikrinti visi 4 935 langeliai, 9 678 bendros kraštinės ir 47 950 unikalių atkarpų. Žaidime N perkelia prie „Snow Arena“, 6 prie „Circle K“, 7 prie A4 žiedo, 3 ant Druskininkų tilto. A4 žiedas ir degalinė yra atskiros vietos. Visos 59 starto vietos išlaikytos.

Prieš ir po pakartotas 11,156 km maršrutas. 185 staigūs vertikalaus poslinkio pokyčiai virš 10 mm sumažėjo iki 0. Dar yra 4 261 stačių kelio žingsnių žyma, iš jų 648 naujos. Automatiškai sujungtų pamatų imtyje liko 93 galimi įsmigimai. Vienas naujas ID 493359352. 13 pastatų trūksta bendros pamatų patikros.

Pirmiausia taisyti likusius aukščių neatitikimus ir langelių prijungimo trukmę. Toliau nesiimti naujų fasadų, kol nepatikrintas reljefas. Standartinis POTATO matavimas su llvmpipe 15,84 FPS. Senesnio kompiuterio su 4 GB RAM bandymo dar nėra.

[Visos zonos auditas](TERRAIN_AUDIT.md) · [Pakeisti failai ir metodas](TERRAIN_FIXES.md) · [Testai](TERRAIN_VALIDATION.md)

### Patikros tvarka

- „Snow Arena“ turi atskirą pagrindinio tūrio, stogo ir atramų modelį. [Vaizdas nuo aikštelės](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/palyginimas.html?id=103). Nuolydis tebėra įvertis.
- [Tiltai ir žymos](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/palyginimas.html?id=3). Patikrintas kontaktas. Žymų kryptis visoje zonoje tebėra tikrinama.
- [Ankstesnių vietų galerija](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/alpha8.html) liko prieinama.

## Kurorto maršrutas · Alpha 8

2026-12-21 · Godot 4.8 Compatibility. [Žaidimas](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/) · [Visos 59 vietos](LOCATION_INVENTORY.md) · [Šaltiniai](SOURCE_USAGE.md) · [Matavimai](TEST_RESULTS.md).

Įjungus dieną ir pirmą kameros režimą, trumpam rodomas pasirinktos vietos planas. Pajudėjus kamera grįžta prie automobilio. Klavišai 1–5 papildo 6–9 ir 0, o vietų sąraše išliko visi ankstesni startai. Lentelės ID atitinka failus `spot-ID.png` abiejuose patikros paketo aplankuose.

| ID ir vieta | Kaip pasiekti | Kas matyti po pakeitimo | Ką dar reikia tikrinti |
|---|---|---|---|
| 58 · M. K. Čiurlionio g. 113 | 6 | „Circle K“ stiebų viršūnės, lynai, kamerų stulpas ir balti apsauginiai stulpeliai ties vejos riba | Stulpų aukščiai, stendo pusė. Pačių kainų nespėjome |
| 6 · A4 nuo Merkinės | 7 | Sutvirtintos trys besisukančios karūnos, šakos, pagrindo žiedai ir želdinių juostos prie užrašo | Ženklo dydis bei želdiniai apytiksliai. Naujos žiedo panoramos nėra |
| 9 · Laisvės aikštė | 1 | Cerkvės mėlynos sienos, balti piliastrai, langai, trikampiai frontonai, dvivėrės durys, laiptai. Išsaugoti penki seni kupolai | Aikštės grindinys, šoninės sienos ir stogelių sandūros |
| 4 · AQUA, Vilniaus al. 13 | 2 | Terasos aikštelės, šeši geltoni skėčiai, baldai ir atitvarai, atnaujintas įėjimas. Seni ore kaboję skėčiai pašalinti | Istoriniai vaizdai, šiandieninė terasos konfigūracija nepatvirtinta |
| 16 · AQUA nusileidimo takai | Vietų sąrašas | Viršutinė stiklo galerija, metaliniai žiedai ir profiliai ant esamo bokšto. Pakeistas žiūrėjimo kampas pro medį | Tikslūs takų ir atramų matmenys |
| 8 · Vilniaus al. 1 | 5 | Šoninių bokštelių apvadai ir kryžiai, mūro juostos, smailiaarkė anga. Apkirpti senos sienos išsikišimai, atskiras siaurėjantis apsidės stogas | Tikslus stogo nuolydis, bokšto viršus ir šventorius |
| 36 · M. K. Čiurlionio g. 59 | 4 | Vilai „Linksma“ pridėtas balkonas, langų apvadai, stogo puošyba, laiptų briaunos ir vazonai | Reali terasos bei takų altitudė |
| 1 · Druskonis | Vietų sąrašas | Tos pačios vilos pusė nuo gatvės, trys bokštelio langai ir karnizai | Kitų pastatų užnugaris ir pati pakrantė |
| 21 · M. K. Čiurlionio g. 99 | Vietų sąrašas | „Maxima XX“ tambūras, stiklo pertvaros ir apsauginiai stulpeliai. Atlaisvinta zona prieš duris | Dabartinė įėjimo ir nuomininkų iškabų būklė |
| 43 · V. Krėvės g. 1 | Vietų sąrašas | Vitrinų rėmai, cokolis, stogo kraštas bei želdinių loviai | Loviai procedūriniai. Patikslinti durų vietą |
| 3 · Druskininkų tiltas | 3 | Žalias išorinis turėklas, vidinis plieninis atitvaras, sijos ir dviejų aukščių žibintai. Pašalintas dubliuotas turėklas | Tarpai, žibintų skaičius ir santvaros |
| 0 · M. K. Čiurlionio g. | Nuo „Kurorto centro“ važiuoti link „Aido“ apie 90 m | Trumpajam tiltui pridėtos atramų kepurės, porankiai ir metaliniai intarpai | Dabartinė turėklų išvaizda nepatvirtinta |

## Apimtis ir tolesnis darbas

Tai 12 startų ir rakursų. 4 ir 16 rodo tą patį kompleksą, 1 ir 36 tą patį pastatą. A4 ir degalinę skiria apie 2,16 km. „Aido“ fasadai šį kartą išsaugoti. Vienas sėkmingas startas netvirtina visos aplinkos teisingumo.

Tolesnė eilė pagal matomumą nuo kelio ir trūkstamas nuorodas.

1. Gydykla ir Vilniaus alėja, 27 ir 25. Susieti kolonados nuotrauką su 76210470 fasadu. Išspręsti 76210468 ir kelio sankirtą, nepajudinant pastato į gretimą sklypą.
2. Aidas ir M. K. Čiurlionio g. 50. Patikrinti įėjimus, laiptus ir „Sportland“ bei „Eurovaistinės“ iškabas pagal aktualius vaizdus.
3. 2, 15, 24. Druskonio krantinė, parko takai, pravažiavimas ir krantų profilis. Patikrinti aukščius abipus langelių kraštų.
4. 11, 12, 39 ir 42. Stotis ir kiti įvažiavimai. Tik po UID ir vaizdo krypties patikros pereiti prie likusių inventoriaus eilučių.

## Integracija

`game/World/Stream.gd` prijungia `game/Spots/ResortWalk.gd` kaip esamo `Detail/Resort.gd` plėtinį. Prieš įkeliant paveiktus langelius koreguojamos jų kopijos atmintyje. Pirminiai GIS failai ir dauguma kolizijų išlieka. „Maxima“ pašalintų automobilių kolizijos išnyksta kartu su modeliais. Smulki apdaila, skėčiai ir nauji atitvarai atskirų fizinių kolizijų neturi.

`Detail/Kit.gd` sujungia elementus pagal medžiagą, formą ir nuotolį. POTATO išsaugo pagrindinį siluetą, LOW prideda turėklus ir baldus, MEDIUM smulkesnį skaidymą, HIGH apdailos siūles ir smulkią metalinę furnitūrą. Nuotolio ribos yra 310, 140, 95 ir 72 m kiekvienai grupei. Neaktyvūs LOD paslepiami. Atmintyje jie lieka iki langelio iškrovimo.
