import {events,sourceLabels} from './events.mjs';
import ExcelJS from 'exceljs';
export async function registrationWorkbook(rows){
 const book=new ExcelJS.Workbook();book.creator='Buildathon';book.created=new Date();
 const columns=[['Name','name',28],['Email','email',43],['WhatsApp','phone',22],['Team name','teamName',28],['Teammates','teammates',48],['Experience','experience',45],['Programme / cohort','programme',28],['Team status','teamType',22],['Problem / idea','pitch',55],['GitHub','github',38],['Registered at (IST)','registeredAt',25],['Mentioned by','mentionedBy',35],['Hackathon','eventLabel',40],['Source','sourceLabel',22],['UTM source','utm_source',25],['UTM medium','utm_medium',25],['UTM campaign','utm_campaign',35],['UTM content','utm_content',30],['UTM term','utm_term',30]];
 const addSheet=(name,records)=>{const sheet=book.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]});sheet.columns=columns.map(([header,key,width])=>({header,key,width}));records.forEach(r=>sheet.addRow(r));sheet.autoFilter={from:'A1',to:'S'+Math.max(1,sheet.rowCount)};sheet.getRow(1).height=30;sheet.getRow(1).eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF000000'}}});sheet.eachRow((row,i)=>{if(i>1){row.alignment={vertical:'top',wrapText:true};row.eachCell(c=>{c.font={size:11};if(i%2===0)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFF0E9'}}})}});sheet.getColumn('phone').numFmt='@';return sheet};
 const normal=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
 const isTest=r=>/^test\b/i.test(r.data.name||'');const real=rows.filter(r=>!isTest(r));
 const format=r=>({...Object.fromEntries(columns.map(([,key])=>[key,String(r.data[key]||'')])),eventLabel:events.find(e=>e.id===r.event_id)?.label||'',sourceLabel:sourceLabels[r.source]||'Not recorded',...Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].map(k=>[k,r.attribution?.[k]||''])),registeredAt:new Date(r.created_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})});
 addSheet('Registrations',real.map(format));
 const direct=new Set(real.map(r=>normal(r.data.name)));const extras=new Map();
 for(const r of real)for(const entry of String(r.data.teammates||'').split(/\n|,|\s+and\s+/i)){const name=entry.trim(),key=normal(name);if(!key||direct.has(key))continue;if(!extras.has(key))extras.set(key,{name,experience:'Not provided',teamName:r.data.teamName||'',mentionedBy:[]});const person=extras.get(key);if(!person.mentionedBy.includes(r.data.name))person.mentionedBy.push(r.data.name)}
 addSheet('Teammates only',[...extras.values()].map(r=>({...r,mentionedBy:r.mentionedBy.join(', ')})));
 addSheet('Test entries',rows.filter(isTest).map(format));
 return book.xlsx.writeBuffer();
}
