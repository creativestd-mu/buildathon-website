import test from 'node:test';
import assert from 'node:assert/strict';
import {attribution,selectEvent} from './events.mjs';
process.env.AUTH_SECRET='test-only-secret';
process.env.COH_APPLICATION_KEY='test-only-placeholder';
const {server,sign}=await import('./server.mjs');
test('event selection defaults to current event and rejects unknown IDs',()=>{
 assert.equal(selectEvent(null),'hackathon-2');assert.equal(selectEvent('hackathon-1'),'hackathon-1');assert.throws(()=>selectEvent('anything'));
});
test('attribution preserves campaign fields and defaults untagged links to WhatsApp',()=>{
 assert.equal(attribution({}).source,'whatsapp');
 assert.equal(attribution({utm_source:'instagram',utm_content:'instagram-story'}).source,'instagram_story');
 assert.equal(attribution({utm_source:'instagram',utm_content:'instagram-post'}).source,'instagram_post');
 for(const source of ['billboard','email','whatsapp'])assert.equal(attribution({utm_source:source}).source,source);
 assert.equal(attribution({utm_source:' EMAIL '}).source,'email');
 assert.equal(attribution({utm_source:'unexpected'}).source,'other');
 assert.equal(attribution({utm_campaign:'a'.repeat(500)}).utm_campaign.length,200);
 assert.equal(attribution({source:'email'}).source,'whatsapp');
});
test('registration and admin/export are scoped to an event; repeated students can join a new event',async()=>{
 const nativeFetch=globalThis.fetch,calls=[],stored=new Map([['hackathon-1:student@mastersunion.org',{id:1}]]);
 globalThis.fetch=async(url,options)=>{
  if(!String(url).startsWith('https://cohesivity.ai/edge/postgres'))return nativeFetch(url,options);
  const b=JSON.parse(options.body);calls.push(b);let rows=[];
  if(b.query.startsWith('INSERT')){
   const [event,email,data,source,attr]=b.params,key=event+':'+email;
   if(!stored.has(key)){stored.set(key,{id:2,event_id:event,data:JSON.parse(data),source,attribution:JSON.parse(attr)});rows=[{id:2}];}
  }
  return new Response(JSON.stringify({rows}),{status:200});
 };
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const headers={Origin:'http://localhost:4187','Content-Type':'application/json'};
 const payload={name:'Student',email:'student@mastersunion.org',phone:'9999999999',programme:'UG',teamType:'Individual',experience:'First build event',event_id:'hackathon-1',attribution:{utm_source:'email',utm_campaign:'hackathon-2'}};
 try{
  const first=await(await nativeFetch(base+'/api/register',{method:'POST',headers,body:JSON.stringify(payload)})).json();
  assert.equal(first.event,'hackathon-2');assert.equal(first.alreadyRegistered,false);assert.equal(stored.size,2);
  const repeated=await(await nativeFetch(base+'/api/register',{method:'POST',headers,body:JSON.stringify(payload)})).json();assert.equal(repeated.alreadyRegistered,true);
  assert.equal(stored.get('hackathon-2:student@mastersunion.org').source,'email');
  const auth={Cookie:'admin='+sign({email:'sudeep.purwar@mastersunion.org',exp:Date.now()+60000})};
  assert.equal((await nativeFetch(base+'/api/admin/events')).status,401);
  for(const event of ['hackathon-1','hackathon-2']){
   assert.equal((await nativeFetch(base+'/api/admin/registrations?event='+event,{headers:auth})).status,200);
   assert.equal(calls.at(-2).params[2],event);assert.equal(calls.at(-1).params[0],event);
   const exp=await nativeFetch(base+'/api/admin/registrations/export?event='+event,{headers:auth});assert.equal(exp.status,200);assert.equal(calls.at(-1).params[1],event);
  }
  assert.equal((await nativeFetch(base+'/api/admin/registrations?event=invalid',{headers:auth})).status,400);
 }finally{globalThis.fetch=nativeFetch;await new Promise(r=>server.close(r));}
});
