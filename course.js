// Lessons added after the first 21. Each line is: word | meaning | sentence with the *word in use* | translation.
// Whole phrases need no sentence. NATIVE-CHECK.md lists them all for a native speaker.
const moreLessons = [
  [
    '🌍',
    'Where I’m from',
    5,
    'Iš (from) takes the genitive. Amerika becomes iš Amerikos.',
    `Lietuva|Lithuania|Gyvenu *Lietuvoje*.|I live in Lithuania.
Amerika|America|Aš iš *Amerikos*.|I’m from America.
Šalis|Country|Lietuva yra graži *šalis*.|Lithuania is a beautiful country.
Lietuvis|Lithuanian (man)|Mano draugas yra *lietuvis*.|My friend is Lithuanian.
Lietuvė|Lithuanian (woman)|Mano mama yra *lietuvė*.|My mom is Lithuanian.
Kalba|Language|Lietuvių *kalba* graži.|The Lithuanian language is beautiful.
Angliškai|In English|Ar kalbate *angliškai*?|Do you speak English?
Mokausi lietuvių kalbos|I’m learning Lithuanian`,
  ],
  [
    '💼',
    'Work and study',
    6,
    'Einu į darbą is movement toward work. Esu darbe means you are already there.',
    `Darbas|Work, job|Einu į *darbą*.|I’m going to work.
Mokykla|School|Vaikas eina į *mokyklą*.|The child goes to school.
Universitetas|University|Studijuoju *universitete*.|I study at a university.
Studentas|Student|Mano brolis yra *studentas*.|My brother is a student.
Mokytojas|Teacher|Jis yra mūsų *mokytojas*.|He is our teacher.
Gydytojas|Doctor|Man reikia *gydytojo*.|I need a doctor.
Biuras|Office|Šiandien dirbu *biure*.|Today I’m working at the office.
Kolega|Colleague|Čia mano *kolega*.|This is my colleague.`,
  ],
  [
    '🔢',
    'Eleven to nineteen',
    5,
    'All of these end in -lika. The thing you count goes in the genitive plural, as in vienuolika eurų.',
    `Vienuolika|Eleven|Man *vienuolika* metų.|I’m eleven years old.
Dvylika|Twelve|Metai turi *dvylika* mėnesių.|A year has twelve months.
Trylika|Thirteen|Jam *trylika* metų.|He is thirteen years old.
Keturiolika|Fourteen|Čia *keturiolika* žmonių.|There are fourteen people here.
Penkiolika|Fifteen|Palaukite *penkiolika* minučių.|Please wait fifteen minutes.
Šešiolika|Sixteen|Jai *šešiolika* metų.|She is sixteen years old.
Septyniolika|Seventeen|Kaina yra *septyniolika* eurų.|The price is seventeen euros.
Aštuoniolika|Eighteen|Mano broliui *aštuoniolika* metų.|My brother is eighteen years old.
Devyniolika|Nineteen|Turiu *devyniolika* eurų.|I have nineteen euros.`,
  ],
  [
    '💯',
    'Twenty to a thousand',
    5,
    'The tens end in -dešimt. After them the thing you count is genitive plural, as in dvidešimt eurų.',
    `Dvidešimt|Twenty|Man *dvidešimt* metų.|I’m twenty years old.
Trisdešimt|Thirty|Laukiau *trisdešimt* minučių.|I waited thirty minutes.
Keturiasdešimt|Forty|Bilietas kainuoja *keturiasdešimt* eurų.|The ticket costs forty euros.
Penkiasdešimt|Fifty|Mano mamai *penkiasdešimt* metų.|My mom is fifty years old.
Šešiasdešimt|Sixty|Valanda turi *šešiasdešimt* minučių.|An hour has sixty minutes.
Septyniasdešimt|Seventy|Mano seneliui *septyniasdešimt* metų.|My grandfather is seventy years old.
Aštuoniasdešimt|Eighty|Batai kainuoja *aštuoniasdešimt* eurų.|The shoes cost eighty euros.
Devyniasdešimt|Ninety|Močiutei *devyniasdešimt* metų.|Grandma is ninety years old.
Šimtas|Hundred|Viešbutis kainuoja *šimtą* eurų.|The hotel costs a hundred euros.
Tūkstantis|Thousand|Čia *tūkstantis* žmonių.|There are a thousand people here.`,
  ],
  [
    '🧑',
    'Describing people',
    2,
    'These are the masculine forms. For a woman, jaunas becomes jauna and gražus becomes graži.',
    `Jaunas|Young|Mano mokytojas *jaunas*.|My teacher is young.
Senas|Old|Čia *senas* namas.|This is an old house.
Aukštas|Tall, high|Mano brolis *aukštas*.|My brother is tall.
Gražus|Beautiful|Vilnius yra *gražus* miestas.|Vilnius is a beautiful city.
Linksmas|Cheerful|Mūsų senelis *linksmas*.|Our grandfather is cheerful.
Protingas|Smart|Tavo sūnus labai *protingas*.|Your son is very smart.
Geras|Good|Tai *geras* filmas.|It’s a good film.
Malonus|Kind, pleasant|Jos brolis labai *malonus*.|Her brother is very kind.`,
  ],
  [
    '😊',
    'Feelings',
    2,
    'A man says pavargęs and a woman says pavargusi. In the same way laimingas becomes laiminga.',
    `Laimingas|Happy|Šiandien esu *laimingas*.|I’m happy today.
Liūdnas|Sad|Kodėl tu *liūdnas*?|Why are you sad?
Pavargęs|Tired|Aš labai *pavargęs*.|I’m very tired.
Alkanas|Hungry|Ar tu *alkanas*?|Are you hungry?
Ištroškęs|Thirsty|Vaikas *ištroškęs*.|The child is thirsty.
Ramus|Calm|Mūsų šuo *ramus*.|Our dog is calm.
Piktas|Angry|Kodėl jis *piktas*?|Why is he angry?
Užsiėmęs|Busy|Šiandien esu *užsiėmęs*.|I’m busy today.`,
  ],
  [
    '👨‍👩‍👧',
    'More family',
    5,
    'Mano never changes its form. Use it for mano sūnus, mano dukra and mano vaikai.',
    `Močiutė|Grandmother|Mano *močiutė* gyvena kaime.|My grandmother lives in the countryside.
Senelis|Grandfather|*Senelis* skaito laikraštį.|Grandfather is reading a newspaper.
Sūnus|Son|Turiu *sūnų*.|I have a son.
Dukra|Daughter|Mano *dukra* eina į mokyklą.|My daughter goes to school.
Vyras|Man, husband|Mano *vyras* dirba mieste.|My husband works in the city.
Žmona|Wife|Čia mano *žmona*.|This is my wife.
Teta|Aunt|Mano *teta* gyvena Kaune.|My aunt lives in Kaunas.
Dėdė|Uncle|Mano *dėdė* yra gydytojas.|My uncle is a doctor.`,
  ],
  [
    '🚪',
    'Welcome to our home',
    1,
    'Užeikite is polite or plural. To one friend you would say Užeik!',
    `Užeikite!|Come in!|Labas, *užeikite*!|Hi, come in!
Sėskitės, prašau|Please sit down
Jauskitės kaip namie|Make yourself at home
Ar norite valgyti?|Would you like to eat?
Labai skanu|It’s very tasty
Aš jau sotus|I’m already full
Ačiū už vakarienę|Thank you for dinner
Buvo malonu susitikti|It was nice to see you`,
  ],
  [
    '🛋️',
    'Around the house',
    6,
    'The locative tells you which room you are in. Virtuvė becomes virtuvėje and butas becomes bute.',
    `Kambarys|Room|Mano *kambarys* mažas.|My room is small.
Virtuvė|Kitchen|Mama yra *virtuvėje*.|Mom is in the kitchen.
Miegamasis|Bedroom|Kur yra *miegamasis*?|Where is the bedroom?
Vonios kambarys|Bathroom|Kur yra *vonios kambarys*?|Where is the bathroom?
Tualetas|Toilet|Atsiprašau, kur *tualetas*?|Excuse me, where is the toilet?
Lova|Bed|Katė miega *lovoje*.|The cat is sleeping in the bed.
Kėdė|Chair|Čia mano *kėdė*.|This is my chair.
Butas|Apartment|Gyvenu *bute*.|I live in an apartment.`,
  ],
  [
    '🎂',
    'Celebrations',
    4,
    'Kalėdos and Velykos are always plural in Lithuanian, even though each is one holiday.',
    `Gimtadienis|Birthday|Šiandien mano *gimtadienis*.|Today is my birthday.
Dovana|Gift|Turiu *dovaną* mamai.|I have a gift for Mom.
Šventė|Celebration|Rytoj bus *šventė*.|There will be a celebration tomorrow.
Kalėdos|Christmas|Per *Kalėdas* būsiu namie.|I’ll be at home over Christmas.
Velykos|Easter|*Velykos* yra pavasarį.|Easter is in spring.
Svečias|Guest|Šiandien turime *svečių*.|We have guests today.
Tortas|Cake|Noriu *torto*.|I want some cake.
Su gimtadieniu!|Happy birthday!`,
  ],
  [
    '🥂',
    'Toasts and wishes',
    5,
    'Wishes use the genitive because linkiu (I wish) is left out. Geros dienos is short for Linkiu geros dienos.',
    `Į sveikatą!|Cheers!
Sveikinu!|Congratulations!|*Sveikinu* su gimtadieniu!|Congratulations on your birthday!
Linksmų Kalėdų!|Merry Christmas!
Laimingų Naujųjų metų!|Happy New Year!
Geros kelionės!|Have a good trip!
Geros dienos!|Have a nice day!
Labanakt!|Good night!|*Labanakt*, mama!|Good night, Mom!
Viso geriausio!|All the best!`,
  ],
  [
    '📅',
    'Days of the week',
    4,
    'To say on Monday, use the accusative with no extra word. Pirmadienis becomes pirmadienį.',
    `Pirmadienis|Monday|Dirbu *pirmadienį*.|I work on Monday.
Antradienis|Tuesday|Susitinkame *antradienį*.|We’re meeting on Tuesday.
Trečiadienis|Wednesday|*Trečiadienį* einu į koncertą.|On Wednesday I’m going to a concert.
Ketvirtadienis|Thursday|Šiandien *ketvirtadienis*.|Today is Thursday.
Penktadienis|Friday|*Penktadienį* būsiu Vilniuje.|On Friday I’ll be in Vilnius.
Šeštadienis|Saturday|*Šeštadienį* nedirbu.|I don’t work on Saturday.
Sekmadienis|Sunday|*Sekmadienį* ilgai miegu.|On Sunday I sleep late.
Savaitgalis|Weekend|Gero *savaitgalio*!|Have a good weekend!`,
  ],
  [
    '⏰',
    'Telling time',
    4,
    'Pusė keturių is literally half of the fourth hour, so it means 3:30 and not 4:30.',
    `Kiek valandų?|What time is it?
Pirma valanda|One o’clock|Dabar *pirma valanda*.|It’s one o’clock now.
Antra valanda|Two o’clock|Susitinkame *antrą valandą*.|We’re meeting at two o’clock.
Trečia valanda|Three o’clock|Traukinys atvyksta *trečią valandą*.|The train arrives at three o’clock.
Pusė keturių|Half past three|Dabar *pusė keturių*.|It’s half past three now.
Valanda|Hour|Palaukite *valandą*.|Please wait an hour.
Minutė|Minute|Palaukite *minutę*.|Please wait a minute.
Per anksti|Too early|Dar *per anksti*.|It’s still too early.`,
  ],
  [
    '🌅',
    'Parts of the day',
    6,
    'Ryte and vakare are locatives, literally in the morning and in the evening.',
    `Rytas|Morning|Šiandien gražus *rytas*.|It’s a beautiful morning today.
Diena|Day|Šiandien graži *diena*.|It’s a beautiful day today.
Vakaras|Evening|Šį *vakarą* būsiu namie.|I’ll be at home this evening.
Naktis|Night|*Naktį* labai tylu.|It’s very quiet at night.
Ryte|In the morning|*Ryte* geriu kavą.|I drink coffee in the morning.
Vakare|In the evening|*Vakare* skaitau knygą.|I read a book in the evening.
Anksti|Early|Keliuosi *anksti*.|I get up early.
Vėlai|Late|Jau *vėlai*.|It’s already late.`,
  ],
  [
    '🌱',
    'January to June',
    4,
    'Months are not capitalized in the middle of a sentence. In January is sausį, the accusative.',
    `Sausis|January|*Sausį* labai šalta.|It’s very cold in January.
Vasaris|February|Mano gimtadienis *vasarį*.|My birthday is in February.
Kovas|March|*Kovą* dar sninga.|It still snows in March.
Balandis|April|*Balandį* dažnai lyja.|It often rains in April.
Gegužė|May|*Gegužę* būsiu Lietuvoje.|I’ll be in Lithuania in May.
Birželis|June|*Birželį* šilta.|It’s warm in June.
Mėnuo|Month|Būsiu Vilniuje *mėnesį*.|I’ll be in Vilnius for a month.
Metai|Year|Gyvenu čia *metus*.|I’ve been living here for a year.`,
  ],
  [
    '🍁',
    'July to December',
    4,
    'Many month names come from nature. Liepa is also a linden tree and lapkritis is when leaves fall.',
    `Liepa|July|*Liepą* važiuoju prie jūros.|In July I go to the seaside.
Rugpjūtis|August|*Rugpjūtį* nedirbu.|I don’t work in August.
Rugsėjis|September|*Rugsėjį* vaikai eina į mokyklą.|Children go to school in September.
Spalis|October|*Spalį* lapai geltoni.|The leaves are yellow in October.
Lapkritis|November|*Lapkritį* tamsu.|It’s dark in November.
Gruodis|December|Kalėdos yra *gruodį*.|Christmas is in December.
Savaitė|Week|Kita *savaitė* bus sunki.|Next week will be hard.
Kitais metais|Next year|*Kitais metais* grįšiu.|I’ll come back next year.`,
  ],
  [
    '🍂',
    'The four seasons',
    4,
    'In summer is vasarą and in winter is žiemą. Time words often take the accusative.',
    `Pavasaris|Spring|*Pavasarį* gieda paukščiai.|Birds sing in spring.
Vasara|Summer|*Vasarą* plaukiu ežere.|In summer I swim in the lake.
Ruduo|Autumn|*Rudenį* dažnai lyja.|It often rains in autumn.
Žiema|Winter|*Žiemą* labai šalta.|It’s very cold in winter.
Karšta|It’s hot|Šiandien labai *karšta*.|It’s very hot today.
Vėsu|It’s cool|Vakare *vėsu*.|It’s cool in the evening.
Tamsu|It’s dark|Lauke jau *tamsu*.|It’s already dark outside.
Lauke|Outside|Vaikai žaidžia *lauke*.|The children are playing outside.`,
  ],
  [
    '💪',
    'Have, want and can',
    1,
    'Turėti, norėti and galėti share a pattern. Compare turiu, noriu and galiu.',
    `Turėti|To have|*Turiu* bilietą.|I have a ticket.
Norėti|To want|*Noriu* valgyti.|I want to eat.
Galėti|To be able to|Ar *gali* padėti?|Can you help?
Kalbėti|To speak|Apie ką *kalbate*?|What are you talking about?
Žinoti|To know (a fact)|*Žinau* atsakymą.|I know the answer.
Suprasti|To understand|Ar *supranti*?|Do you understand?
Mokėti|To pay, to know how|*Moku* grynaisiais.|I’m paying in cash.
Padėti|To help|*Padedu* mamai.|I’m helping Mom.`,
  ],
  [
    '🪥',
    'Daily routine',
    1,
    'Keltis ends in -s because you get yourself up. The ending stays, as in keliuosi.',
    `Keltis|To get up|Ryte *keliuosi* anksti.|I get up early in the morning.
Valgyti|To eat|Ką *valgai*?|What are you eating?
Gerti|To drink|Ryte *geriu* arbatą.|I drink tea in the morning.
Daryti|To do|Ką *darai*?|What are you doing?
Pirkti|To buy|*Perku* duoną.|I’m buying bread.
Gaminti|To cook, to make|Tėtis *gamina* vakarienę.|Dad is making dinner.
Miegoti|To sleep|Katė *miega*.|The cat is sleeping.
Einu namo|I’m going home`,
  ],
  [
    '🎾',
    'Verbs for fun',
    1,
    'Laukti (to wait) and klausyti (to listen) take the genitive. You wait for autobuso and listen to muzikos.',
    `Žaisti|To play|*Žaidžiu* krepšinį.|I play basketball.
Klausyti|To listen|Ar tu *klausai* muzikos?|Do you listen to music?
Rašyti|To write|*Rašau* laišką.|I’m writing a letter.
Mokytis|To learn|*Mokausi* kasdien.|I study every day.
Važiuoti|To go by vehicle|*Važiuoju* į Kauną.|I’m driving to Kaunas.
Laukti|To wait|*Laukiu* autobuso.|I’m waiting for the bus.
Mėgti|To like, to be fond of|*Mėgstu* šokoladą.|I like chocolate.
Šokti|To dance|Mes *šokame* kartu.|We’re dancing together.`,
  ],
  [
    '🍽️',
    'At the restaurant',
    11,
    'Norėčiau plus an infinitive is a polite way to say what you’d like to do.',
    `Restoranas|Restaurant|Einame į *restoraną*.|We’re going to a restaurant.
Meniu|Menu|Ar galima *meniu*?|Could I have the menu?
Staliukas|Table (in a café)|*Staliuką* dviem, prašau.|A table for two, please.
Padavėjas|Waiter|*Padavėjas* labai malonus.|The waiter is very kind.
Užsisakyti|To order|Norėčiau *užsisakyti*.|I’d like to order.
Rekomenduoti|To recommend|Ką *rekomenduojate*?|What do you recommend?
Skanus|Tasty|Šis tortas labai *skanus*.|This cake is very tasty.
Arbatpinigiai|Tip (money)|Čia *arbatpinigiai*.|Here’s a tip.`,
  ],
  [
    '🥟',
    'Lithuanian dishes',
    5,
    'Noriu takes the genitive, so cepelinai becomes noriu cepelinų.',
    `Cepelinai|Stuffed potato dumplings|Noriu *cepelinų*.|I want some cepelinai.
Šaltibarščiai|Cold beet soup|Vasarą valgau *šaltibarščius*.|In summer I eat cold beet soup.
Kugelis|Potato pudding|Močiutė gamina *kugelį*.|Grandma is making potato pudding.
Kibinas|Meat pastry|Vieną *kibiną*, prašau.|One meat pastry, please.
Gira|Kvass|Ar turite *giros*?|Do you have kvass?
Juoda duona|Dark rye bread|Man patinka *juoda duona*.|I like dark rye bread.
Blynai|Pancakes|Vaikai mėgsta *blynus*.|Children like pancakes.
Grietinė|Sour cream|Blynai su *grietine*.|Pancakes with sour cream.`,
  ],
  [
    '🍗',
    'Main ingredients',
    8,
    'Su (with) takes the instrumental. Ryžiai becomes su ryžiais and sviestas becomes su sviestu.',
    `Mėsa|Meat|Aš nevalgau *mėsos*.|I don’t eat meat.
Vištiena|Chicken (meat)|Norėčiau *vištienos*.|I’d like some chicken.
Žuvis|Fish|Vakarienei bus *žuvis*.|There will be fish for dinner.
Kiaušinis|Egg|Pusryčiams valgau *kiaušinį*.|I eat an egg for breakfast.
Bulvė|Potato|Perku *bulves*.|I’m buying potatoes.
Ryžiai|Rice|Vištiena su *ryžiais*.|Chicken with rice.
Salotos|Salad|Noriu *salotų*.|I want some salad.
Sviestas|Butter|Duona su *sviestu*.|Bread with butter.`,
  ],
  [
    '🍓',
    'Fruit and vegetables',
    5,
    'Be (without) takes the genitive. Svogūnai becomes be svogūnų.',
    `Pomidoras|Tomato|Perku *pomidorus*.|I’m buying tomatoes.
Agurkas|Cucumber|Salotos su *agurkais*.|Salad with cucumbers.
Morka|Carrot|Arklys valgo *morką*.|The horse is eating a carrot.
Svogūnas|Onion|Be *svogūnų*, prašau.|Without onions, please.
Braškė|Strawberry|Birželį valgome *braškes*.|We eat strawberries in June.
Bananas|Banana|Vaikas valgo *bananą*.|The child is eating a banana.
Citrina|Lemon|Arbata su *citrina*.|Tea with lemon.
Grybas|Mushroom|Miške yra *grybų*.|There are mushrooms in the forest.`,
  ],
  [
    '🍰',
    'Drinks and sweets',
    5,
    'Some of a drink takes the genitive, as in alaus, vyno and sulčių.',
    `Alus|Beer|Norėčiau *alaus*.|I’d like some beer.
Vynas|Wine|Taurę *vyno*, prašau.|A glass of wine, please.
Sultys|Juice|Vaikas geria *sultis*.|The child is drinking juice.
Cukrus|Sugar|Kava be *cukraus*.|Coffee without sugar.
Šokoladas|Chocolate|Man patinka *šokoladas*.|I like chocolate.
Ledai|Ice cream|Ar nori *ledų*?|Do you want ice cream?
Pyragas|Pie|Obuolių *pyragas* labai skanus.|The apple pie is very tasty.
Medus|Honey|Arbata su *medumi*.|Tea with honey.`,
  ],
  [
    '😋',
    'How does it taste?',
    2,
    'The adjective follows the noun’s gender. Saldus obuolys, but saldi arbata.',
    `Maistas|Food|Lietuviškas *maistas* skanus.|Lithuanian food is tasty.
Saldus|Sweet|Šis obuolys *saldus*.|This apple is sweet.
Sūrus|Salty|Šis sūris per *sūrus*.|This cheese is too salty.
Rūgštus|Sour|Šis obuolys labai *rūgštus*.|This apple is very sour.
Aštrus|Spicy, sharp|Ar šis maistas *aštrus*?|Is this food spicy?
Karštas|Hot|Atsargiai, puodelis *karštas*.|Careful, the cup is hot.
Šaltas|Cold|Mano alus *šaltas*.|My beer is cold.
Šviežias|Fresh|Ar pyragas *šviežias*?|Is the pie fresh?`,
  ],
  [
    '🙋',
    'Ordering your way',
    5,
    'A woman says Aš vegetarė and Esu alergiška.',
    `Aš vegetaras|I’m a vegetarian
Be mėsos, prašau|Without meat, please
Dar vieną, prašau|One more, please
Man to paties|The same for me
Ar galima mokėti kortele?|Can I pay by card?
Išsinešti, prašau|To go, please
Esu alergiškas riešutams|I’m allergic to nuts
Viskas buvo labai skanu|Everything was very tasty`,
  ],
  [
    '🏰',
    'In the Old Town',
    6,
    'Per (across) takes the accusative. Tiltas becomes per tiltą.',
    `Senamiestis|Old town|Viešbutis yra *senamiestyje*.|The hotel is in the old town.
Gatvė|Street|Kokia čia *gatvė*?|What street is this?
Aikštė|Square|Susitinkame *aikštėje*.|We’re meeting in the square.
Bažnyčia|Church|Matau seną *bažnyčią*.|I see an old church.
Pilis|Castle|*Pilis* yra ant kalno.|The castle is on the hill.
Tiltas|Bridge|Einame per *tiltą*.|We’re walking across the bridge.
Muziejus|Museum|Šiandien *muziejus* nedirba.|The museum is closed today.
Parkas|Park|Šuo bėga *parke*.|The dog is running in the park.`,
  ],
  [
    '🚌',
    'Getting places',
    8,
    'How you travel is the instrumental with no extra word, as in dviračiu and autobusu.',
    `Stotelė|Bus stop|Kur yra *stotelė*?|Where is the bus stop?
Oro uostas|Airport|Važiuoju į *oro uostą*.|I’m going to the airport.
Taksi|Taxi|Man reikia *taksi*.|I need a taxi.
Troleibusas|Trolleybus|Laukiu *troleibuso*.|I’m waiting for the trolleybus.
Dviratis|Bicycle|Važiuoju *dviračiu*.|I’m going by bicycle.
Automobilis|Car|Mano *automobilis* raudonas.|My car is red.
Kelias|Road, way|Ar žinai *kelią*?|Do you know the way?
Kelionė|Trip|*Kelionė* buvo ilga.|The trip was long.`,
  ],
  [
    '📍',
    'Where exactly?',
    6,
    'Į kairę is a direction to turn. Kairėje tells you something is on the left.',
    `Kairėje|On the left|Muziejus yra *kairėje*.|The museum is on the left.
Dešinėje|On the right|Stotelė yra *dešinėje*.|The bus stop is on the right.
Arti|Near|Parkas yra *arti*.|The park is near.
Toli|Far|Ar stotis *toli*?|Is the station far?
Šalia|Next to|Kavinė yra *šalia* parko.|The café is next to the park.
Už kampo|Around the corner|Vaistinė yra *už kampo*.|The pharmacy is around the corner.
Centre|In the centre|Gyvenu miesto *centre*.|I live in the city centre.
Tarp|Between|Kavinė yra *tarp* parko ir upės.|The café is between the park and the river.`,
  ],
  [
    '🏨',
    'At the hotel',
    7,
    'Man reikia (I need) takes the genitive, so rankšluostis becomes man reikia rankšluosčio.',
    `Viešbutis|Hotel|Kur yra mūsų *viešbutis*?|Where is our hotel?
Rezervacija|Reservation|Turiu *rezervaciją*.|I have a reservation.
Pasas|Passport|Čia mano *pasas*.|Here is my passport.
Bagažas|Luggage|Kur mano *bagažas*?|Where is my luggage?
Rankšluostis|Towel|Man reikia *rankšluosčio*.|I need a towel.
Liftas|Elevator|*Liftas* neveikia.|The elevator isn’t working.
Slaptažodis|Password|Koks yra *slaptažodis*?|What is the password?
Dvi naktys|Two nights|Būsiu čia *dvi naktis*.|I’ll be here for two nights.`,
  ],
  [
    '🆘',
    'When things go wrong',
    9,
    'Pasiklydau and pamečiau are past forms. The ending -au tells you it happened to me.',
    `Padėkite!|Help!|*Padėkite* man, prašau.|Help me, please.
Aš pasiklydau|I’m lost
Pamečiau telefoną|I lost my phone
Skambinkite policijai|Call the police
Man reikia pagalbos|I need help
Kur yra artimiausia vaistinė?|Where is the nearest pharmacy?
Pavėlavau į traukinį|I missed the train
Atsargiai!|Careful!|*Atsargiai*, čia slidu!|Careful, it’s slippery here!`,
  ],
  [
    '🛍️',
    'Shopping',
    5,
    'Neturiu takes the genitive. Pinigai becomes neturiu pinigų.',
    `Parduotuvė|Shop|Ar *parduotuvė* atidaryta?|Is the shop open?
Pinigai|Money|Neturiu *pinigų*.|I don’t have any money.
Euras|Euro|Tai kainuoja vieną *eurą*.|It costs one euro.
Čekis|Receipt|Ar norite *čekio*?|Would you like the receipt?
Maišelis|Bag|Ar reikia *maišelio*?|Do you need a bag?
Nuolaida|Discount|Ar yra *nuolaida*?|Is there a discount?
Dydis|Size|Koks jūsų *dydis*?|What is your size?
Turgus|Market|Perku obuolius *turguje*.|I buy apples at the market.`,
  ],
  [
    '👕',
    'Clothes',
    2,
    'Marškiniai, kelnės and batai are plural, so their adjectives are plural too.',
    `Marškiniai|Shirt|Perku baltus *marškinius*.|I’m buying a white shirt.
Kelnės|Trousers|Šios *kelnės* per ilgos.|These trousers are too long.
Suknelė|Dress|Tavo *suknelė* graži.|Your dress is beautiful.
Batai|Shoes|Mano *batai* šlapi.|My shoes are wet.
Striukė|Jacket|Kur mano *striukė*?|Where is my jacket?
Kepurė|Hat|Žiemą reikia *kepurės*.|You need a hat in winter.
Šalikas|Scarf|Močiutė mezga *šaliką*.|Grandma is knitting a scarf.
Kojinės|Socks|Man reikia šiltų *kojinių*.|I need warm socks.`,
  ],
  [
    '🎨',
    'Colours',
    2,
    'Colours change like other adjectives. Baltas sniegas, but balta katė.',
    `Baltas|White|Sniegas *baltas*.|The snow is white.
Juodas|Black|Mano šuo *juodas*.|My dog is black.
Raudonas|Red|Perku *raudoną* automobilį.|I’m buying a red car.
Mėlynas|Blue|Ežeras *mėlynas*.|The lake is blue.
Žalias|Green|Miškas *žalias*.|The forest is green.
Geltonas|Yellow|Autobusas *geltonas*.|The bus is yellow.
Rudas|Brown|Šis stalas *rudas*.|This table is brown.
Pilkas|Grey|Šiandien dangus *pilkas*.|The sky is grey today.`,
  ],
  [
    '📏',
    'Big and small',
    2,
    'Per means too much here. Per didelis is too big and per brangus is too expensive.',
    `Didelis|Big|Vilnius yra *didelis* miestas.|Vilnius is a big city.
Mažas|Small|Mūsų butas *mažas*.|Our apartment is small.
Naujas|New|Čia mano *naujas* telefonas.|This is my new phone.
Brangus|Expensive|Šis viešbutis *brangus*.|This hotel is expensive.
Pigus|Cheap|Šis bilietas *pigus*.|This ticket is cheap.
Ilgas|Long|Tai *ilgas* filmas.|It’s a long film.
Trumpas|Short|Šis laiškas *trumpas*.|This letter is short.
Kitas|Another, next|Norėčiau *kito* dydžio.|I’d like another size.`,
  ],
  [
    '🖐️',
    'The body',
    4,
    'Man skauda galvą is literally it hurts me the head. The part that hurts is accusative.',
    `Galva|Head|Man skauda *galvą*.|My head hurts.
Ranka|Hand, arm|Duok man *ranką*.|Give me your hand.
Koja|Leg, foot|Man skauda *koją*.|My leg hurts.
Akis|Eye|Jos *akys* žalios.|Her eyes are green.
Ausis|Ear|Man skauda *ausį*.|My ear hurts.
Dantis|Tooth|Man skauda *dantį*.|My tooth hurts.
Pilvas|Stomach|Man skauda *pilvą*.|My stomach hurts.
Širdis|Heart|Mano *širdis* Lietuvoje.|My heart is in Lithuania.`,
  ],
  [
    '🤒',
    'Feeling unwell',
    5,
    'Nuo plus the genitive names what a medicine is for, as in vaistai nuo kosulio.',
    `Aš sergu|I’m sick
Vaistai|Medicine|Geriu *vaistus*.|I’m taking medicine.
Vaistinė|Pharmacy|Einu į *vaistinę*.|I’m going to the pharmacy.
Ligoninė|Hospital|Kur yra *ligoninė*?|Where is the hospital?
Temperatūra|Temperature, fever|Ar turi *temperatūros*?|Do you have a fever?
Sloga|Runny nose|Turiu *slogą*.|I have a runny nose.
Kosulys|Cough|Man reikia vaistų nuo *kosulio*.|I need medicine for a cough.
Man jau geriau|I’m feeling better already`,
  ],
  [
    '🎬',
    'Hobbies',
    6,
    'Einu į teatrą uses the accusative because the theatre is where you are headed.',
    `Filmas|Film|Žiūrime *filmą*.|We’re watching a film.
Teatras|Theatre|Vakare einame į *teatrą*.|We’re going to the theatre in the evening.
Nuotrauka|Photo|Čia mano šeimos *nuotrauka*.|This is a photo of my family.
Žaidimas|Game|Man patinka šis *žaidimas*.|I like this game.
Šokis|Dance|Tai lietuviškas *šokis*.|This is a Lithuanian dance.
Sportas|Sport|Man patinka *sportas*.|I like sport.
Atostogos|Vacation|Mano *atostogos* liepą.|My vacation is in July.
Laisvalaikis|Free time|Ką veiki *laisvalaikiu*?|What do you do in your free time?`,
  ],
  [
    '🌳',
    'Nature',
    6,
    'Ant (on) takes the genitive. Stogas becomes ant stogo and kalnas becomes ant kalno.',
    `Medis|Tree|Katė miega po *medžiu*.|The cat is sleeping under a tree.
Gėlė|Flower|Perku *gėles* mamai.|I’m buying flowers for Mom.
Paukštis|Bird|*Paukštis* gieda.|The bird is singing.
Arklys|Horse|Matau baltą *arklį*.|I see a white horse.
Gandras|Stork|*Gandras* stovi ant stogo.|The stork is standing on the roof.
Dangus|Sky|Šiandien *dangus* giedras.|The sky is clear today.
Kalnas|Hill, mountain|Lipame į *kalną*.|We’re climbing the hill.
Kaimas|Village, countryside|Vasarą gyvename *kaime*.|In summer we live in the countryside.`,
  ],
  [
    '📱',
    'Phone and internet',
    8,
    'Dirbu kompiuteriu uses the instrumental because the computer is your tool.',
    `Telefonas|Phone|Kur mano *telefonas*?|Where is my phone?
Kompiuteris|Computer|Dirbu *kompiuteriu*.|I work on a computer.
Internetas|Internet|*Internetas* neveikia.|The internet isn’t working.
Žinutė|Message|Rašau *žinutę*.|I’m writing a message.
Laiškas|Letter|Gavau *laišką*.|I got a letter.
Numeris|Number|Koks tavo *numeris*?|What’s your number?
Adresas|Address|Koks jūsų *adresas*?|What’s your address?
Paskambink man|Call me`,
  ],
  [
    '❓',
    'Question words',
    3,
    'These words start a question by themselves. You don’t need ar when you use one of them.',
    `Kas?|Who? What?|*Kas* čia?|Who is it?
Kur?|Where?|*Kur* tu esi?|Where are you?
Kada?|When?|*Kada* atvažiuosi?|When will you arrive?
Kodėl?|Why?|*Kodėl* mokaisi lietuvių kalbos?|Why are you learning Lithuanian?
Kaip?|How?|*Kaip* tai pasakyti?|How do you say that?
Kiek?|How much? How many?|*Kiek* tai kainuoja?|How much does it cost?
Kuris?|Which one?|*Kuris* autobusas važiuoja į centrą?|Which bus goes to the centre?
Su kuo?|With whom?|*Su kuo* tu gyveni?|Who do you live with?`,
  ],
  [
    '🔗',
    'Little words that connect',
    5,
    'Be takes the genitive, just like a negative does. Cukrus becomes be cukraus.',
    `Ir|And|Čia mama *ir* tėtis.|Here are Mom and Dad.
Bet|But|Šalta, *bet* gražu.|It’s cold but beautiful.
Arba|Or|Noriu kavos *arba* arbatos.|I want coffee or tea.
Nes|Because|Esu namie, *nes* sergu.|I’m at home because I’m sick.
Be|Without|Arbata *be* cukraus.|Tea without sugar.
Labai|Very|Čia *labai* gražu.|It’s very beautiful here.
Tik|Only|Turiu *tik* penkis eurus.|I only have five euros.
Taip pat|Also|Aš *taip pat* iš Amerikos.|I’m also from America.`,
  ],
  [
    '🔁',
    'How often?',
    3,
    'Niekada needs a negative verb too. Niekada nevalgau is literally never I don’t eat.',
    `Visada|Always|*Visada* geriu kavą.|I always drink coffee.
Dažnai|Often|*Dažnai* einu į parką.|I often go to the park.
Kartais|Sometimes|*Kartais* dirbu namie.|Sometimes I work at home.
Niekada|Never|*Niekada* nevalgau mėsos.|I never eat meat.
Jau|Already|Aš *jau* čia.|I’m already here.
Dar|Still, yet|Jis *dar* miega.|He’s still sleeping.
Greitai|Soon, quickly|*Greitai* būsiu.|I’ll be there soon.
Kasdien|Every day|*Kasdien* geriu arbatą.|I drink tea every day.`,
  ],
  [
    '💭',
    'Saying what you think',
    7,
    'The person who likes something is dative. Man patinka is literally it appeals to me.',
    `Man patinka|I like it|*Man patinka* šis miestas.|I like this city.
Man nepatinka|I don’t like it|*Man nepatinka* pienas.|I don’t like milk.
Sutinku|I agree|Taip, *sutinku*.|Yes, I agree.
Nesutinku|I disagree|Atsiprašau, bet *nesutinku*.|Sorry, but I disagree.
Manau, kad taip|I think so
Tikrai?|Really?|*Tikrai*? Aš nežinojau.|Really? I didn’t know.
Žinoma|Of course|*Žinoma*, padėsiu.|Of course I’ll help.
Puiku|Great|*Puiku*, ačiū!|Great, thank you!`,
  ],
  [
    '👥',
    'Mine and yours',
    5,
    'These words keep one form. Mano works with a brother, a sister or a house.',
    `Mano|My|Čia *mano* draugas.|This is my friend.
Tavo|Your (one friend)|Kur *tavo* šeima?|Where is your family?
Jo|His|*Jo* vardas Tomas.|His name is Tomas.
Jos|Her|*Jos* vardas Eglė.|Her name is Eglė.
Mūsų|Our|*Mūsų* namas senas.|Our house is old.
Jūsų|Your (polite or plural)|Koks *jūsų* vardas?|What is your name?
Jų|Their|*Jų* vaikai maži.|Their children are small.
Vardas|Name|Koks tavo *vardas*?|What’s your name?`,
  ],
]

