# Druskininkai Drift · grafikos darbai

## Alpha 5 · 2026-12-21

### A · M. K. Čiurlionio g. 50

„Aido“ UID `-1,-1#10`, 9 sienos kryptis. Pakopų kliūtis priderinta prie fasado ašių, peržiūrėtos prieigos, apvadai ir dvi perėjos ties (−135,74, −48,37) bei (−136,43, −69,59). Gatvės taškai susieti su `points.csv`, ties (−153,46, −67,52) paliktas suolas ir šiukšliadėžė. Pašalintas nepagrįstas darbo laikas. „Sportland“, „Eurovaistinė“ ir „Maxima X“ paliktos iš ankstesnio sluoksnio. Tinkamo fasado kadro archyve nepatvirtinta. Laiptų aukštis ir iškabų būklė procedūriniai.

### B · centras ir vanduo

„Maxima XX“ gavo skardos siūles, įėjimo stogelį, stiklo dalis ir raides. AQUA turi skirtingas fasado atkarpas ir markizes, paliktas laisvas aptarnavimo kelias. Bažnyčiai pridėtos smailiaarkės angos, varpinės žaliuzės ir stogo detalės. Vila „Linksma“ turi kolonas, laiptus ir baliustradas. „Art Hotel“ balkonai, meno mokyklos portalas, „Vynotekos“ karnizas, „Dalijos“ apvadai, bibliotekos vitrinos, Šv. Jokūbo g. 17 medžio detalės ir „Snow Arena“ galinė dalis yra stilizuoti. Šv. Jokūbo g. 17 archyvo aprašymas ir V8 vietos vardas nesutampa. Nauja vardinė iškaba ten nedėta. Ties „Europa Royale“ startas perkeltas apie 15 m ta pačia kelio atkarpa dėl sankirtos su 76210468.

### C · pagrindiniai keliai

`Streets.gd` naudoja 3 822 šaligatvių ir bortelių atkarpų įrašus, 208 perėjų ar iškilimų taškus, 190 sankryžų ir ženklų kandidatų, 172 stoteles, 87 suolus, 134 gatvės žibintus, 16 šiukšliadėžių, 35 medžių ir 645 lajų įrašus. Tai duomenų eilutės, dalis filtruojama pagal LOD ir kelio plotį. Prie Druskonio panaudota 14 kranto atkarpų. Tiltų turėklai išvesti iš kelių geometrijos. 43 A4 gairių pozicijos apskaičiuotos. Sužymėtos vietos neprilygsta kiekvieno stulpo, suolo ar bortelio geodezinei nuotraukai. Išlieka nebaigtų tvorų, aikštelių ir tuščių tarpų.

### D · keturi automobiliai ir aplinka

V4 turi aukštą sparną, aušinimo angas ir šešių stipinų ratus. E30 gavo siaurą chromo juostą, kampuotą apdailą ir auksinius ratlankius. E36 išlieka „Clubsport“ su dešimties stipinų detalėmis ir atnaujintu signalų valdymu. E46 turi užlenktą bagažinės briauną, pelekus ir išsišakojusius stipinus. Z, X ir H veikia visiems keturiems. Išplečiami esami automobiliai, jų bazinis siluetas ir dalis interjero perimti. Atnaujinti lietaus purslai, asfalto atspindžių stiprumas, lajų detalės ir naktinių šviesų tonas.

| Režimas | Pasaulio spindulys | Gatvės grupė | Papildomi fasadai |
|---|---:|---:|---|
| POTATO | 225 m | 66 m, atrinktos grupės | Baziniai pastatai ir lengviausias orientyrų sluoksnis |
| LOW | 310 m | 78 m | 64 m, vidutinės detalės |
| MEDIUM | 425 m | 125 m | 96 m, arti ir smulkios detalės |
| HIGH | 600 m | 154 m | 131 m |
| ULTRA | 830 m | 179 m | 176 m |

Fasadų artimoji riba 42 m nuo 96 m grupės krašto. Toliau lieka supaprastinta apdaila, už įkėlimo ribos su atsarga lieka V8 tūriai. 251 uždengimo tūris telpa didelių pastatų viduje, jų naudojimas įjungiamas su Forward+ HIGH ir ULTRA. Compatibility ir Web našumo nauda iš šių tūrių neskaičiuojama.

---

## Ankstesnių versijų archyvas

## Dvi atskiros užduotys

