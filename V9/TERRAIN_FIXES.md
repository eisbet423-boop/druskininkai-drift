# Reljefo ir ratų kontaktų pakeitimai

2026-12-26 · [67 pakeisti arba pridėti projekto failai](https://github.com/eisbet423-boop/druskininkai-drift/commit/75ecfce7c663432d9cac1003f57c2a55b7563218) · [Pradinis auditas](TERRAIN_AUDIT.md) · [Pakartojamos patikros](TERRAIN_VALIDATION.md)

## Kaip skaičiuojamas aukštis

1. `BuildTools/terrain.py` atkuria bendrą aukščių lauką iš `game/GIS/index.json`. Skaitomi visi 4 935 langeliai. Atnaujinimui atskirai reikia MASTER_DATA ir GIS_3D archyvų. Žaidimas naudoja jau parengtus duomenis.
2. Patikimos kelių ir kontrolinių taškų liekanos sveriamos vietiškai, atsižvelgiant į mėginių tankį. Laipsniškai mažinamas tik staigus kreivumas prie kelių, apsaugoti ankstesni vietiniai pataisymai. Atskirai tikrinama kelio kryptis stačiuose trikampiuose. Jei profilio nuolydis viršija 18 %, siauroje zonoje ribojama per didelė išilginės išvestinės dalis, korekcija iki 1,5 m šiame žingsnyje. Ji palietė 12 644 mazgus. Tikras šlaitas gali būti status ir po pataisos.
3. Čiurlionio g. pjūvis ties vietiniu tašku (1169, 693), arenos privažiavimas, GRPK 214809 pastato aplinka ir ilgų tiltų prieigos koreguojamos atskirai. Aukščiai tarp turimų atramų apskaičiuoti. Iš viso keisti 363 108 pradinio 16 m lauko taškai. Pirminiai žemėlapio blokai nepakeisti.
4. `game/GIS/grade00.dat`–`grade19.dat` saugo suspaustus 16 bitų aukščius centimetrais. `Roads/Grade.gd` laiko iki 4 eilučių grupių ir iki 40 parengtų laukų. Tarpiniuose mazguose naudojama ribota kubinė interpoliacija su gretimo langelio duomenimis. Stačioje vietoje ji artėja prie tiesinės, kad tarp dviejų aukščių nesusidarytų nauja kupra. `ramps.json` saugo 8 m tinklelio vietines pataisas.
5. `Roads/Terrain.gd` sudaro 49 × 49 taškų tinklą. Važiuojamojoje dalyje fizikos užklausa naudoja tą pačią trikampio įstrižainę kaip vaizdas. Kelių tekstūros lieka ant reljefo. Atskiras analitinis aukščių laukas atlieka važiuojamojo paviršiaus funkciją be antro fizikos kūno po keliu. Reljefo normalės prie ribos ima mėginį ir iš kaimyno.
6. POTATO ir LOW 766 langeliuose be kelių, pastatų, vandens, aikštelių ir pagrindinių objektų gali naudoti 16 m vidinius trikampius. Kraštinių žingsnis išlieka 8 m. Miške smulki geometrija ir fizikos aukštis gali skirtis langelio viduje. MEDIUM ir aukštesniuose profiliuose paliekama 8 m geometrija. `World/Stream.gd` išlaiko laipsnišką įkėlimą, iškėlimą ir instancijų grupavimą.

## Keliai, tiltai ir ženklinimas

`Grade.soil` grąžina grunto aukštį. `Grade.surface` apskaičiuoja važiuojamąjį paviršių, įskaitant paklotą. `Grade.contact` turi papildomą apatinio lygio būseną. Keturios vienodos tiltų nuorodos praleidžiamos ruošiant duomenis. Kiekvienam iš 26 unikalių tiltų sudaromas išilginis profilio masyvas maždaug kas 2 m. Galuose naudojami sausumos aukščiai ir vietiniai nuolydžiai. Arkos išlinkis apskaičiuotas apytiksliai. Ilgosios jungtys yra 36266416 ir 134193397. Trumpojo tilto ID 36266418.

Ties 134193397 apatinė polilinija jungia (−310, −1034) ir (−305, −1011). Aukštis parenkamas remiantis įvažiavimo kryptimi ir ankstesne būsena. Automobilio pasukimas po tiltu nekeičia lygio. `Rendering/Follow.gd` sumažina kameros aukštį. Viršutinio privažiavimo pylimas yra apskaičiuotas. Tai vietinis dviejų lygių sprendimas, bendro visų viadukų automatinio atpažinimo dar nėra. Pataisyta tilto dangos trikampių tvarka, UV ir medžiaga.

`Roads/Paint.gd` kerpa ženklinimą pagal trikampių kraštines ir papildomai dalija prie tiltų. Vieninga formulė `Paint.height = Grade.surface + 0,016 m`. Paklotas pakeltas 0,009 m virš analitinio paviršiaus. Ženklinimo geometrija sujungiama į vieną tinklą grupėje. Nepatvirtintas visų dažų horizontalus tikslumas.

## Atramos ir pastatai

`Roads/Anchors.gd` pririša atpažintas objektų grupes, žibintus, stulpus, bortus, medžius ir tiltų atramas. Ilgi bortai dalijami ties tinklo lūžiais. `Vegetation/Batch.gd` naudoja paviršių statomų automobilių padėčiai ir posvyriui. `Buildings/City.gd`, `Detail/Frontages.gd`, `Detail/Resort.gd`, `Detail/Streets.gd` ir `Spots/CircleKEntrance/Quarter/Quarter.gd` pritaikyti naujoms atramoms. Fasadai iš naujo nekuriami.

Pamatų skaičiavimui imami 65 taškai per atpažintą sieną. Pagrindas pririšamas prie aukštesnio krašto, žemyn pratęsiamas cokolis. Bendrą kampą turintys pastatai jungiami į vieną atramų grupę. Saugomi atskirai modeliuoti objektai. Cokolio ir perkėlimo ribos apsaugo nuo kelių aukštų dirbtinės sienos. `GIS/footings.json` ir `plinth0.dat`–`plinth5.dat` leidžia nuskaityti tik konkretaus langelio pakeitimus. 5 429 pastatų vertikalios korekcijos, iš viso 1 031 keičiamas langelis. 93 galimi įsmigimai tebėra tikrintini.

## Važiuoklė

`Core/Main.gd` fizikos žingsnyje iškviečia `Vehicles/Rig.gd` ratų kontaktus. Keturių ratų aukščiai apibrėžia atraminę plokštumą, išilginį bei skersinį kampą. Kėbulo vertikalus judėjimas tęstinis, su kritiškai slopinama spyruokle ir šlaito greičio įverčiu. Šio įverčio laiko konstanta 80 ms. Spyruoklės parametras 34 s⁻¹. Būsena atstatoma persikėlus į kitą vietą, po atstatymo arba peršokus daugiau kaip 8 m tarp mėginių. Ratų eiga iki 13,5 cm į abi puses. Žolės greičiui koeficientas nepridėtas. Tai simcade sistema su horizontaliu kliūčių kontaktu. Žaidimas netapo pilna 3D standžiųjų kūnų simuliacija.

## „Snow Arena“ · Nemuno kel. 2

**Patikra žaidime** – klavišas `N` arba sąrašo vieta 5. [Stogo palyginimas](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/palyginimas.html?id=5) · [Atramos aikštelėje](https://druskininkai-drift-v9.viridpenguin32.chatgpt.site/palyginimas.html?id=103)

- `Spots/SnowArena.gd` pakeičia seną nuo pastato atsiskyrusią maždaug 430 m plokštę ir klaidingą gretimo aukštuminio pastato tūrį. Identifikatoriai tikrinami prieš pakeitimą. Pagrindinis kontūras 337028316, langelis `-4,-5`, 13 kraštinių, 24 196,75 m². Šoninis korpusas 528608484, `-4,-6`, 6 kraštinės, 4 552 m².
- Ašies pradžia (−1354, −1789,25), kryptis XZ (0,887165, −0,461453), apie 62,5° nuo šiaurės. Žemyn leidžiamasi į šiaurės rytus. Stogo aukštis skaičiuojamas kiekvienai viršūnei iš projekcijos į šią ašį. Visas pastatas nepasukamas apie X ar Z. Skersinis pagrindinės salės posvyris nulinis. Gretimas pastatas turi atskirą stogo plokštumą.
- Pagal GRPK 676173 grunto mediana 111,64 m, pastato aukščio mediana 17,69 m, paviršiaus 10 ir 90 procentiliai 102,21 ir 156,92 m. Tai skirtingi statistiniai rodikliai. Iš vienos medianos negalima nustatyti ilgo stogo krypties. Naudotas 0,5 m ortofotografinis vaizdas ir 2014-11-05 nuotrauka `36638304.jpg` iš PHOTOS archyvo kaip santvarų orientyras.
- **Apytikslė dalis** – lūžiai ties 32 ir 393 m, tarp jų 15,4 % išilginis nuolydis, apie 8,75°. Žaidimo Y kinta nuo 63,8 iki 8,206 m. Santvaros, laiptinė, fasado juostos, kolonų skerspjūviai ir privažiavimo nuolydis apskaičiuoti. Vienos vietos panoramos ar geodezinio stogo pjūvio neturėta.
- Uždaros dalies horizontalus susidūrimo kontūras prasideda ties 122 m. Iki jo tikrinamos 32 kolonos ir laiptinės tūris. Pačiam stogui tūrinė automobilio kolizija nesukurta. Patikros rezultatai aprašyti [atskirai](TERRAIN_VALIDATION.md).

## Kiti failai

`game/project.godot` ir `UI/Hud.gd` rodo „Alpha 9“ bei arenos klavišą. `BuildTools/grade_path.py` parengia `Tests/grade_path.json`. Patikros yra `Tests/BaseSurvey.gd`, `RoadSurvey.gd`, `SurfaceAudit.gd`, `GradePath.gd`, `GradeTour.gd`, `Passage.gd`, `HallCheck.gd` ir atnaujintas `Quarter.gd`. Pridėti Godot resursų identifikatoriai. Visas kelių sąrašas yra patikros paketo `files.txt`.
