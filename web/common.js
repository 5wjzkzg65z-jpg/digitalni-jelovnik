// Zajedničke male funkcije za gosta, administraciju i poslužitelj (vidi CONTRACT.md, točka 4).
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const euro=new Intl.NumberFormat('hr-HR',{style:'currency',currency:'EUR'})
const money=n=>euro.format(n)
const cents=n=>Math.round(n*100)
const priceOf=i=>i.deal>0&&i.deal<i.price?i.deal:i.price
const uid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('')
const clock=(now=new Date(),tz='Europe/Zagreb')=>new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now)
const inHours=(i,now=new Date(),tz='Europe/Zagreb')=>{
 if(!i.from||!i.to)return true
 const t=clock(now,tz)
 return i.from<=i.to?t>=i.from&&t<i.to:t>=i.from||t<i.to
}
const canOrder=(i,now=new Date())=>!i.sold&&inHours(i,now)
const unitPrice=(i,add=[],extras={})=>(cents(priceOf(i))+add.reduce((a,k)=>a+cents(extras[i.cat]?.[k]||0),0))/100
const lineTotal=l=>cents(l.unit)*l.q/100
// Obavezni izbor (PICK u data.js) vrijedi samo za ono što restoran stvarno nudi među dodacima te kategorije.
const pickOf=(i,extras={})=>{
 const p=PICK[i.cat],have=extras[i.cat]||{},keys=p?p.keys.filter(k=>Object.hasOwn(have,k)):[]
 return keys.length?{...p,keys,max:Math.min(p.max,keys.length)}:null
}
const pickOk=(i,add,extras)=>{const p=pickOf(i,extras);if(!p)return true;const n=add.filter(k=>p.keys.includes(k)).length;return n>=p.min&&n<=p.max}
const fromPrice=(i,extras={})=>{
 const p=pickOf(i,extras),low=p?p.keys.map(k=>cents(extras[i.cat][k])).sort((a,b)=>a-b).slice(0,p.min):[]
 return(cents(priceOf(i))+low.reduce((a,c)=>a+c,0))/100
}
const catOrder=(cats=[])=>[...cats.filter(c=>Object.hasOwn(CATS,c)),...Object.keys(CATS).filter(c=>!cats.includes(c))]

const plain=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/ł/g,'l').replace(/œ/g,'oe').replace(/ß/g,'ss').replace(/’/g,"'")
// Prepoznavanje alergija u rečenici gosta, na svih 7 jezika. Isto pravilo koriste gost i AI konobar na poslužitelju.
const AVOID=[['milk',/mlije[ck]|lakto|\bsir(a|u|om|evi|eve)?\b|cheese|\bkase|formagg|fromage|queso|\bser(a|u|em|y)?\b|maslac|butter|burro|beurre|mantequilla|milk|dairy|lacto|milch|latte|lattosio|\blait\b|laitier|leche|lacteo|mlek/],['egg',/jaj|egg|\bei(er)?\b|uov|oeuf|huevo/],['nuts',/ora[sh]|badem|ljesnj|pistac|almond|cashew|mandel|mandorl|nocciol|amande|noisette|almendr|avellan|migdal|nut|nuss|noci|guscio|noix|a coque|nuez|nueces|frutos secos|cascara|orzech/],['peanuts',/kikirik|peanut|erdnuss|arachid|cacahu|orzeszk/],['sesame',/sezam|sesam/],['sulphites',/sulfit|sulphit|solfit|siarczyn/],['gluten',/gluten|glutin|psenic|wheat|weizen|grano|trigo|\bble\b|pszeni/],
  ['fish',/\brib|\bfish|\bfisch|pesce|poisson|pescado|\bryb/],['crustaceans',/rakov|skamp|kozic|shrimp|prawn|crab|crustac|krebs|garnel|crostac|gamber|crevett|\bgamba|skorup|krewet|shellfish|marisc|plodovi mora|seafood/],['molluscs',/mekus|skolj|dagnj|lignj|mollus|mussel|squid|weichtier|muschel|cozz|\bmoules?|molusc|mejillon|mieczak|malz|shellfish|marisc|plodovi mora|seafood/],
  ['soy',/\bsoj|\bsoy|\bsoia/],['celery',/celer|sellerie|sedano|\bapio|\bseler/],['mustard',/gorusic|\bsenf|mustard|senape|moutarde|mostaz|gorczyc/],['lupin',/lupin|altramu|lubin/]]
const allergyIn=text=>{
 const all=' '+plain(text)+' '
 // „Nemam alergija” nije alergija, osim ako rečenica ipak spominje neki alergen („…osim na orahe”).
 const t=all.replace(/(nemam|nisam|nemamo|\bno|\bnot|don't have any|keine|nessuna|non ho|aucune|pas d'|ninguna|no tengo|nie mam)\s*(nikakv\w*\s+|any\s+|zadnych\s+)?(alerg|allerg)\w*/g,' ')
 const free=/bez gluten|gluten.?free|without gluten|glutenfrei|ohne gluten|senza glutine|sans gluten|sin gluten|celija|celia|celiak|coeliac|coeliaque|zoliak/.test(t)
 // „Bez glutena, s ribom”: ono iza „s” je želja, ali samo ako gost ne spominje alergiju, bolest ni smetnje.
 const wish=free&&!/alerg|allerg|toler|uczul|celi|coeli|zolia|problem|smet|podnos|smij|ne jed|trouble|issue|vertrag|beschwerd|fastid|disturb|suppor|molest|sient|szkodz/.test(t)
 const q=wish?t.replace(/\b(s|sa|with|mit|con|avec|z|ze)\s+((the|some|an?|de[mnr]|eine[mnr]?|il|l[aeo]s?|gli|un[aeo]?|del|della|d[eu]s?|el)\s+)?\S+/g,' '):t
 const hits=AVOID.filter(([,r])=>r.test(q))
 const allergy=free||/alerg|allerg|intoll?er|netoler|nietoler|uczul/.test(t)||t!==all&&hits.length>0
 const avoid=hits.filter(([,r])=>allergy||new RegExp('\\b(bez|without|no|ohne|senza|sans|pas de|sin)\\s+\\S*\\s*('+r.source+')').test(q)).map(([k])=>k)
 if(free&&!avoid.includes('gluten'))avoid.push('gluten')
 return{allergy,avoid,text:allergy||avoid.length?q:''}
}
// Je li sastojak spomenut u rečenici, u bilo kojem jeziku i padežu.
const mentioned=(k,text)=>(typeof ING==='object'&&ING[k]||[k]).some(n=>{const w=plain(n);return w.length>2&&text.includes(w.slice(0,Math.max(3,w.length-(w.length>5?2:1))))})
// Kod alergija smiju proći samo jela čije je podatke restoran potvrdio i u kojima nema nijednog sastojka koji je gost spomenuo.
// Radije jedno jelo manje nego jedno krivo.
const safeFor=(i,avoid,text='')=>i.ok===true&&!(text&&i.ing.some(k=>mentioned(k,text)))&&!avoid.some(a=>i.al.includes(a))&&(!avoid.includes('gluten')||i.diet.includes('gf'))
