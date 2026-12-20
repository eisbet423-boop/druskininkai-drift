# Tolimesni konkretūs darbai

**Po Alpha 4.** Pirmiausia patikrinti M. K. Čiurlionio g. 50 prieigų aukščius, senųjų perėjos juostų persidengimą ir laiptų kontaktus. Nufotografuotoms sienoms susieti realias nuotraukas pagal kryptį ir pastato ID. Papildyti tris likusius automobilius, atskirai patikrinti posūkius ir stiklo atspindžius. Toliau lyginti su `Tests/Block.gd` kadrais ir `GRAPHICS.md`. Procedūrinių fasadų automatiškai neperkelti į patvirtintus.

## Našumas ir likusios funkcijos

1. Sukurti fiksuotą važiavimo maršrutą nuo „Aido“ iki Druskonio. Tikrame i5-4200U su 4 GB išmatuoti 1280 × 720 POTATO, 1 % žemiausių kadrų, p95 ir p99 kadrų laiką, sistemos RAM ir GPU. Užfiksuoti tvarkyklę ir raišką. Dabartinis diagnostikos skydelis rodo tik prieinamus variklio rodiklius.
2. GPU testams paleisti `--rendering-method gl_compatibility`, `mobile` ir `forward_plus` su tais pačiais kadrais. Atskirai patikrinti šlapią asfaltą, nakties ekspoziciją, permatomas medžių lajas. Parengti occluder geometrijas iš stambių nepermatomų fasadų ir pamatuoti naudą.
3. Išskaidyti didžiųjų dalių pagrindinės gijos `attach_tile` į ribotos trukmės darbus. Mažinti `common.dat` pradžios kainą, padalinti atlasus pagal pareikalavimą, įdiegti atskirą artimą eismo LOD ir sujungti likusius vienodos medžiagos skydus.
4. Su `sources.json` ir privačiu `inventory.ndjson.gz` sutikrinti pastato UID, sieną, foto kryptį ir datą. Naujausius nesutampančius fasadus patvirtinti rankiniu būdu. Nenaudoti GPS taško kaip automatinio artimiausio fasado pasirinkimo. Pakartotinai patikrinti kelio nuolydžius ir 30 tiltų, ypač virš vandens.
5. Atkartoti V8 kontaktų testus su dideliu greičiu, slystant į sieną, susiduriant su eismu bei persikeliant į visas 59 vietas. Patikrinti juostų, ženklų, pirmumo ir sustojimų logiką. Suderinti pakabos bei kėbulo atsaką. Perkelti trūkstamas lipdukų tekstūras ir atskiro garažo peržiūrą.
6. Patikrinti Android kelių pirštų įvestį ir realų XInput pultelį. Pridėti daugiau minimapo sluoksnių. Pakeitus `V9/game`, išsaugoti į `godot-v9` ir palyginti naujos Actions patikros žurnalus su `TEST_RESULTS.md`. Nuolatinio puslapio atnaujinimas atliekamas atskirai nuo CI, kad nekistų galimas ankstesnis Pages puslapis.

