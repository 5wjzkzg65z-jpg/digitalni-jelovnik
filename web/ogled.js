// Zamjena za api.js u katalozima bez poslužitelja (slaže ih katalog.mjs). STANJE dolazi iz stanje.js, a temaZa i javise iz zajednicko.js.
// Narudžbe ostaju samo u ovom pregledniku, a osoblje glumi sat: primljeno, priprema se, posluženo.
const Api=(()=>{
 const slug=STANJE.restaurant.slug,KEY='ogled-'+slug,query=new URLSearchParams(location.search)
 const KEEP=2*3600e3,CALL=12e3
 const statusOf=age=>age<7e3?'new':age<20e3?'prep':'done'
 const vrsta=STANJE.restaurant.style,svi=looksFor(vrsta),tema=t=>['day','night'].includes(t)?t:''
 STANJE.restaurant.theme=tema(query.get('tema'))||temaZa(lookKey(vrsta,query.get('izgled'))||vrsta)
 // Poveznica s izgledom ili temom vrijedi više od teme koju je gost ovdje prije odabrao.
 if(query.has('izgled')||query.has('tema'))try{const g='jelovnik-gost-'+slug,m=JSON.parse(localStorage.getItem(g));if(m?.theme)localStorage.setItem(g,JSON.stringify({...m,theme:''}))}catch{}
 let db={orders:[],calls:[]}
 const read=()=>{try{db=JSON.parse(localStorage.getItem(KEY))||db}catch{}}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}}
 // Konobar „dođe” za nekoliko sekundi. Ako je gost tražio račun, stol se zatvori i ogled kreće iznova.
 function tidy(){
  const now=Date.now(),paid=Math.max(0,...db.calls.filter(c=>c.type==='bill'&&now-c.at>CALL).map(c=>c.at))
  db={orders:db.orders.filter(o=>o.at>paid&&now-o.at<KEEP),calls:db.calls.filter(c=>now-c.at<=CALL)}
 }
 const find=id=>STANJE.items.find(i=>i.id===id)
 UI.sent=['Narudžba je poslana. U pravom lokalu sada zvoni kod osoblja.','Order sent. In a real venue it now rings for the staff.','Bestellung gesendet. In einem echten Lokal klingelt es jetzt beim Personal.','Ordine inviato. In un locale vero ora suona per il personale.','Commande envoyée. Dans un vrai établissement, elle sonne maintenant chez le personnel.','Pedido enviado. En un local real, ahora suena para el personal.','Zamówienie wysłane. W prawdziwym lokalu dzwoni teraz u obsługi.']

 // ---------- biranje izgleda ----------
 async function odjeni(k,t){
  STANJE.restaurant.theme=tema(t)||temaZa(k);me.theme=''
  const radi=()=>tryLook(k)
  if(calm||!document.startViewTransition)await radi()
  else{const t=document.startViewTransition(radi);t.ready.catch(()=>{});await t.updateCallbackDone.catch(()=>{})}
 }
 // Naslovnica u svom okviru mobitela mijenja izgled porukom.
 addEventListener('message',e=>{
  if(self===top||e.source!==parent)return
  const k=lookKey(vrsta,e.data?.izgled)
  if(k&&LOOKS[k].za===vrsta&&k!==skin())odjeni(k,e.data.tema)
 })
 // Traka postoji samo kad je ogled otvoren sam za sebe. S ?cisto=1 je nema, npr. za snimanje.
 const trakom=self===top&&!query.has('cisto');document.documentElement.classList.toggle('s-trakom',trakom)
 if(trakom)addEventListener('DOMContentLoaded',()=>{
  const $=s=>document.querySelector(s)
  let sad=lookKey(vrsta,query.get('izgled'))||vrsta // smije biti i izgled drugog lokala, npr. konoba u izgledu „Zen”
  document.body.insertAdjacentHTML('afterbegin',`<div id="traka" role="group" aria-label="Izgled jelovnika"><button data-i="-1" aria-label="Prethodni izgled">${strelica(-1)}</button><button id="koji" aria-expanded="false" aria-controls="izbor"></button><button data-i="1" aria-label="Sljedeći izgled">${strelica(1)}</button></div><div id="izbor" hidden></div>`)
  $('#demo').insertAdjacentHTML('afterend','<a class="svi sve">Svi lokali i izgledi</a>')
  const traka=$('#traka'),izbor=$('#izbor'),koji=$('#koji')
  function oznaci(){
   koji.innerHTML=`${esc(LOOKS[sad].ime)} <span>${LOOKS[sad].za===vrsta?redni(sad):''}</span>${strelica(0)}`
   for(const b of izbor.querySelectorAll('button'))b.ariaPressed=b.dataset.k===sad
   for(const a of document.querySelectorAll('.sve'))a.href=`../index.html#${STANJE.katalog}/${kratko(sad)}`
   const veza=javise(vrsta,sad),a=$('#izbor [data-javi]');if(a){a.hidden=!veza;if(veza)a.href=veza}
  }
  function zatvori(){izbor.hidden=true;koji.ariaExpanded='false'}
  function otvori(){
   if(!izbor.firstChild)izbor.innerHTML=`<div>${svi.map(k=>`<button data-k="${k}"><img src="${WEB}izgledi/${k}.webp" width="360" height="702" alt="">${esc(LOOKS[k].ime)}</button>`).join('')}</div><p><a data-javi hidden>Želim ovaj izgled</a><a class="sve">Drugi lokali</a><span>Ove trake nema u pravom jelovniku.</span></p>`
   izbor.hidden=false;koji.ariaExpanded='true';oznaci();izbor.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  function biraj(k){
   zatvori();if(k===sad)return
   sad=k;oznaci()
   try{history.replaceState(null,'','?izgled='+kratko(k))}catch{} // s diska to neki preglednici ne daju
   odjeni(k)
  }
  traka.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return
   if(b===koji)izbor.hidden?otvori():zatvori()
   else biraj(svi[(svi.indexOf(sad)+Number(b.dataset.i)+svi.length)%svi.length])
  })
  izbor.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){biraj(b.dataset.k);koji.focus({preventScroll:true})}})
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!izbor.hidden){zatvori();koji.focus()}})
  addEventListener('pointerdown',e=>{if(!izbor.hidden&&!izbor.contains(e.target)&&!traka.contains(e.target))zatvori()})
  oznaci()
 })
 return{
  slug,
  listen(changed,online){online(true);setInterval(()=>{if(db.orders.length||db.calls.length)changed()},2500)},
  async state(){
   read();tidy();save()
   const now=Date.now()
   return{...STANJE,restaurant:{...STANJE.restaurant},orders:db.orders.map(o=>({...o,status:statusOf(now-o.at)})),calls:db.calls}
  },
  async order(key,lines){
   read()
   if(!db.orders.some(o=>o.id===key))db.orders.push({id:key,at:Date.now(),lines:lines.map(l=>({...l,name:find(l.id).name,unit:unitPrice(find(l.id),l.add,STANJE.restaurant.extras)}))})
   save();return{}
  },
  async call(type,pay){read();if(!db.calls.some(c=>c.type===type))db.calls.push({id:uid(),type,pay,at:Date.now(),done:false});save();return{}},
  review:async()=>({}),view(){},ask:async()=>({})
 }
})()