// Sentences for the words in the first 21 lessons.
const firstSentences = `Labas|*Labas*, Jonai!|Hi, Jonas!
Iki|*Iki* rytojaus!|See you tomorrow!
Ačiū|*Ačiū* už pagalbą.|Thank you for the help.
Prašau|Vieną bilietą, *prašau*.|One ticket, please.
Atsiprašau|*Atsiprašau*, kur yra stotis?|Excuse me, where is the station?
Taip|*Taip*, man patinka.|Yes, I like it.
Ne|*Ne*, ačiū.|No, thank you.
Gerai|Man viskas *gerai*.|Everything is fine with me.
Vienas|Čia tik *vienas* kambarys.|There is only one room here.
Du|Turiu *du* brolius.|I have two brothers.
Trys|Čia yra *trys* knygos.|There are three books here.
Keturi|Čia *keturi* bilietai.|Here are four tickets.
Penki|Čia *penki* namai.|There are five houses here.
Šeši|Turiu *šešis* eurus.|I have six euros.
Septyni|Savaitė turi *septynias* dienas.|A week has seven days.
Aštuoni|Turiu *aštuonis* eurus.|I have eight euros.
Devyni|Tortas kainuoja *devynis* eurus.|The cake costs nine euros.
Dešimt|Bilietas kainuoja *dešimt* eurų.|The ticket costs ten euros.
Į kairę|Pasukite *į kairę*.|Turn left.
Į dešinę|Pasukite *į dešinę*.|Turn right.
Tiesiai|Eikite *tiesiai*.|Go straight ahead.
Čia|Aš gyvenu *čia*.|I live here.
Ten|Mano namas yra *ten*.|My house is over there.
Šeima|Mano *šeima* čia.|My family is here.
Mama|Čia mano *mama*.|This is my mom.
Tėtis|Mano *tėtis* dirba namie.|My dad works at home.
Sesuo|Mano *sesuo* gyvena Vilniuje.|My sister lives in Vilnius.
Brolis|Turiu *brolį*.|I have a brother.
Seneliai|Mano *seneliai* gyvena kaime.|My grandparents live in the countryside.
Miškas|Einu į *mišką*.|I’m going to the forest.
Ežeras|Matau *ežerą*.|I see a lake.
Upė|Matau *upę*.|I see a river.
Saulė|Šviečia *saulė*.|The sun is shining.
Lietus|Man nepatinka *lietus*.|I don’t like the rain.
Jūra|Plaukiu *jūroje*.|I’m swimming in the sea.
Daina|Klausau *dainos*.|I’m listening to a song.
Muzika|Man patinka *muzika*.|I like music.
Dainininkė|Klausau *dainininkės*.|I’m listening to the singer.
Koncertas|Einu į *koncertą*.|I’m going to a concert.
Balsas|Man patinka jos *balsas*.|I like her voice.
Krepšinis|Ar tau patinka *krepšinis*?|Do you like basketball?
Kamuolys|Kur yra *kamuolys*?|Where is the ball?
Taškas|Mes laimėjome vienu *tašku*.|We won by one point.
Komanda|Mūsų *komanda* laimėjo.|Our team won.
Žaidėjas|Jis geras *žaidėjas*.|He is a good player.
Futbolas|Žaidžiu *futbolą*.|I play football.
Įvartis|Tai buvo gražus *įvartis*.|That was a beautiful goal.
Vartininkas|Mūsų *vartininkas* labai geras.|Our goalkeeper is very good.
Stadionas|Einu į *stadioną*.|I’m going to the stadium.
Rungtynės|*Rungtynės* šiandien.|The match is today.
Sirgalius|Aš esu krepšinio *sirgalius*.|I’m a basketball fan.
Duona|Noriu *duonos*.|I want some bread.
Pienas|Kava su *pienu*, prašau.|Coffee with milk, please.
Sūris|Man patinka *sūris*.|I like cheese.
Obuolys|Valgau *obuolį*.|I’m eating an apple.
Kaina|Kokia *kaina*?|What is the price?
Traukinys|*Traukinys* jau čia.|The train is already here.
Autobusas|Važiuoju *autobusu*.|I’m going by bus.
Bilietas|Turiu *bilietą*.|I have a ticket.
Stotis|*Stotis* yra ten.|The station is over there.
Miestas|Dirbu *mieste*.|I work in the city.
Šiandien|*Šiandien* šalta.|It’s cold today.
Rytoj|*Rytoj* dirbsiu.|I’ll work tomorrow.
Vakar|*Vakar* dirbau.|I worked yesterday.
Dabar|*Dabar* esu namie.|I’m at home now.
Vėliau|Paskambinsiu *vėliau*.|I’ll call later.
Knyga|Skaitau *knygą*.|I’m reading a book.
Stalas|Knyga ant *stalo*.|The book is on the table.
Langas|Atidarau *langą*.|I’m opening the window.
Namas|Čia mano *namas*.|This is my house.
Durys|Uždaryk *duris*.|Close the door.
Raktas|Kur mano *raktas*?|Where is my key?
Draugas|Einu su *draugu*.|I’m going with a friend.
Draugė|Einu su *drauge*.|I’m going with a friend (female).
Vaikas|*Vaikas* skaito.|The child is reading.
Šuo|Turiu *šunį*.|I have a dog.
Katė|Matau *katę*.|I see a cat.
Žmogus|Jis geras *žmogus*.|He is a good person.
Dirbti|*Dirbu* namie.|I work at home.
Skaityti|Ar tu *skaitai*?|Do you read?
Gyventi|Kur tu *gyveni*?|Where do you live?
Eiti|*Einu* į miestą.|I’m going into town.
Būti|Aš *esu* čia.|I’m here.
Matyti|*Matau* gerą draugą.|I see a good friend.
Šalta|Man *šalta*.|I’m cold.
Šilta|Šiandien *šilta*.|It’s warm today.
Sninga|Žiemą *sninga*.|It snows in winter.
Lyja|Ar *lyja*?|Is it raining?
Skanaus!|*Skanaus*, mama!|Enjoy your meal, Mom!
Vėjas|Šiandien stiprus *vėjas*.|There’s a strong wind today.
Sniegas|Man patinka *sniegas*.|I like snow.
Nesuprantu|Atsiprašau, *nesuprantu*.|Sorry, I don’t understand.
Truputį|Kalbu *truputį*.|I speak a little.
Kava|Noriu *kavos*.|I want some coffee.
Arbata|*Arbata* karšta.|The tea is hot.
Vanduo|Noriu *vandens*.|I want some water.
Sriuba|Valgau *sriubą*.|I’m eating soup.
Pusryčiai|Valgau *pusryčius*.|I’m eating breakfast.
Vakarienė|*Vakarienė* jau paruošta.|Dinner is ready.`

