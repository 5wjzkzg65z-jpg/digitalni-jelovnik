// Slike jela: pizze iz food.webp, ostalo izrezane fotografije iz mape img, ili fotografija koju učita vlasnik.
// Izvori fotografija: img/IZVORI.txt
const WEB=globalThis.WEB_ROOT||'/web/' // katalozi/ ima relativnu putanju
const names=s=>s.trim().split(/\s+/)
// Snimljeno odozgo: tanjur je krug pa se smije okretati i ide na podlogu.
const ROUND=names(`caprese rucola panna granola
 k-orada k-skampi k-dagnje k-lignje k-peka-hobotnica k-peka-janjetina k-crni k-pasticada k-kamenice k-prsut k-salata-hobotnica
 g-ribeye g-tomahawk g-biftek g-tagliata g-cevapi g-mijesano g-rebra g-raznjici g-povrce
 h-benedict h-kontinentalni h-avokado h-palacinke h-losos h-tartufi h-cezar h-juha h-omlet b-poke b-voce c-granola`)
const PHOTOS=[...ROUND,...names(`classic veggie bruschetta burrata tiramisu spritz mojito fizz lemonade water beer espresso omelette
 k-rozata k-smokve k-bijelo k-crno
 b-sunset b-colada b-gin b-mango b-zeleni b-lubenica b-tacos b-nachos b-batat b-wrap b-kokos b-kava b-voda b-limunada b-fizz b-spritz b-mojito
 g-smash g-classic g-vege g-krumpir g-ajvar g-tamno g-pivo
 c-cheesecake c-cokolada c-kremsnita c-pistacija c-limun c-kornet c-casica c-kup c-palacinke c-fondant c-kroasan c-cimet c-tiramisu c-espresso c-kapucino c-matcha c-topla
 h-club h-pjenusac h-naranca h-caj h-masaza h-transfer h-izlet h-rublje`)]
const PIECES=names(`blue ham arti bean berry ice lemon lime orange
 persin limunk cesnjak kapar skamp dagnja ruzmarin sol zmaslina luk badem slag
 ananas menta kokos hibiskus marakuja suncobran lubenica krastavac mango avokado
 papar glavica kiseli kukuruz paprika zar zmaslac maslac
 malina ljesnjak pistacija cokolada makaron vanilija cimet jagoda borovnica vlasac tartuf sparoga viola timijan`)
const SCOOPS=names('vanilla chocolate strawberry pistachio lemon hazelnut stracciatella blueberry mango')
// Podloga ispod okruglih jela i poklopac koji se podiže s jela, po izgledu.
const BOARDS={konoba:'k-podloga',grill:'g-podloga',hotel:'h-podloga'}
const LIDS={konoba:{art:'k-cripnja',cats:['peka']},hotel:{art:'h-poklopac',cats:['breakfast','main','salad','dessert']}}

const pic=(n,c='cut')=>`<img class="${c}" src="${WEB}img/${n}.webp" alt="" loading="lazy" draggable="false">`
const piece=k=>k==='bubble'?'<span class="bub"></span>':/^g\d$/.test(k)?`<i class="garnish" style="background-position:${k[1]%3*50}% ${Math.floor(k[1]/3)*50}%"></i>`:PIECES.includes(k)?`<img src="${WEB}img/p-${k}.webp" alt="" draggable="false">`:''
// Kornet i čašica: kuglice koje je gost odabrao, treća povrh prve dvije (raspored je u skins.css).
// Ista slika ide i preko kuglica, odrezana po prednjem rubu, da kuglice stoje unutra.
const cone=(a,keys)=>`<span class="cut cone ${a}" data-n="${keys.length}"><img class="holder" src="${WEB}img/${a}.webp" alt="" draggable="false">${keys.map(k=>`<img class="scoop" src="${WEB}img/c-kugla-${k}.webp" alt="" draggable="false">`).join('')}<img class="holder front" src="${WEB}img/${a}.webp" alt="" draggable="false"></span>`
const isCone=i=>!i.photo&&(i.art==='c-kornet'||i.art==='c-casica')
const flat=i=>i.photo?!i.cut:/^p\d$/.test(i.art)||ROUND.includes(i.art)
const art=i=>i.photo?`<img class="${i.cut?'cut':'own'}" src="${esc(i.photo)}" alt="" draggable="false">`
 :/^p\d$/.test(i.art)?`<i class="food turn ${i.art}"></i>`
 :isCone(i)?cone(i.art,['vanilla','strawberry','pistachio'])
 :PHOTOS.includes(i.art)?pic(i.art,ROUND.includes(i.art)?'cut turn':'cut')
 :`<span class="noart">${esc((i.name.hr||i.name)[0]||'?')}</span>`
// Burger na pozornici: ista fotografija u četiri trake koje padaju jedna na drugu.
const BANDS=[[0,42],[41.5,56],[55.5,70],[69.5,100]]
const stacked=i=>PHOTOS.includes(i.art)&&!i.photo?BANDS.map(([a,b],n)=>`<img class="cut ly" style="--i:${3-n};clip-path:inset(${a}% 0 ${100-b}% 0)" src="${WEB}img/${i.art}.webp" alt="" draggable="false">`).join(''):art(i)