1. **Funkcinė migracija**. Alpha 3 perėmė V8.2 geometriją, valdymo principus, suspausto pasaulio duomenis ir konvertavimo įrankius. Funkcijų perkėlimo spragos surašytos MIGRATION_STATUS.md. V8.0.1 HTML saugomas nepakeistas.
2. **Grafika ir turinys**. Alpha 4 turi individualiai modeliuotą kvartalą, vieną detaliau parengtą automobilį ir kitose vietose įkeliamus procedūrinius elementus. Pirminis lyginimas atliktas „Aido“ kvartale, tada įjungta bendroji sistema. Tai bandomoji versija.

## Kaip pamatyti skirtumą

Naują žaidimą pradėk prie „Aido“. Jei ankstesnis išsaugojimas pakeitė parametrus, spausk Esc, rinkis BMW M3 E36, „Drift Chase“, MEDIUM arba HIGH, dieną ir giedrą. Vietų sąraše pasirink „Aidas · M. K. Čiurlionio g.“. Norėdamas pamatyti automobilio priekį, tempk vaizdą pele. Pasirink naktį, lietų, paspausk H ir stabdyk. Z ir X atskirai valdo posūkius.

Privačiame šaltinių archyve aplankas `evidence/` turi tiesiai iš žaidimų išsaugotus PNG ir testų išrašus. `v80.png` ir `v82.png` yra tikrų HTML leidimų ekrano vaizdai. `alpha3-*` yra funkcinio perkėlimo, `block4-*` pirmojo kvartalo bandymo, `finish-*` galutinio Alpha 4 MEDIUM bandymo, `potato4-*` supaprastinto vaizdo, `export-*` išeksportuoto Web leidimo kadrai. Godot kameros padėtis ir automobilis lyginimui sutampa, HTML kameros ir sąsajos skirtumai išliko. Kadrams netaikyta papildoma spalvų korekcija.

## Kas permodeliuota

| Vieta arba dalis | Iki grafikos etapo | Alpha 4 | Tikslumo riba |
|---|---|---|---|
| M. K. Čiurlionio g. 50, 565363908 | V8 tekstūroje nupieštos vitrinos, senasis cokolis | 17 vertikalių laukų, 4 eilės stiklų, tamsi įėjimo grupė, atskiros durys, stogelis, atramos, laiptai, iškabos, skydai, šoninės langų juostos | Kontūras iš žaidimo GIS. Proporcijos derintos vizualiai, stiklo atspindžiai imituojami |
| Stogas ir aplinka | Lygi viršutinė dalis ir retas gatvės apstatymas | Parapetas, techninis tūris, įrangos gaubtai, antena, stovėjimo ir pėsčiųjų juostos, 15 medžių, suolai, šiukšliadėžės, šviestuvai, tvorelė, kelkraščio stulpeliai | Išdėstymas, techninio aukšto tūris, smulkios iškabos ir apželdinimas procedūriniai. Senieji ženklai tebenaudojami |
| M. K. Čiurlionio g. 44, 46, 52, 54 | Plokščios kartotinės tekstūros | Sienų paviršiai, langų rėmai, durys, palangės, parapetai, kai kur balkonai ir lietvamzdžiai | Pritaikyta 565363986, 596958184, 1537213212 ir 569133480. Angų vietos ir balkonai numanomi |
| E36 | Iš V8.2 perkelti atskiri paviršiai, ratai ir žibintai | Nauja priekinė lūpa, slenksčiai, arkų juostos, sparnas su trečiu stabdžio žibintu, difuzoriaus pelekai, metaliniai ratlankių stipinai ir varžtai, veidrodėlių paviršiai, saugos lankai, diržai, vairas ir galvos atramos | Stilizuotas „Clubsport“ variantas ant ankstesnio modelio. Likusioms trims mašinoms šis komplektas netaikomas |
| Stiklas, metalas ir dažai | Bazinės PBR reikšmės | Skaidrus lako sluoksnis, kintantis Fresnelio atspindys, žemesnis metalo šiurkštumas, stiklo aplinkos atspindžio sluoksnis | Aplinka atspindima per dangų ir procedūrinį horizontą. Tikslių gretimų pastatų veidrodinių atspindžių nėra |
| Važiavimas | Paprastas kėbulo kampų artėjimas prie tikslo | Slopinama kėbulo kampų spyruoklė, priekinės ir galinės ašies sukibimo atsakas į apkrovą, oro įtaka, koreguotas kameros atsilikimas | Tai dviejų ašių modelis. Keturių nepriklausomai jėgas skaičiuojančių ratų dar nėra |
| Efektai ir garsas | Padangų dūmai, žymės, krituliai, variklis ir slydimas | Balų šiurkštumas ir raibuliavimas, žvyrkelio dulkės, purslai, avarinės šviesos, vėjo ir lietaus garso sluoksnis, pasirenkama originali sintezuota muzikos kilpa | Dar reikia natūralių garso įrašų ir bandymų su pulteliu |

