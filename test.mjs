import test from 'node:test';import assert from 'node:assert/strict';
process.env.AUTH_SECRET='test-only-secret-not-used-in-production';
const {server,sign,session,validate}=await import('./server.mjs');
const good={name:'Test Builder',email:'test@mastersunion.org',phone:'+91 9999999999',programme:'UG AI AS',teamType:'Individual',experience:'First build event',confirm:'on'};
test('mandatory fields are enforced and confirmation is optional',()=>{assert.equal(validate(good).programme,'UG AI AS');assert.equal(validate({...good,confirm:undefined}).name,'Test Builder');for(const key of ['name','email','phone','programme','teamType','experience'])assert.throws(()=>validate({...good,[key]:''}));assert.throws(()=>validate({...good,email:'x',github:'javascript:alert(1)'}));assert.equal(validate({...good,teamName:'discard'}).teamName,'')});
test('sessions reject tampering, expiry, and unapproved emails',()=>{const valid=sign({email:'sudeep.purwar@mastersunion.org',exp:Date.now()+10000});assert.ok(session(valid));assert.equal(session(valid+'x'),null);assert.equal(session(sign({email:'outsider@mastersunion.org',exp:Date.now()+10000})),null);assert.equal(session(sign({email:'dhananjay.jain@mastersunion.org',exp:0})),null)});
test('admin routes and registration origin are enforced',async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;try{assert.equal((await fetch(url+'/api/admin/registrations',{headers:{'X-User-Email':'sudeep.purwar@mastersunion.org',Cookie:'admin=forged'}})).status,401);assert.equal((await fetch(url+'/api/admin/registrations/export')).status,401);assert.match(await(await fetch(url+'/admin')).text(),/Admin sign-in/);assert.equal((await fetch(url+'/auth/done?access_token=forged')).status,403);assert.equal((await fetch(url+'/api/register',{method:'POST',body:JSON.stringify(good)})).status,403);assert.equal((await fetch(url+'/api/register',{method:'POST',headers:{Origin:'http://localhost:4187'},body:'{}'})).status,400)}finally{await new Promise(r=>server.close(r))}});

test('GitHub accepts blank or NA and validates supplied links',()=>{for(const github of ['', 'NA', 'na', ' N/A '])assert.equal(validate({...good,github}).github,'');assert.equal(validate({...good,github:'https://github.com/builder'}).github,'https://github.com/builder');for(const github of ['javascript:alert(1)','https://example.com/me','not-a-url'])assert.throws(()=>validate({...good,github}));});

test('failed registrations log only bounded contact details and failure metadata',async()=>{
 const warnings=[];const previous=console.warn;console.warn=message=>warnings.push(JSON.parse(message));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 try{
  const response=await fetch(url+'/api/register',{method:'POST',headers:{Origin:'http://localhost:4187','Content-Type':'application/json'},body:JSON.stringify({...good,name:' Audit Student ',email:'AUDIT@example.org',programme:'',pitch:'private pitch',teammates:'private teammates'})});
  assert.equal(response.status,400);assert.equal(warnings.length,1);assert.equal(warnings[0].name,'Audit Student');assert.equal(warnings[0].email,'audit@example.org');assert.equal(warnings[0].reason,'invalid_submission');
  const failed=await fetch(url+'/api/register',{method:'POST',headers:{Origin:'http://localhost:4187','Content-Type':'application/json'},body:JSON.stringify(good)});
  assert.equal(failed.status,503);assert.equal(warnings[1].reason,'storage_or_server_unavailable');
  for(const entry of warnings){assert.deepEqual(Object.keys(entry).sort(),['email','event','hackathon','name','reason','source','status','timestamp']);assert.equal(entry.hackathon,'hackathon-2');assert.equal(entry.source,'whatsapp');assert.ok(!Number.isNaN(Date.parse(entry.timestamp)))}
 }finally{console.warn=previous;await new Promise(r=>server.close(r))}
});

test('Excel export preserves contacts as text and separates teammates and tests',async()=>{
 const {registrationWorkbook}=await import('./export.mjs');const {default:ExcelJS}=await import('exceljs');const rows=[{id:1,created_at:'2026-11-16T10:00:00Z',data:{...good,name:'Alice',email:'alice@example.org',phone:'+91 9999999999',teamType:'Complete',teammates:'Bob, Carol',pitch:'=HYPERLINK("bad")'}},{id:2,created_at:'2026-11-16T10:00:00Z',data:{...good,name:'Bob',teammates:'Carol'}},{id:3,created_at:'2026-11-16T10:00:00Z',data:{...good,name:'TEST — Sample'}}];
 const book=new ExcelJS.Workbook();await book.xlsx.load(await registrationWorkbook(rows));assert.equal(book.worksheets.length,3);const sheet=book.getWorksheet('Registrations');assert.equal(sheet.rowCount,3);assert.equal(sheet.getCell('C2').value,'+91 9999999999');assert.equal(sheet.getCell('I2').value,'=HYPERLINK("bad")');assert.equal(sheet.getCell('F1').value,'Experience');assert.equal(book.getWorksheet('Teammates only').rowCount,2);assert.equal(book.getWorksheet('Teammates only').getCell('A2').value,'Carol');assert.equal(book.getWorksheet('Test entries').rowCount,2);
});

test('university email domain is enforced',()=>{for(const email of ['student@gmail.com','student@mastersunion.org.evil.com','student@fake-mastersunion.org'])assert.throws(()=>validate({...good,email}),/mastersunion/);assert.equal(validate({...good,email:' Student@MastersUnion.org '}).email,'student@mastersunion.org');});