// The study order. A lesson's index is its saved id, so units can list lessons in any order.
const packList = [
  ['First steps', [0, 1, 16, 14, 15, 2]],
  ['Everyday life', [3, 6, 19, 20, 12, 13]],
  ['About you', [4, 18, 66, 62, 21, 63, 22, 38, 25]],
  ['Meeting the family', [27, 28, 29, 26, 39, 23, 30, 31]],
  ['Eating out', [41, 42, 43, 11, 44, 45, 46, 47]],
  ['Around Vilnius', [5, 48, 49, 50, 24, 51, 52]],
  ['Days and plans', [32, 33, 34, 64, 35, 36, 37, 17]],
  ['Shopping and health', [53, 54, 55, 56, 57, 58]],
  ['Free time', [7, 8, 9, 10, 40, 59, 60, 61, 65]],
]

// Conversations beyond the first six, in the same format.
const moreChats = [
  [
    'Saying hello',
    '👋',
    'Labas rytas!|Good morning!|Wish them good morning too.|Labas rytas!|Labas vakaras!|Rytas is morning. Vakaras is evening.',
    'Kaip sekasi?|How’s it going?|Say you’re well, and thank them.|Gerai, ačiū.|Prašau.|Gerai means well. Prašau is please or you’re welcome.',
    'Iki!|See you!|Say goodbye.|Viso gero!|Labas!|Viso gero is a polite goodbye. Labas is a greeting.',
  ],
  [
    'Getting to know you',
    '🌍',
    'Iš kur jūs?|Where are you from?|Say you’re from America.|Aš iš Amerikos.|Gyvenu Lietuvoje.|Iš takes the genitive, so Amerika becomes Amerikos.',
    'Kur dirbate?|Where do you work?|Say you work at an office.|Dirbu biure.|Einu į biurą.|Biure tells where you already are. Į biurą is where you’re going.',
    'Kodėl mokotės lietuvių kalbos?|Why are you learning Lithuanian?|Say your family is from Lithuania.|Mano šeima iš Lietuvos.|Mano šeima Lietuvoje.|Iš Lietuvos is from Lithuania. Lietuvoje is in Lithuania.',
  ],
  [
    'Dinner with the family',
    '🍲',
    'Labas! Užeikite!|Hi! Come in!|Say it’s nice to meet them.|Labas! Malonu susipažinti.|Ačiū, viso gero.|Malonu susipažinti is for a first meeting. Viso gero would end the visit.',
    'Ar skanu?|Is it tasty?|Say it’s very tasty.|Taip, labai skanu!|Taip, labai šalta!|Skanu is tasty. Šalta is cold.',
    'Ar norite dar?|Would you like more?|You’re full. Decline politely.|Ne, ačiū, aš jau sotus.|Taip, aš alkanas.|Sotus means full. Alkanas means hungry. A woman would say soti and alkana.',
  ],
  [
    'A table for two',
    '🍽️',
    'Laba diena! Ar turite rezervaciją?|Good afternoon! Do you have a reservation?|You don’t. Ask for a table for two.|Ne. Staliuką dviem, prašau.|Taip. Du bilietus, prašau.|Dviem means for two. Bilietus are tickets.',
    'Ką norėtumėte užsisakyti?|What would you like to order?|Order cepelinai.|Norėčiau cepelinų.|Valgau cepelinus.|Norėčiau takes the genitive, so cepelinai becomes cepelinų.',
    'Ar norite deserto?|Would you like dessert?|Say no and ask for the bill.|Ne, ačiū. Sąskaitą, prašau.|Taip, prašau. Ledų.|Sąskaita becomes sąskaitą because you’re asking for it.',
  ],
  [
    'Lost in Vilnius',
    '🗺️',
    'Ar jums padėti?|Can I help you?|Say you’re lost.|Taip, aš pasiklydau.|Ne, aš jau namie.|Pasiklydau is a past form, literally I got lost.',
    'Ko ieškote?|What are you looking for?|Say you’re looking for the old town.|Ieškau senamiesčio.|Matau senamiestį.|Ieškoti takes the genitive. Senamiestis becomes senamiesčio.',
    'Eikite tiesiai, tada į dešinę.|Go straight, then right.|Ask whether it’s far.|Ar tai toli?|Ar tai brangu?|Toli is far. Brangu is expensive.',
  ],
  [
    'Checking in',
    '🏨',
    'Laba diena! Kuo galiu padėti?|Good afternoon! How can I help?|Say you have a reservation.|Turiu rezervaciją.|Turiu bagažą.|Rezervacija is the object of turiu, so it takes -ą.',
    'Kiek naktų būsite?|How many nights will you stay?|Say two nights.|Dvi naktis.|Dvi dienas.|A length of time takes the accusative. Naktys becomes naktis.',
    'Čia jūsų raktas.|Here is your key.|Thank them and ask for the password.|Ačiū. Koks slaptažodis?|Ačiū. Kur bagažas?|Slaptažodis is a password. Bagažas is luggage.',
  ],
  [
    'Weekend plans',
    '📅',
    'Ką veiki šeštadienį?|What are you doing on Saturday?|Say you’re not working. Ask them back.|Nedirbu. O tu?|Dirbu. O tu?|Ne- turns dirbu into I don’t work.',
    'Gal einam į koncertą?|Shall we go to a concert?|Agree.|Gerai, einam!|Ne, negaliu.|Einam is the everyday short form of einame, let’s go.',
    'Kelintą valandą susitinkame?|What time are we meeting?|Say three o’clock.|Trečią valandą.|Trečiadienį.|Trečią valandą is at three o’clock. Trečiadienį is on Wednesday.',
  ],
  [
    'Finding a jacket',
    '🧥',
    'Ar galiu jums padėti?|Can I help you?|Say you’re looking for a jacket.|Ieškau striukės.|Turiu striukę.|Ieškoti takes the genitive. Striukė becomes striukės.',
    'Ar jums patinka ši striukė?|Do you like this jacket?|Say yes, but it’s too big.|Taip, bet ji per didelė.|Taip, bet ji per maža.|Didelė is the feminine form of didelis, big.',
    'Čia kitas dydis.|Here’s another size.|Say great, and ask how much it costs.|Puiku! Kiek ji kainuoja?|Puiku! Kur ji gyvena?|Kiek kainuoja asks for the price.',
  ],
  [
    'At the pharmacy',
    '💊',
    'Kas jums skauda?|What hurts?|Say your head hurts.|Man skauda galvą.|Man skauda koją.|The part that hurts is accusative. Galva becomes galvą.',
    'Ar turite temperatūros?|Do you have a fever?|Say no, you don’t.|Ne, neturiu.|Taip, turiu.|Neturiu is I don’t have.',
    'Šie vaistai padės.|This medicine will help.|Thank them and ask how much it costs.|Ačiū. Kiek kainuoja?|Ačiū. Kiek valandų?|Kiek valandų asks for the time.',
  ],
  [
    'A phone call',
    '📱',
    'Alio?|Hello?|Say hi, this is Tomas.|Labas, čia Tomas.|Labas, Tomai.|Čia Tomas introduces you. Tomai is how you’d address him.',
    'Kur tu esi?|Where are you?|Say you’re at home.|Esu namie.|Einu namo.|Namie is at home. Namo is homeward.',
    'Ar gali paskambinti vėliau?|Can you call later?|Say okay, you’ll call in the evening.|Gerai, paskambinsiu vakare.|Gerai, paskambinau vakar.|-siu marks the future. Vakare is in the evening and vakar is yesterday.',
  ],
]
// Lessons whose words each conversation uses.
const chatNeeds = [[3], [8], [12, 13], [2], [11], [8, 13], [0], [21, 22], [27, 28], [41, 42], [5, 50], [51], [32, 33], [53, 54, 56], [57, 58], [61, 34]]

