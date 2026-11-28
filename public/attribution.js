// Preserve the latest explicit campaign within this tab, scoped to Hackathon 2.
(function(){
 const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
 const query=new URLSearchParams(location.search),storageKey='buildathon:hackathon-2:attribution';
 let data=Object.fromEntries(keys.map(k=>[k,(query.get(k)||'').slice(0,200)]));
 try{
  if(Object.values(data).some(Boolean))sessionStorage.setItem(storageKey,JSON.stringify(data));
  else data=JSON.parse(sessionStorage.getItem(storageKey)||'{}');
 }catch{}
 window.buildathonAttribution=Object.fromEntries(keys.map(k=>[k,typeof data?.[k]==='string'?data[k].slice(0,200):'']));
})();
