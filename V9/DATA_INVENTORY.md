# V9 duomenų kilmė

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
