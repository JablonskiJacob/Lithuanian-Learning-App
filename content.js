const extra=[
['🎵','At a concert','Daina|Song;Muzika|Music;Dainininkė|Singer (female);Koncertas|Concert;Balsas|Voice;Klausau muzikos|I’m listening to music'],
['🏀','Basketball','Krepšinis|Basketball;Kamuolys|Ball;Taškas|Point;Komanda|Team;Žaidėjas|Player;Mes laimėjome!|We won!'],
['⚽','Football','Futbolas|Football (soccer);Įvartis|Goal (scored);Vartininkas|Goalkeeper;Stadionas|Stadium;Rungtynės|Match;Sirgalius|Fan (supporter)'],
['🥖','At the market','Duona|Bread;Pienas|Milk;Sūris|Cheese;Obuolys|Apple;Kaina|Price;Mokėsiu kortele|I’ll pay by card'],
['🚆','On the move','Traukinys|Train;Autobusas|Bus;Bilietas|Ticket;Stotis|Station;Miestas|City;Kur važiuoji?|Where are you going by transport?'],
['🕰️','Making plans','Šiandien|Today;Rytoj|Tomorrow;Vakar|Yesterday;Dabar|Now;Vėliau|Later;Kada susitinkame?|When are we meeting?'],
['📚','Things around you','Knyga|Book;Stalas|Table;Langas|Window;Namas|House;Durys|Door;Raktas|Key'],
['🐈','People and pets','Draugas|Friend (male);Draugė|Friend (female);Vaikas|Child;Šuo|Dog;Katė|Cat;Žmogus|Person'],
['💡','First verbs','Dirbti|To work;Skaityti|To read;Gyventi|To live;Eiti|To go on foot;Būti|To be;Matyti|To see'],
['🌦️','Weather','Šalta|It’s cold;Šilta|It’s warm;Sninga|It’s snowing;Lyja|It’s raining;Vėjas|Wind;Sniegas|Snow'],
['🗣️','Keep talking','Nesuprantu|I don’t understand;Pakartokite, prašau|Please repeat;Lėčiau, prašau|More slowly, please;Ką tai reiškia?|What does that mean?;Truputį|A little;Kalbu lietuviškai|I speak Lithuanian'],
['🥣','In the kitchen','Kava|Coffee;Arbata|Tea;Vanduo|Water;Sriuba|Soup;Pusryčiai|Breakfast;Vakarienė|Dinner']
]
const people=[
['Jessica Shy','Man patinka daina „Rūkas“.','I like the song “Rūkas.”','What form follows patinka here?','daina','dainą','Think of the song as the subject that appeals to you. Daina stays nominative.',7,'https://relaxfm.lt/artist/jessica-shy/'],
['Paulina Paukštaitytė','Klausau Paulinos Paukštaitytės dainos.','I’m listening to a song by Paulina Paukštaitytė.','Which form identifies the singer as the owner?','Paulinos','Paulinai','The genitive marks whose song it is. Both parts of her name change. Klausau also takes the genitive, so daina becomes dainos.',5,'https://relaxfm.lt/artist/paulina-paukstaityte/'],
['Domantas Sabonis','Matau Domantą Sabonį.','I see Domantas Sabonis.','Complete Matau ___ Sabonį.','Domantą','Domantas','The person seen is the direct object. Both names take the accusative, and the endings differ.',4,'https://www.fiba.basketball/en/news/domas-sabonis-ready-to-test-nba-waters'],
['Jonas Valančiūnas','Pirmyn, Jonai!','Go, Jonas!','You’re cheering for Jonas Valančiūnas. Which form addresses him directly?','Jonai','Jonui','Calling out to someone uses the vocative. The name Jonas becomes Jonai.',8,'https://www.fiba.basketball/en/news/domas-sabonis-ready-to-test-nba-waters'],
['Edgaras Jankauskas','Edgaras Jankauskas žaidė futbolą.','Edgaras Jankauskas played football.','Which form means played here?','žaidė','žais','The third-person past of žaisti is žaidė. Žais would put the striker’s action in the future.',9,'https://www.mlssoccer.com/players/edgaras-jankauskas/'],
['Tomas Danilevičius','Skaitau apie Tomą Danilevičių.','I’m reading about Tomas Danilevičius.','Which form follows apie (about)?','Tomą','Tomas','Apie requires the accusative. Look at how the striker’s surname changes from -ius to -ių too.',4,'https://www.uefa.com/news-media/news/01fb-0f87fc0f9b9e-75b2d86a4466-1000--tomas-danilevicius/']
]
const chats=[
['Café','☕','Ko norėtumėte?|What would you like?|Ask for some tea politely.|Norėčiau arbatos.|Neturiu arbatos.|Norėčiau means I’d like. Neturiu means I don’t have.',
'Ar norėtumėte cukraus?|Would you like some sugar?|Decline politely.|Ne, ačiū.|Taip, prašau.|Use ne to decline and ačiū to thank the server.',
'Gal dar ko nors?|Anything else?|Request the bill.|Sąskaitą, prašau.|Kavos, prašau.|Sąskaitą is the object of an implied request.'],
['At the arena','🏀','Ar tau patinka krepšinis?|Do you like basketball?|Say you like it.|Taip, man patinka.|Ne, nepatinka.|Answer from your own perspective. Tau becomes man.',
'Kur susitinkame?|Where are we meeting?|Meet at the arena.|Prie arenos.|Rytoj.|Prie takes the genitive and gives a location. Rytoj gives a time.',
'Kas laimėjo?|Who won?|Celebrate your team winning.|Mes laimėjome!|Mes pralaimėjome.|The ending -ome means we in this past form. Pralaimėti means to lose.'],
['Buying tickets','🎟️','Kur norite važiuoti?|Where do you want to go?|You are heading to Vilnius.|Į Vilnių.|Iš Vilniaus.|Į points toward the destination. Iš gives the origin.',
'Kiek bilietų?|How many tickets?|Ask for two.|Du bilietus, prašau.|Vieną bilietą, prašau.|Du means two. Bilietus is the plural object.',
'Kaip mokėsite?|How will you pay?|Pay by card.|Mokėsiu kortele.|Grynaisiais.|Kortele is instrumental. Grynaisiais means in cash.'],
['Meeting the family','🏡','Kuo tu vardu?|What’s your name?|Introduce yourself.|Mano vardas Jokūbas.|Kaip sekasi?|Mano vardas introduces a name. Jokūbas is the name used in this scene.',
'Iš kur tu esi?|Where are you from?|Your character is from Canada.|Aš iš Kanados.|Aš gyvenu Kanadoje.|Iš marks origin. Gyvenu tells someone where you live.',
'Ar kalbi lietuviškai?|Do you speak Lithuanian?|Say you speak a little.|Truputį.|Lėčiau, prašau.|Truputį expresses a small amount. Lėčiau asks someone to slow down.'],
['At the market','🍎','Ko ieškote?|What are you looking for?|You need bread.|Ieškau duonos.|Ieškau pieno.|Ieškoti takes the genitive. Duona becomes duonos.',
'Kiek norėtumėte?|How much would you like?|Ask for one loaf.|Vieno kepalo, prašau.|Dviejų kepalų, prašau.|Vieno is one in the genitive. Dviejų is two.',
'Ar reikia maišelio?|Do you need a bag?|Accept the bag.|Taip, prašau.|Ne, ačiū.|Taip accepts an offer. Prašau adds politeness.'],
['Concert plans','🎵','Ar eini į koncertą?|Are you going to the concert?|Confirm that you are going.|Taip, einu.|Ne, neinu.|Einu is first person. Neinu is its negative.',
'Su kuo eini?|Who are you going with?|Say you’re going with a male friend.|Su draugu.|Pas draugą.|Su plus the instrumental means with. Pas marks the person you’re going to see.',
'Kada susitinkame?|When are we meeting?|Suggest this evening.|Šį vakarą.|Vakar.|Šį vakarą uses the accusative for a time expression. Vakar means yesterday.']
]
const soundWords='Ausis Bitė Cukrus Čia Diena Ežeras Ėriukas Filmas Gatvė Himnas Inkstas Ilgas Yra Jūra Katė Lietus Mama Namas Obuolys Pienas Rytas Saulė Šuo Tiltas Upė Ūkis Vėjas Zuikis Žuvis Ką Dėžę Knygų Įvartis Rūta Rūkas Labas Labai Lūpa Liepa Vaikas Paukštis Duona Sūris Jis Jūs Siūlas'.split(' ')
