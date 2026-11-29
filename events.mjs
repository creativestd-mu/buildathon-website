export const events = [
  {id:'hackathon-1',label:'Hackathon 1 — 18 November 2026',date:'2026-11-18'},
  {id:'hackathon-2',label:'Hackathon 2 — 2 December 2026',date:'2026-12-02'}
];
export const activeEvent = events[1];
export const sourceLabels = {whatsapp:'WhatsApp share',billboard:'Billboard',email:'Email',instagram_story:'Instagram Story',instagram_post:'Instagram Post',instagram:'Instagram',other:'Other UTM',unknown:'Not recorded'};
export function selectEvent(value) {
  const id=value||activeEvent.id;
  if(!events.some(e=>e.id===id))throw Error('Unknown hackathon.');
  return id;
}
export function attribution(input) {
  const utm={};
  for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
    utm[key]=typeof input?.[key]==='string'?input[key].trim().slice(0,200):'';
  }
  const source=utm.utm_source.toLowerCase();
  const channel=source==='instagram'?(utm.utm_content.toLowerCase()==='instagram-story'?'instagram_story':utm.utm_content.toLowerCase()==='instagram-post'?'instagram_post':'instagram'):['whatsapp','billboard','email'].includes(source)?source:Object.values(utm).some(Boolean)?'other':'whatsapp';
  return {source:channel,...utm};
}
