# Tolimesni konkretūs darbai

## Alpha 9 · 2026-12-26

1. Surikiuoti `RoadSurvey.gd` išvestį pagal naujus >40 cm žingsnius, juos sieti su kelio klase ir nuolydžio matavimais. Pirmoji didžiausia likusi žyma X −3392,5, Z 7954,5.
2. Tikrinti ID 493359352, 244057500, 784080402, likusias atramas bei 126 neatpažintas kraštines. Atskirti dalinius rūsius nuo tikro įsmigimo. Patikrinti perėjų kryptį ir bortų horizontalų sutapimą.
3. Profiliuoti `Stream.advance` etapais. Pirmiausia tirti bortų pjaustymą, ženklinimą ir retai keičiamus atramų skaičiavimus. Palyginti ilgos sesijos RSS ir tekstūrų atlaisvinimą uždarant.
4. Su nepriklausomais matavimais patvirtinti arenos išilginį pjūvį, vandens altitudes ir kelių aukščius. Baigti vientisą apvažiavimą ir POTATO aparatinę patikrą.

[Visos zonos auditas](TERRAIN_AUDIT.md) · [Pakeisti failai ir metodas](TERRAIN_FIXES.md) · [Testai](TERRAIN_VALIDATION.md)

## Alpha 5 · 2026-12-21

1. Patikrinti 4 GB Windows kompiuterį su `FPS.cmd`, eismu ir ilgesne kelione. Tirti LOW kadrų dažnio sumažėjimą bei MEDIUM proceso atminties piką. Atskirai matuoti didžiausią vieno paviršiaus, gatvės grupės ir GPU tekstūros įkėlimo laiką. 3,5 ms riba dar viršijama.
2. Pagal `review.csv` ir 59 faktinius kadrus išmatuoti „Aido“ pakopas bei perėjų aukščius. Reikia naujesnių teisėtai naudotinų „Maxima XX“, Sportland, Eurovaistinės ir AQUA fasadų vaizdų. Kiekvienam išsaugoti fotografavimo vietą, datą, azimutą, UID ir matomą sieną. Nepriskirti vien pagal artumą.
3. Patikrinti pastatų aukščius ir stogus nepriklausomai, išspręsti Šv. Jokūbo g. 17 pavadinimą, sutvarkyti aikštelių bei tvorų tęstinumą, vietomis siauras kamerų trajektorijas ir pakrantes. Ypač svarbios vietos 2, 22, 24, 30, 34, 47 ir 50. Peržiūrėti 59 vietas naktį su eismu.
4. Toliau modeliuoti salonus ir kėbulus. Su tuo pačiu valdikliu palyginti V8 ir V9 sukibimą, pakabą ir slydimą. Patikrinti visų režimų garsą bei meniu.
5. Atskirai išbandyti Forward+ aukštos kokybės režimus ir Mobile. Išlaikyti Compatibility atsarginį kelią. Stebėti, kad Web neprarastų vienos gijos palaikymo. Prieš kitą versiją pakartoti `TEST_RESULTS.md` komandas.

---

## Ankstesnių versijų archyvas

**Po Alpha 4.** Pirmiausia patikrinti M. K. Čiurlionio g. 50 prieigų aukščius, senųjų perėjos juostų persidengimą ir laiptų kontaktus. Nufotografuotoms sienoms susieti realias nuotraukas pagal kryptį ir pastato ID. Papildyti tris likusius automobilius, atskirai patikrinti posūkius ir stiklo atspindžius. Toliau lyginti su `Tests/Block.gd` kadrais ir `GRAPHICS.md`. Procedūrinių fasadų automatiškai neperkelti į patvirtintus.

## Našumas ir likusios funkcijos

1. Sukurti fiksuotą važiavimo maršrutą nuo „Aido“ iki Druskonio. Tikrame i5-4200U su 4 GB išmatuoti 1280 × 720 POTATO, 1 % žemiausių kadrų, p95 ir p99 kadrų laiką, sistemos RAM ir GPU. Užfiksuoti tvarkyklę ir raišką. Dabartinis diagnostikos skydelis rodo tik prieinamus variklio rodiklius.
2. GPU testams paleisti `--rendering-method gl_compatibility`, `mobile` ir `forward_plus` su tais pačiais kadrais. Atskirai patikrinti šlapią asfaltą, nakties ekspoziciją, permatomas medžių lajas. Parengti occluder geometrijas iš stambių nepermatomų fasadų ir pamatuoti naudą.
3. Išskaidyti didžiųjų dalių pagrindinės gijos `attach_tile` į ribotos trukmės darbus. Mažinti `common.dat` pradžios kainą, padalinti atlasus pagal pareikalavimą, įdiegti atskirą artimą eismo LOD ir sujungti likusius vienodos medžiagos skydus.
4. Su `sources.json` ir privačiu `inventory.ndjson.gz` sutikrinti pastato UID, sieną, foto kryptį ir datą. Naujausius nesutampančius fasadus patvirtinti rankiniu būdu. Nenaudoti GPS taško kaip automatinio artimiausio fasado pasirinkimo. Pakartotinai patikrinti kelio nuolydžius ir 30 tiltų, ypač virš vandens.
5. Atkartoti V8 kontaktų testus su dideliu greičiu, slystant į sieną, susiduriant su eismu bei persikeliant į visas 59 vietas. Patikrinti juostų, ženklų, pirmumo ir sustojimų logiką. Suderinti pakabos bei kėbulo atsaką. Perkelti trūkstamas lipdukų tekstūras ir atskiro garažo peržiūrą.
6. Patikrinti Android kelių pirštų įvestį ir realų XInput pultelį. Pridėti daugiau minimapo sluoksnių. Pakeitus `V9/game`, išsaugoti į `godot-v9` ir palyginti naujos Actions patikros žurnalus su `TEST_RESULTS.md`. Nuolatinio puslapio atnaujinimas atliekamas atskirai nuo CI, kad nekistų galimas ankstesnis Pages puslapis.
