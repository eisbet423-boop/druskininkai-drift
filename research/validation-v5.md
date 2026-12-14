# Druskininkai Drift V5 – duomenų ir leidimo patikra (2026-12-14)

## Duomenų kilmė

- SSVA GRPK pastatų geometrija, LiDAR ir DTM statistika: https://www.arcgis.com/home/item.html?id=0e060a133ea847558125bfb5d8f31d72 (CC BY 4.0). 1 140 papildomų poligonų (541 su LiDAR įverčiu, 599 – apytiksliai aukščiai), 609 persidengimai atmesti, 105 per žemi LiDAR grįžtamieji signalai atmesti. Galutinis pastatų skaičius 18 920.
- OSM/Geofabrik LT ir BY 2026-12-13 (ODbL): https://www.openstreetmap.org/copyright. 5 826 adresų žymos. Auditas 12 447 kelių atkarpų, 321 atskiras gatvės pavadinimas; tik 55 atkarpų lane_markings atributas tiesioginis, likusios interpretuotos. Naujas grafas 20 761 kryptinė briauna.
- Lietuvos miškų valstybės kadastras: https://data.gov.lt/datasets/3777/ ir https://www.geoportal.lt/mapproxy/vmt_mkd/MapServer/1/query. 27 690 pirminių požymių; 22 859 sklypų su tinkama rūšies / aukščio informacija. Sugeneruoti 3 649 erdviniai medžių rūšies sluoksniai. Dominanti rūšis ir vidutinis aukštis, ne individualių medžių matavimai. Baltarusijos pusėje, kur nėra LT kadastro, lieka ankstesni OSM / procedūriniai duomenys.
- Interpoliuota 263 169 DTM gardelių, 16 m skiriamoji gardelė 8,192 km pločio centre, pagal 16 588 pastatų DTM statistikos taškus; už ribos naudojamas ankstesnis SRTM. Tai nėra 16 m tiesiogiai išmatuotas reljefo rastras. 30 tiltų OSM linijų – modeliuojamas kelio pakėlimas, turėklai ir atramos, ne tikslus tiltų konstrukcijų tyrimas.
- Šv. Jokūbo g. 17 istorinio pastato tamsus atkurtas medinis fasadas: Kultūros paveldo departamento ir Pilotas.lt viešos publikacijos apie vilos restauravimą. Ateities g. 9 renovavimo ir saulės įrangos informacija: vieši renovacijos šaltiniai. Originalios nuotraukos nepakuojamos; fasado/stogo detalės interpretuotos. V4 tyrimo nuotraukų šaltiniai išsaugoti ankstesniuose audito failuose.
- Originalūs BMW M3 E30 / E36 / E46 modeliai pagal viešai prieinamą BMW Group istorijos informaciją. Bendra žaidimo fizika, ne modelio homologavimo duomenys.
- OSM MCP patikrinta realaus Druskininkų tilto kelio žyma (way 36266418); Context7 – Three.js InstancedMesh ir Rapier kinematiniai kūnai; Three.js Resources – našumo gairės.

## Automatiniai testai

| Testas | Rezultatas |
| --- | --- |
| npx tsc --noEmit | PASS |
| npm run build (vykdomas ir npm run offline) | PASS; JS dydžio įspėjimas, ne klaida |
| physics.html | PASS; 41 vieta, vairavimo / drifto ir susidūrimų regresija |
| release-test.html | PASS; 18 920 pastatų, 3 649 miškų chunk'ai, 30 tiltų profilių, 13 šviesoforų, 20 761 krypčių grafas; 22 AI automobiliai, pirmas nuvažiavo bent 244 m, 2 artimi kinematiniai kūnai, eismo išjungimas |
| Chromium PC, CPU 2x sulėtintas, SwiftShader | PASS; akceleravimas, 3 BMW pasirinkimai, tiltas ir vila; nėra JS ar šeiderių klaidų |
| Chromium mobiliojo ekrano/touch emuliacija, CPU 4x sulėtintas, SwiftShader | PASS; akceleravimas jutikliniais mygtukais, nėra JS ar šeiderių klaidų |

Galutiniame Low režimo programinio renderinimo bandyme: PC ~6,5 FPS, 108 draw calls, 250 tūkst. trikampių; mobilioji emuliacija ~12,5 FPS, 85 draw calls, 229 tūkst. trikampių. Tai ne realių įrenginių GPU matavimai ir nėra pažadas dėl 30/60 FPS. Adaptuotas DPR siekė 0,73. Ankstesnėse tos pačios V5 iteracijos UI patikrose veikė trys kameros, reset, eismo išjungimas bei telefono valdymas. Fiziniu telefonu ar senesniu kompiuteriu išbandyti nebuvo galimybės.

## Leidimo ribos

V5 yra testavimui paruoštas release candidate, ne fotogrametriškai patvirtintas miesto 1:1 modelis. Visų gyvenamųjų namų fasadų, iškabų, kiekvieno medžio, gatvės ženklinimo ir tiltų aukščio vizualinė patikra nebaigta. Kai nėra duomenų, naudojami geometrija / OSM paremti įverčiai ir originali apdaila. Šviesoforų ciklai simuliuoti; nėra pilnos sankryžų valdymo sistemos ar eismo taisyklių simuliacijos, o fizikos variklis išsaugo horizontalų kėbulo modelį. Prieš viešą leidimą reikia realių įrenginių testų, duomenų atnaujinimo ir atskiros duomenų bei prekių ženklų naudojimo sąlygų patikros.