// Present, past and future for aš, tu, jis/ji, mes, jūs, jie/jos.
const moreVerbs = `matyti|see|matau matai mato matome matote mato|mačiau matei matė matėme matėte matė|matysiu matysi matys matysime matysite matys
gyventi|live|gyvenu gyveni gyvena gyvename gyvenate gyvena|gyvenau gyvenai gyveno gyvenome gyvenote gyveno|gyvensiu gyvensi gyvens gyvensime gyvensite gyvens
eiti|go on foot|einu eini eina einame einate eina|ėjau ėjai ėjo ėjome ėjote ėjo|eisiu eisi eis eisime eisite eis
turėti|have|turiu turi turi turime turite turi|turėjau turėjai turėjo turėjome turėjote turėjo|turėsiu turėsi turės turėsime turėsite turės
norėti|want|noriu nori nori norime norite nori|norėjau norėjai norėjo norėjome norėjote norėjo|norėsiu norėsi norės norėsime norėsite norės
galėti|be able to|galiu gali gali galime galite gali|galėjau galėjai galėjo galėjome galėjote galėjo|galėsiu galėsi galės galėsime galėsite galės
kalbėti|speak|kalbu kalbi kalba kalbame kalbate kalba|kalbėjau kalbėjai kalbėjo kalbėjome kalbėjote kalbėjo|kalbėsiu kalbėsi kalbės kalbėsime kalbėsite kalbės
žinoti|know|žinau žinai žino žinome žinote žino|žinojau žinojai žinojo žinojome žinojote žinojo|žinosiu žinosi žinos žinosime žinosite žinos
suprasti|understand|suprantu supranti supranta suprantame suprantate supranta|supratau supratai suprato supratome supratote suprato|suprasiu suprasi supras suprasime suprasite supras
mokėti|pay, know how|moku moki moka mokame mokate moka|mokėjau mokėjai mokėjo mokėjome mokėjote mokėjo|mokėsiu mokėsi mokės mokėsime mokėsite mokės
padėti|help|padedu padedi padeda padedame padedate padeda|padėjau padėjai padėjo padėjome padėjote padėjo|padėsiu padėsi padės padėsime padėsite padės
keltis|get up|keliuosi keliesi keliasi keliamės keliatės keliasi|kėliausi kėleisi kėlėsi kėlėmės kėlėtės kėlėsi|kelsiuosi kelsiesi kelsis kelsimės kelsitės kelsis
valgyti|eat|valgau valgai valgo valgome valgote valgo|valgiau valgei valgė valgėme valgėte valgė|valgysiu valgysi valgys valgysime valgysite valgys
gerti|drink|geriu geri geria geriame geriate geria|gėriau gėrei gėrė gėrėme gėrėte gėrė|gersiu gersi gers gersime gersite gers
daryti|do|darau darai daro darome darote daro|dariau darei darė darėme darėte darė|darysiu darysi darys darysime darysite darys
pirkti|buy|perku perki perka perkame perkate perka|pirkau pirkai pirko pirkome pirkote pirko|pirksiu pirksi pirks pirksime pirksite pirks
gaminti|cook, make|gaminu gamini gamina gaminame gaminate gamina|gaminau gaminai gamino gaminome gaminote gamino|gaminsiu gaminsi gamins gaminsime gaminsite gamins
miegoti|sleep|miegu miegi miega miegame miegate miega|miegojau miegojai miegojo miegojome miegojote miegojo|miegosiu miegosi miegos miegosime miegosite miegos
žaisti|play|žaidžiu žaidi žaidžia žaidžiame žaidžiate žaidžia|žaidžiau žaidei žaidė žaidėme žaidėte žaidė|žaisiu žaisi žais žaisime žaisite žais
klausyti|listen|klausau klausai klauso klausome klausote klauso|klausiau klausei klausė klausėme klausėte klausė|klausysiu klausysi klausys klausysime klausysite klausys
rašyti|write|rašau rašai rašo rašome rašote rašo|rašiau rašei rašė rašėme rašėte rašė|rašysiu rašysi rašys rašysime rašysite rašys
mokytis|learn|mokausi mokaisi mokosi mokomės mokotės mokosi|mokiausi mokeisi mokėsi mokėmės mokėtės mokėsi|mokysiuosi mokysiesi mokysis mokysimės mokysitės mokysis
važiuoti|go by vehicle|važiuoju važiuoji važiuoja važiuojame važiuojate važiuoja|važiavau važiavai važiavo važiavome važiavote važiavo|važiuosiu važiuosi važiuos važiuosime važiuosite važiuos
laukti|wait|laukiu lauki laukia laukiame laukiate laukia|laukiau laukei laukė laukėme laukėte laukė|lauksiu lauksi lauks lauksime lauksite lauks
mėgti|like|mėgstu mėgsti mėgsta mėgstame mėgstate mėgsta|mėgau mėgai mėgo mėgome mėgote mėgo|mėgsiu mėgsi mėgs mėgsime mėgsite mėgs
šokti|dance|šoku šoki šoka šokame šokate šoka|šokau šokai šoko šokome šokote šoko|šoksiu šoksi šoks šoksime šoksite šoks`
