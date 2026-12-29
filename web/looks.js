// Izgledi jelovnika (CONTRACT.md, točka 10). Deset za svaku vrstu lokala iz STYLES.
// Prvi u svakoj vrsti je osnovni i crta ga skins.css. Ostali su po jedna datoteka izgledi/<ključ>.css i sličica izgledi/<ključ>.webp.
// boja: preporučena boja gumba · tema: izgled postoji samo danju ili samo noću · slika: ima obje, a na sličici je ljepša ova · lay: raspored iz rasporedi.css · slovo: font naslova, datoteka fonts/<slovo>.css
// plus: dodatak koji crta scene.js (zastave, vijesti, zvijezde)
const LOOKS={
 konoba:{za:'konoba',ime:'Pučina',opis:'Tanjur pluta na moru, a valovi se ljuljaju oko njega.',boja:'#b8471f'},
 'konoba-kamen':{za:'konoba',ime:'Kamen i loza',opis:'Zid od bijelog kamena, a po njemu se miče sjena loze.',boja:'#5a5f26',slovo:'cinzel-700',lay:'kolo'},
 'konoba-podrum':{za:'konoba',ime:'Vinski podrum',opis:'Bačve, svijeće i naziv jela na vinskoj etiketi.',boja:'#7a1f2b',slovo:'playfair-display-sc-700',tema:'night',lay:'etiketa'},
 'konoba-barka':{za:'konoba',ime:'Barka',opis:'Plave daske i slova kao na pramcu. Tanjur se kotrlja uz bok.',boja:'#b92f1c',slovo:'big-shoulders-stencil-800',tema:'day',lay:'rub'},
 'konoba-maslina':{za:'konoba',ime:'Maslinik',opis:'Crtane grane masline, papir i puno zraka.',boja:'#5c6326',slovo:'cormorant-garamond-600i',lay:'mirno'},
 'konoba-majolika':{za:'konoba',ime:'Majolika',opis:'Ručno oslikane pločice oko tanjura.',boja:'#1f4394',slovo:'fondamento',tema:'day',lay:'etiketa'},
 'konoba-skure':{za:'konoba',ime:'Škure',opis:'Prozor s drvenim škurama koje se otvore za svako jelo.',boja:'#2f6b5a',slovo:'courgette',lay:'mirno'},
 'konoba-kreda':{za:'konoba',ime:'Ploča',opis:'Rukopis kredom, a uz jelo piše što je u njemu.',boja:'#e8c558',slovo:'caveat-brush',tema:'night',lay:'kolo'},
 'konoba-karta':{za:'konoba',ime:'Stara karta',opis:'Pomorska karta. Ruža vjetrova se okreće, a brod plovi kako gost lista.',boja:'#8a3b1c',slovo:'metamorphous',lay:'kolo'},
 'konoba-regata':{za:'konoba',ime:'Regata',opis:'Bijelo, plavo i signalne zastavice koje slovkaju ime jela.',boja:'#c8281e',slovo:'barlow-condensed-700',lay:'klizi',plus:'zastave'},

 beach:{za:'beach',ime:'Zalazak',opis:'Sunce tone u more dok gost lista koktele.',boja:'#c92f5c',slika:'night'},
 'beach-laguna':{za:'beach',ime:'Laguna',opis:'Tirkizna voda odozgo, a piće pluta na kolutu.',boja:'#c23a2c',slovo:'baloo-2-800',lay:'klizi'},
 'beach-neon':{za:'beach',ime:'Neon',opis:'Noćni zid i neonske cijevi koje zatitraju kod svakog pića.',boja:'#ff5fb0',slovo:'tilt-neon',tema:'night',lay:'mirno'},
 'beach-tiki':{za:'beach',ime:'Tiki',opis:'Bambus, baklje i drvena ploča s nazivom pića.',boja:'#bb5216',slovo:'barrio',tema:'night',lay:'pult'},
 'beach-razglednica':{za:'beach',ime:'Razglednica',opis:'Plakat velikih ljetovanja. Jedrilica plovi prema zadnjem piću.',boja:'#c5402a',slovo:'righteous',lay:'plakat'},
 'beach-suncobran':{za:'beach',ime:'Suncobrani',opis:'Plaža odozgo. Svako piće ima svoj suncobran i oni se vrte.',boja:'#c43c2f',slovo:'rammetto-one',tema:'day',lay:'kolo'},
 'beach-vinil':{za:'beach',ime:'Vinil',opis:'Gramofonska ploča ispod čaše, za bar s glazbom.',boja:'#ff7a3d',slovo:'unbounded-700',tema:'night',lay:'rub'},
 'beach-boho':{za:'beach',ime:'Boho',opis:'Topla žbuka, suhe trave i mirna slova.',boja:'#8d4a2c',slovo:'bellefair',tema:'day',lay:'mirno'},
 'beach-akvarel':{za:'beach',ime:'Akvarel',opis:'Boja pića razlije se po papiru.',boja:'#24476b',slovo:'kaushan-script',tema:'day',lay:'mirno'},
 'beach-surf':{za:'beach',ime:'Surf',opis:'Pruge iz sedamdesetih teku oko čaše.',boja:'#b5471b',slovo:'fraunces-900',lay:'dno'},

 grill:{za:'grill',ime:'Žar',opis:'Žar gori iza odreska, a iskre lete uvis.',boja:'#cf3f0e',slika:'night'},
 'grill-mesnica':{za:'grill',ime:'Mesnica',opis:'Bijele pločice, stari crtež goveda i cijena na kuki.',boja:'#b3202a',slovo:'league-gothic',tema:'day',lay:'rub'},
 'grill-dimnica':{za:'grill',ime:'Dimnica',opis:'Tamne daske, dim i slova sa starih natpisa.',boja:'#a8431a',slovo:'sancreek',tema:'night',lay:'kolo'},
 'grill-ulica':{za:'grill',ime:'Ulica',opis:'Beton i grafiti, a jelo je zalijepljena naljepnica.',boja:'#e0197d',slovo:'rubik-wet-paint',lay:'naljepnica'},
 'grill-diner':{za:'grill',ime:'Diner',opis:'Krom, tirkiz i pod u kockicama.',boja:'#c4222f',slovo:'lobster',lay:'pult'},
 'grill-celik':{za:'grill',ime:'Čelik',opis:'Brušeni čelik i brojčanik koji pokazuje gdje je gost u ponudi.',boja:'#f08a1d',slovo:'saira-condensed-700',tema:'night',lay:'mirno'},
 'grill-crno':{za:'grill',ime:'Crni rez',opis:'Crno, jedno svjetlo i meso. Za ozbiljan steakhouse.',boja:'#b98a4a',slovo:'bodoni-moda-500',tema:'night',lay:'rub'},
 'grill-strip':{za:'grill',ime:'Strip',opis:'Prasak, rasterske točke i oblačić s opisom.',boja:'#e5231b',slovo:'bangers',tema:'day',lay:'naljepnica'},
 'grill-novine':{za:'grill',ime:'Novine',opis:'Naslovnica današnjeg broja. Vijest dana je jelo.',boja:'#1c1a17',slovo:'old-standard-tt-700',tema:'day',lay:'mirno',plus:'vijesti'},
 'grill-zig':{za:'grill',ime:'Žig',opis:'Koža, šavovi i naziv jela utisnut vrućim željezom.',boja:'#b4561f',slovo:'bevan',tema:'night',lay:'kolo'},

 cafe:{za:'cafe',ime:'Tenda',opis:'Prugasta tenda, čipka i šećer u prahu.',boja:'#a92350'},
 'cafe-pariz':{za:'cafe',ime:'Pariški salon',opis:'Kolač na mramornom stoliću ispred zida sa zlatnim letvicama.',boja:'#8a6426',slovo:'oranienbaum',tema:'day',lay:'pult'},
 'cafe-bombonijera':{za:'cafe',ime:'Bombonijera',opis:'Tamna čokolada, zlatna masna i kolač u papirnatoj košarici.',boja:'#c79a4b',slovo:'playball',tema:'night',lay:'kolo'},
 'cafe-gelato':{za:'cafe',ime:'Gelato',opis:'Cijeli zaslon u boji okusa, a odozgo kaplje sladoled.',boja:'#2b1a3d',slovo:'titan-one',tema:'day',lay:'dno'},
 'cafe-nord':{za:'cafe',ime:'Nord',opis:'Svijetlo drvo, sjena prozora i ništa suvišno.',boja:'#33413a',slovo:'jost-500',lay:'pult'},
 'cafe-secesija':{za:'cafe',ime:'Secesija',opis:'Bečka kavana: zlatni ukrasi i mozaik koji svijetli.',boja:'#a87b2c',slovo:'aboreto',tema:'night',lay:'mirno'},
 'cafe-papir':{za:'cafe',ime:'Papirnati krajolik',opis:'Oblaci i brda od papira prolaze kako gost lista.',boja:'#b23a5a',slovo:'grandstander-800',lay:'klizi'},
 'cafe-bombon':{za:'cafe',ime:'Bombon',opis:'Sjajni bomboni, mrvice u boji i gumbi poput želea.',boja:'#c21f73',slovo:'dynapuff-700',tema:'day',lay:'skok'},
 'cafe-bakina':{za:'cafe',ime:'Bakina bilježnica',opis:'Recept pisan rukom, kolač zalijepljen trakom.',boja:'#a3324a',slovo:'caveat-700',tema:'day',lay:'naljepnica'},
 'cafe-terrazzo':{za:'cafe',ime:'Vitrina',opis:'Kolači stoje u nizu na polici ispred terrazza.',boja:'#2f6d5b',slovo:'bricolage-grotesque-800',lay:'polica'},

 hotel:{za:'hotel',ime:'Srebrno zvono',opis:'Srebrni poklopac, čempresi i mirna zelena.',boja:'#8a6a2f',slika:'night'},
 'hotel-deco':{za:'hotel',ime:'Art deco',opis:'Zlatne zrake koje se rašire iza svakog jela.',boja:'#c9a24b',slovo:'limelight',slika:'night',lay:'mirno'},
 'hotel-grand':{za:'hotel',ime:'Grand hotel',opis:'Ime hotela u krugu oko tanjura i ključ na recepciji.',boja:'#1f3557',slovo:'grand-hotel',tema:'day',lay:'kolo'},
 'hotel-mramor':{za:'hotel',ime:'Mramor',opis:'Bijeli mramor danju, crni navečer.',boja:'#8a6a35',slovo:'cormorant-garamond-500',lay:'rub'},
 'hotel-vrt':{za:'hotel',ime:'Zimski vrt',opis:'Lišće se razmakne i pokaže jelo.',boja:'#2f6440',slovo:'fraunces-600i',lay:'mirno'},
 'hotel-zen':{za:'hotel',ime:'Zen',opis:'Krugovi u pijesku i sjena bambusa, za hotel sa spa centrom.',boja:'#4a5548',slovo:'tenor-sans',tema:'day',lay:'mirno'},
 'hotel-palaca':{za:'hotel',ime:'Palača',opis:'Svako jelo je slika u pozlaćenom okviru.',boja:'#ab8034',slovo:'cinzel-decorative-700',tema:'night',lay:'galerija'},
 'hotel-retro':{za:'hotel',ime:'Šezdesete',opis:'Orahovina, tirkiz i sat u obliku zvijezde.',boja:'#c4551f',slovo:'josefin-sans-700',lay:'pult'},
 'hotel-butik':{za:'hotel',ime:'Butik',opis:'Velika slova, veliki brojevi i puno praznog prostora.',boja:'#d93513',slovo:'inter-tight-800',lay:'dno'},
 'hotel-nokturno':{za:'hotel',ime:'Nokturno',opis:'Zvijezde se spoje oko tanjura, za krovni bar.',boja:'#e7c98a',slovo:'poiret-one',tema:'night',lay:'mirno',plus:'zvijezde'},

 classic:{za:'classic',ime:'Daska',opis:'Drvena daska i vatra iz peći.',boja:'#8c5a1e',slika:'night'},
 'classic-pec':{za:'classic',ime:'Krušna peć',opis:'Pizza izlazi iz peći prema gostu.',boja:'#c4430f',slovo:'chonburi',tema:'night',lay:'pec'},
 'classic-kutija':{za:'classic',ime:'Kutija',opis:'Karton, pečat i poklopac koji se otvori za svaku pizzu.',boja:'#b5281e',slovo:'saira-stencil-one',tema:'day',lay:'mirno'},
 'classic-trattoria':{za:'classic',ime:'Trattoria',opis:'Crveni karirani stolnjak i jelovnik na stolu.',boja:'#a8231f',slovo:'berkshire-swash',lay:'etiketa'},
 'classic-brasno':{za:'classic',ime:'Brašno',opis:'Pizza padne na tamnu ploču i digne oblak brašna.',boja:'#d23f26',slovo:'anton',tema:'night',lay:'pad'},
 'classic-konzerva':{za:'classic',ime:'Konzerva',opis:'Etiketa s limenke rajčice koja se okreće.',boja:'#1f5a34',slovo:'ribeye-marrow',tema:'day',lay:'omot'},
 'classic-kotac':{za:'classic',ime:'Velika pizza',opis:'Pizza preko cijelog zaslona koja se kotrlja.',boja:'#1d1a17',slovo:'archivo-black',tema:'day',lay:'dno'},
 'classic-newyork':{za:'classic',ime:'New York',opis:'Pločice iz podzemne. Svaka stanica na liniji je jedno jelo.',boja:'#c22a22',slovo:'bebas-neue',lay:'klizi'},
 'classic-limun':{za:'classic',ime:'Amalfi',opis:'Grane limuna, bijelo i plavo.',boja:'#1d57a6',slovo:'gloock',tema:'day',lay:'kolo'},
 'classic-memphis':{za:'classic',ime:'Memphis',opis:'Osamdesete: vijuge, točke i jake boje.',boja:'#2b2ad0',slovo:'dela-gothic-one',lay:'skok'}
}
const looksFor=style=>Object.keys(LOOKS).filter(k=>LOOKS[k].za===style)
// Kratko ime za adresu (?izgled=kamen) ili puni ključ; nepoznato vraća prazno.
const lookKey=(style,name)=>{const k=String(name||'');return Object.hasOwn(LOOKS,style+'-'+k)?style+'-'+k:Object.hasOwn(LOOKS,k)?k:''}
