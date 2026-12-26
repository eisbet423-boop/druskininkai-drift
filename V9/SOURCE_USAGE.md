# Šaltiniai ir vaizdo susiejimas

## Alpha 9 · 2026-12-26

Papildytas aukščių auditas pagal MASTER_DATA, GIS_3D, ankstesnį V8 paviršių ir V9 blokų geometriją. Arenai naudotas ortofotografinis vaizdas bei 2014 m. nuotrauka kaip vizualinės nuorodos. Nauji vieši failai turi apskaičiuotas aukščių ir atramų pataisas. Originalios nuotraukos bei panoramos neviešinamos.

[Visos zonos auditas](TERRAIN_AUDIT.md) · [Pakeisti failai ir metodas](TERRAIN_FIXES.md) · [Testai](TERRAIN_VALIDATION.md)

2026-12-21. Naudoti projekto šaltiniai iš Library, V9 žaidimo duomenys ir vieši vietų aprašai. Šiame atnaujinime į žaidimą nepateko jokios naujos nuotraukų tekstūros. Kadrų pakete yra tik žaidimo vaizdai. Išorinių fotografijų ir panoramų failai neplatinami.

## Erdvinis pagrindas

- `DRUSKININKAI_MASTER_DATA.zip` → `10_ROADS/roads.geojson`. Kelių identifikatoriai ir atstumai iki startų pateikti [inventoriuje](LOCATION_INVENTORY.md). Netoliese esančio kelio ID nepakanka fasadui parinkti.
- `DRUSKININKAI_BUILDINGS.zip` → `DRUSKININKAI_PLUS/profiles.csv`. Pastato identifikatorius sutikrintas su žaidimo `GIS/index.json`, langelio `b` masyvu ir kontūro kryptimi. Metrinė sistema atkurta iš V8, pradžia 23,98° R ir 54,015° Š. Aukščiai lokaliniai. 16 m žingsnio reljefas netinka tiksliam laiptų ar bordiūrų matavimui.
- `GIS/survey5.dat` sienų segmentai ir `GIS/routes.dat` tiltų ašys. Tilto 36266416 ašis 199,46 m, važiuojamoji dalis pagal modelį 7,85 m. Trumpasis tiltas 36266418 yra 23,31 m. Naudojama žaidimo denio aukščio funkcija.
- `DRUSKININKAI_PHOTOS.zip` → `media/photos`. Skaičiai žemiau yra archyvo failų kamienai ir Wikimedia Commons puslapių ID. Patikra pagal objekto formą, fasado angas, užrašus, kryptį ir turimą datą. Archyvas apima skirtingus metus. „Istorinis“ reiškia, kad dabartinė detalė gali skirtis. Licencijų įrašai perkelti iš archyvo metaduomenų, nuotraukos neperspausdintos.

| Objektas ir susiejimas | Vaizdai ir pagrindas | Kokie požymiai patvirtinti ir kur interpretuota |
|---|---|---|
| 9 · cerkvė, 76210482 | 11969791 (2007, CC BY 2.0), 55035943 (CC BY-SA 3.0), 54197670, 59202645, 59202855 (CC BY 3.0) | Priekinė iškyša į vakarus, siauri langai, trys frontonai, šoninės plokštumos, balta ir mėlyna apdaila. Puošybos žingsnis, aukštis ir angokraščių gylis apytiksliai. [Miesto puslapis](https://renginiai.druskininkai.lt/vieta/488/druskininku-dievo-motinos-ikonos-visu-liudinciuju-dziaugsmas-cerkve) nurodo Laisvės a. 1, profiliai nurodo 2. Numeris ant modelio neužrašytas |
| 3 · Druskininkų tiltas | 46952113, 46952232, 46952175 (2016), 99497607, 99497601, 99497595 (2017), CC BY-SA 4.0 ir CC BY-SA 3.0 pagal įrašus | Važiuojamoji dalis ir apačia atskirtos pagal perspektyvą. Žalios sijos, vertikalūs strypai, vidinis atitvaras ir du šviestuvų lygiai. Žingsnis apskaičiuotas |
| 0 · trumpasis tiltas | 36266418 ir V8 denis | Apdaila procedūrinė. Ilgojo tilto nuotraukos nepriskirtos |
| 4 ir 16 · AQUA, 336277172 | 55949141 ir 52687943, CC BY 3.0 | Geltoni skėčiai ir ištisinės stiklo juostos. Istorinė parko pusė interpretuota ant žaidimo 2–4 segmentų. Antrasis vaizdas rodo parką, jo nepriskyrėme gydyklai pagal koordinates. Bokšto žiedai ir atramos procedūriniai |
| 8 · bažnyčia, 336992740 | 15838697 (2010, CC BY 2.0), 54830495 (CC BY 3.0), 107370225 (2021, CC BY-SA 4.0) | Keturi šoniniai langai, bokšteliai, stogo spalva ir gotikiniai kontūrai. Sienos 0, 18 ir apsidės 23. Tikslios nuožulnių plokštumų viršūnės modeliuotos |
| 1 ir 36 · vila, 537120850 | 107393791 (2021, CC BY-SA 4.0), [muziejus](https://renginiai.druskininkai.lt/vieta/66/druskininku-miesto-muziejus) | Ežero pusės laiptai, bokštelis, baliustrada, balkonas ir laiptų vazonai. Fasado kryptis pagal 9 segmentą. Gatvės pusė interpretuota |
| 21 · Maxima XX, 244061888 | 140409351, CC BY 4.0 | Sienos 1 tamsi apdaila, užrašas ir įėjimo pusė. Tambūro gylis ir stulpeliai apytiksliai |
| 43 · V. Krėvės g., 778771512 | 140026807, CC BY 4.0 | Fasado 2 vitrinos, durys ir spalvų juosta. Želdiniai procedūriniai |
| 58 · Circle K, 200030414 | [Įkeltų vaizdų registras](game/Spots/CircleKEntrance/panorama_reference.json), Vhyt ir XAfG. Papildomas 99516075 (2017, CC BY-SA 4.0) | Aikštelės pusė, stiebai, kamera ir apsaugos. 191° ir 137° yra apytikslės žiūrėjimo kryptys. Datos nežinome. Penkios vartotojo panoramos naudotos tik ankstesniame kvartalo kontekste ir šios vietos patikrai |
| 6 · A4 | 25349528 ir 695492143, [2018 m. publikacija](https://alytausgidas.lt/eismas/26047-prie-ivaziavimo-i-druskininkus-pasitinka-kurorto-zenklas) | Žiedas nuo Merkinės, trys karūnuotos besisukančios pušys ir šviečiantis pavadinimas. Dekoras, šakos ir želdiniai stilizuoti. Įkeltuose kadruose šio žiedo nėra |

Žaidimo pagrindo autorių ir licencijų nuorodos lieka `game/NOTICES.txt`. Jokių papildomų „Google Street View“ atsisiuntimų, automatizuotų užklausų į panoramų paslaugą ar trečiųjų šalių vaizdų įkėlimo į viešą svetainę nebuvo.
