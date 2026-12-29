// Zajedničko naslovnici i ogledima: tema koja izgledu najbolje stoji i poveznica za javljanje (podatke vlasnik upisuje u kontakt.js).
const VRSTE={konoba:'konobu',beach:'beach bar',grill:'grill',cafe:'slastičarnicu',hotel:'hotel',classic:'pizzeriju'}
const temaZa=k=>LOOKS[k].tema||LOOKS[k].slika||'day'
const kratko=k=>k.slice(k.indexOf('-')+1) // u adresi piše samo „kamen”, ne „konoba-kamen”
const redni=k=>{const svi=looksFor(LOOKS[k].za);return`${svi.indexOf(k)+1} od ${svi.length}`}
function javise(vrsta,izgled){
 const K=typeof KONTAKT==='object'?KONTAKT:{},broj=String(K.whatsapp||'').replace(/\D/g,''),tel=String(K.telefon||'').replace(/[^\d+]/g,'')
 const tekst=`Dobar dan, zanima me digitalni jelovnik za ${VRSTE[vrsta]}${izgled?`, izgled „${LOOKS[izgled].ime}”`:''}.`
 return broj?`https://wa.me/${broj}?text=${encodeURIComponent(tekst)}`:K.email?`mailto:${K.email}?subject=${encodeURIComponent('Digitalni jelovnik')}&body=${encodeURIComponent(tekst)}`:tel?'tel:'+tel:''
}
const strelica=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d<0?'M15 5l-7 7 7 7':d>0?'M9 5l7 7-7 7':'M6 9l6 6 6-6'}" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`