Fasado vaizdo orientyras yra [Newsec objekto nuotrauka](https://www.newsec.lt/nt/lt/parduodami-investiciniai-projektai-druskininkuose-m-k-ciurlionio-g-50-882). Žaidime nuotrauka neplatinama. Iškabų pavadinimai taip pat buvo V8 fasade. Iškabos ir darbo valandų užrašas neatstoja dabartinio nuomininkų ar jų darbo laiko sąrašo.

## Grafikos lygiai

| Profilis | Pasaulio spindulys | Artimų fasadų atranka | Įprasti skirtumai |
|---|---:|---:|---|
| POTATO | 225 m | išjungta | Išlieka „Aido“ tūris ir pagrindinės iškabos, supaprastintas stiklas, paprastesnės lajos, ribojama 3D raiška, nėra kryptinių šešėlių |
| LOW | 310 m | 65 m | Langų atlasas, papildomi E36 ratlankiai, lajų lapija, pagrindinė gatvės įranga |
| MEDIUM | 425 m | 100 m | Palangės, balkonai, lietvamzdžiai, detalesnės dangos, saulės šešėliai iki 68 m |
| HIGH | 600 m | 131 m | 2× MSAA, ilgesni šešėliai, švytėjimas pagal variklio galimybes, Forward+ režimu SSAO ir uždengimo patikra |
| ULTRA | 830 m | 176 m | Iki 115 % vidinė raiška, 155 m šešėliai, didžiausias augmenijos ir šviesų biudžetas |

Parinkčių skiltyje „Vaizdas ir garsas“ yra atskira vidinės 3D raiškos riba, šešėliai, žemės dangų tekstūrų sluoksniai, efektai, muzika ir aplinkos garsai. POTATO riba 720p. Eismo dalyvių skaičius priklauso nuo profilio kaip ir Alpha 3. Fizikos žingsnis visais režimais 90 Hz. Numatyta Compatibility, Mobile ir Forward+ dar reikia bandyti atskiroje įrangoje.

## Atkūrimas ir plėtra

- `game/Detail/Aidas.tscn` ir `Aidas.gd` užkraunamos tik dalyje `-1,-1`. Orientacija imama iš 26,83 m fasado atkarpos. Konstrukcijos papildytos nekeičiant V8 failo ir važiavimo susidūrimų kontūrų.
- `Kit.gd` jungia pasikartojančias detales pagal medžiagą, formą ir matomumo lygį. `Grove.gd` deterministiškai sudaro lapų bei šakų geometriją. `Clubsport.gd` valdo specialų automobilio komplektą. `Facade.gdshader`, `Coat.gdshader` ir `Indicator.gdshader` tvarko fasado stiklus, automobilio atspindžius ir posūkius.
- `BuildTools/frontages.py` naudoja Python ir NumPy. Iš V9 šaknies vykdoma `python BuildTools/frontages.py /kelias/Druskininkai-V8-auditas.zip`. Rezultatas `game/GIS/frontages.dat` užima 72 620 baitų. Jam tinka tik tų pačių GIS dalių indeksai. Perkonvertavus GIS pakartoti ir šią komandą. Žaidimo ar grafikos kodo pakeitimams jos nereikia.
- `Frontages.gd` skaito aukščius bei numerius, patikrina ID, formuoja 96 m grupes ir iškrauna jas su 42 m atsarga. `Windows.gdshader` naudoja 512 × 128 keturių angų atlasą, `Plaster.gdshader` modeliuoja mūro siūles, tinką ir šešėlius ties briaunomis. Fasadai remiasi jau esančių sienų aukščiais. Nekeičiami reljefas, eismo tinklas ir originalūs stogų nuolydžiai.
- `game/Tests/Block.gd` skirtas matomam langui su OpenGL. Iš V9 paleisti `DD_MODE=2 DD_EXTRA=1 DD_CAPTURE=/tmp/aidas godot --path game --audio-driver Dummy -s res://Tests/Block.gd`. Windows aplinkoje naudoti atitinkamus aplinkos kintamuosius. Alpha 3 atkūrimui naudoti jo kodą su šio bandymo kopija be `DD_EXTRA`.
