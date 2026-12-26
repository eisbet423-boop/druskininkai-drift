# Reljefo auditas · Druskininkai Drift V9

2026-12-26 · [Alpha 8](https://github.com/eisbet423-boop/druskininkai-drift/tree/f4c90cc6fe39760f6e672f6531411bf68a65e1e6/V9) → [Alpha 9](https://github.com/eisbet423-boop/druskininkai-drift/tree/75ecfce7c663432d9cac1003f57c2a55b7563218/V9)

**Etapas atviras.** Prieš keičiant žaidimą nuskaityti visi 4 935 langeliai, išsaugoti ankstesnės geometrijos mėginiai ir kadrai. Tai 15 km spindulio žaidimo zona. Atrinktos vietos naudojamos vaizdui ir vairavimui palyginti. Žemiau atskirti visos zonos ir maršruto matavimai.

## Kodėl automobilis šokinėjo

V8.0.1 HTML atsarginė kopija nepakeista. V8 aukščio skaičiavimą papildomai tikrinau pagal išskleistus V8.2 šaltinius. `zoneLoader/map.ts` maišė 483 × 483 taškų tinklelį kas 64 m su detalesniu 1 541 × 1 541 tinklu kas 20 m. Aukščio žingsnis atitinkamai 0,5 ir 0,1 m. Abu laukai interpoliuoti bilineariai, pakraštyje sumaišyti per 16 smulkaus tinklo intervalų. Vietinis nulis atitinka 95 m. Yra vietinė Gerdašių bažnyčios pataisa. `surface.ts` brėžė 48 arba 64 intervalus per 384 m. Tilto paklotas buvo atskiras.

V9 `BuildTools/export.mjs` perėmė po 25 × 25 aukščius kas 16 m centimetrais. „Alpha 8“ žemė ir kelio tekstūra naudojo vieną tinklą, o žymėjimas, tiltų viršūnės, senieji pamatai ir kiti objektai buvo eksportuoti atskirai. Tarp 1 192 667 kelio mėginių absoliutaus skirtumo nuo V8 mišraus aukščių lauko mediana buvo 0,036 m, P95 0,309 m, didžiausias skirtumas 5,837 m. Tai skirtingų interpoliacijų palyginimas. Į V8 lauką šiame skaičiavime neįtraukti vietiniai pataisymai.

Žalių gretimų kraštinių aukščiai sutapo. Užklausa senoje `Terrain.height` ties 384 m kraštu galėjo naudoti 368 m tašką, nes langelio indeksas buvo apribotas, o trupmeninė dalis apskaičiuota prieš apribojimą. 224 012 krašto mėginių tokia paklaida viršijo 5 cm. Tarp jų kartojasi kampai. Tai nėra 224 012 atskirų plyšių. Tiksliai ant ribos pasaulio užklausa dažnai jau pasirenka kitą langelį.

Staigų pokytį ties trumpuoju tiltu lėmė skirtingi kelio ir tilto profiliai. Prie Maironio g. bendras didžiausio aukščio pasirinkimas dar perkeldavo apatinio kelio ratų kontaktą ant tilto. Abiejų versijų automobilis naudoja skaitinį kontaktą. Dviejų besivaržančių Godot fizikos kūnų šiame kelyje neradau. Ratų kontaktą, kameros reakciją ir pamatus reikėjo keisti atskirai.

## Visos zonos inventorius

| Grupė | Perskaityta | Ką galima tikrinti |
|---|---:|---|
| Langeliai ir bendros kraštinės | 4 935 ir 9 678 | Aukščiai ir jų tęstinumas |
| Unikalūs pradinio lauko taškai | 2 847 159 | Bendrasis aukščių tinklas |
| Kelių įrašai ir unikalios atkarpos | 12 487 ir 47 950 | Išilginiai profiliai, susikirtimai |
| Pakartotinės atkarpų nuorodos ir nuliniai segmentai | 6 341 ir 55 | Vienodų galų poros nepriklausomai nuo krypties |
| Pastatai ir pamatų kraštinės | 18 920 ir 117 122 | Kontūro ir pagrindo trikampių sutapimas |
| Tinklų dalys ir kiti instancijų įrašai be medžių | 6 176 ir 776 294 | Geometrijos identifikavimas pagal tipą bei medžiagą |
| Medžių įrašai, žibintai, stovintys automobiliai | 1 602 690, 4 733, 1 550 | Atramos, koordinatės ir aukščio reikšmės |
| Aikštelių ir vandens geometrijos dalys | 156 ir 4 137 | Paviršius po danga ir vandens zonų apribojimai |
| Tiltų įrašai | 30, iš jų 26 unikalūs ID | 4 identiškos kopijos, atramos ir privažiavimai |

Sutampanti kelio nuoroda kartais aptarnauja kelis langelius. Negalima visų 6 341 vadinti antru matomu asfalto sluoksniu. Atraminis aukštis patikrintas tipams, kurių vietinė modelio pradžia identifikuota. Visiems 776 294 įrašams vienodo centro kriterijaus taikyti negalima.

## Rezultatai ir ribos

| Rodiklis | Alpha 8 | Alpha 9 |
|---|---:|---:|
| Gretimos kraštinės, turinčios aukščių skirtumų | 0 iš 9 678 | 0 iš 9 678 |
| Kelio žingsniai, kai per ≤2 m pakinta >40 cm | 15 572 | 4 261 |
| Didesni nei 1 m žingsniai | 12 | 0 |
| Didžiausias žingsnis, m | 2,538 | 0,946 |
| Ženklinimo elementai bent su vienu tašku už ribų | 82 076 iš 124 648 | 0 iš 124 612 |
| Iš jų perėjų žymos su klaida | 855 iš 1 092 | 0 likusioje imtyje |
| Atpažintų atramų centrai >10 cm per aukštai | 7 983 iš 141 436 | 0 iš 266 314 dalių |
| Atpažintų atramų centrai >10 cm per žemai | 31 395 | 0 dalių |
| Pamatų tarpas >5 cm, bendri 18 907 ID | 2 | 0 |
| Gruntas >50 cm virš numanomų grindų, tie patys ID | 4 240 | 93 |
| Tiltų pakloto viršūnės | 103 žemiau profilio >10 cm | 0 už ±3 cm iš 1 620 |

**Kelių testas.** `RoadSurvey.gd` abiem modeliams naudoja tas pačias 47 950 atkarpų, įskaitant galinius taškus. Iš 1 192 667 žingsnių nepasiekiamų buvo 0. Išnyko 11 959 žymos, atsirado 648 naujos. Stati įkalnė gali būti tikra. `terrain.py` pradinio audito 14 726 gauti tik atkarpų viduje, be paskutinės poros. Šis skaičius nenaudojamas vietoje išplėsto testo pradinio rodiklio.

**Ženklinimas.** Leistina nuo −1 iki +8 cm. Prieš pataisas 35 206 žymos buvo per aukštai, 47 966 per žemai. 1 096 pateko į abi grupes. Išskaidyta pagal dangos trikampius ir atmestos 36 pasikartojančios žymos. Pakartotinai tikrintos 1 011 132 viršūnės bei 504 874 trikampių centrai. Didžiausia absoliuti centro paklaida 2,80 cm. Šitaip patikrinta vertikali padėtis. Visų perėjų kryptys, atstumai iki bortų ir individualių vietų ranka pieštos rodyklės dar nepatvirtintos.

**Pamatai.** Tikrinti visi kontūrai. Prieš pakeitimus pavyko atpažinti 117 073 sienų kraštines 18 913 pastatų. Iš viso buvo 4 245 galimo įsmigimo ir 3 tarpo požymiai. Tarpai ties ID 337360002, 1441678484 ir 337028316. Trečias yra pakeista atvira arena. Po pataisų atpažintos 116 996 kraštinės ir 18 907 ID. Bendroje imtyje pašalinti 4 148 įsmigimo požymiai, 92 išliko, naujas vienas ties ID 493359352. Didžiausias kandidatų nuokrypis 8,17 m. Išvada apie 0 tarpų taikoma tik atpažintiems pamatams. 13 pastatų, 126 kraštinės ir specialios geometrijos turi būti tikrinamos atskirai.

**Kiti objektai.** Prieš korekcijas aptikti 17 394 aukšti medžių pagrindo įverčiai ir 155 aukšti stovinčių automobilių centrai. Įkasimas modeliui gali būti numatytas. Po pataisų patikrinta medžių atramos formulė ir visų automobilių aukščio reikšmių baigtinumas. Tai nesuteikia nepriklausomo vizualaus visų ratų ar kamienų patvirtinimo. Ilgi bortai padalinti, todėl naujų ir senų atramų skaičiai nėra vienas su vienu.

## Šaltiniai ir tikslumas

- `DRUSKININKAI_MASTER_DATA.zip`, `09_TERRAIN/game.json`, `10_ROADS/ROAD_ELEVATION_PROFILES.csv`, `21_WATER/water.geojson`. Žaidimo reljefo modelis remiasi GLO-30. Kelio taškai turi lauką `estimated_ground_m`.
- `DRUSKININKAI_GIS_3D.zip`, `terrain_control_points.csv`. Perskaityta 17 174 atraminių reikšmių, iš jų 16 589 pastatų ir 585 GRPK. Kartu su 105 034 kelio profilio įverčiais atmesta 910 įrašų, kurių neatitikimas bent 2,8 m.
- V8 atsarginės kopijos, V9 `game/GIS/index.json`, `routes.dat` ir visi indeksuoti langelių blokai. Vietos koordinatės metrais, X į rytus, Z į pietus. WGS84 artinys `lon=23.98+X/65490` ir `lat=54.015−Z/111315`.
- `center_496000_5988000.jpg` ir `36638304.jpg` padėjo tikrinti arenos planą ir atramas. Pateiktose penkiose miesto įvažiavimo panoramose arenos nėra. Neapdorotos nuotraukos ar panoramos į žaidimą ir patikros paketą neįtrauktos.

Absoliutaus nuokrypio mediana tarp kontrolinių taškų ir tarpinio 16 m tinklo pasikeitė nuo 0,3674 iki 0,2265 m, tarp kelio įverčių nuo 0,1370 iki 0,0256 m. Tai priderinimas prie tų pačių šaltinių. Tiksliam vertinimui reikia nepriklausomų kelio, vandens ir stogo matavimų. 76 207 vandens zonų pradiniai taškai nepakeisti centimetro tikslumu. Patvirtintų visų telkinių absoliučių vandens altitudžių nėra.

[Taisymai](TERRAIN_FIXES.md) · [Testai](TERRAIN_VALIDATION.md) · [Žemėlapio būsena](MAP_PROGRESS.md)
