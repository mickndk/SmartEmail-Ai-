const stats_el=document.getElementById("stats"),list_el=document.getElementById("list");
const DEPT={"Billing":"Finance","Technical support":"IT Support","Application enquiry":"Admissions","Complaint":"Customer Service","Cancellation":"Customer Service","Recruitment":"HR","General enquiry":"Customer Service"};
const RULES=[["Complaint",/complain|unacceptable|disappointed|terrible|legal|lawyer|attorney|sue\b|ombud/i],["Cancellation",/cancel/i],["Billing",/payment|invoice|refund|billing|charged|reflect|debit/i],["Application enquiry",/application|apply|applied/i],["Technical support",/login|log in|password|account|error|access|app\b|website|down\b/i],["Recruitment",/vacanc|job|cv\b|career|position|recruit/i]];
const SLA={Urgent:2,Important:8,Normal:24};
const KB=[
 {q:"What are your operating hours?",k:/hours|open\b|opening|close\b|closing/i,a:"Our offices are open Monday to Friday, 08:00 to 17:00, and Saturday 09:00 to 13:00. We are closed on Sundays and public holidays."},
 {q:"How do I apply?",k:/how (do|can) i apply|how to apply|apply online/i,a:"You can apply online through our website. Complete the application form, upload your supporting documents and submit. You will receive a reference number by email."},
 {q:"What documents do I need?",k:/documents|docs|required\b/i,a:"Please provide a certified copy of your ID, proof of address (not older than 3 months) and your latest proof of income."},
 {q:"How long does delivery take?",k:/delivery|deliver\b|shipping/i,a:"Standard delivery takes 3 to 5 working days. Express delivery takes 1 to 2 working days."},
 {q:"Where are your offices located?",k:/where.*(office|branch)|located|address|directions/i,a:"Our head office is at 10 Main Street, Johannesburg. Branch locations are listed on our website."}];
const BODIES={
 "Billing":"We apologise for the inconvenience. We would be happy to assist you with your payment enquiry.\n\nPlease provide your payment reference or proof of payment so that our team can investigate the matter.",
 "Technical support":"We are sorry you are experiencing difficulties with your account.\n\nPlease share your registered email address and a short description (or screenshot) of the problem, and our IT Support team will assist you as soon as possible.",
 "Application enquiry":"Thank you for your interest and for submitting your application.\n\nPlease reply with your application reference number so that our Admissions team can check the current status and update you.",
 "Complaint":"We sincerely apologise for the experience you have described. Your concern is important to us and has been escalated to a senior member of our Customer Service team, who will contact you shortly.\n\nPlease share any reference numbers or documents that will help us investigate.",
 "Cancellation":"We are sorry to hear that you wish to cancel.\n\nTo process your request we need to verify your identity. Please confirm your full name, ID number and policy or account number. A consultant will contact you to confirm the cancellation terms.",
 "Recruitment":"Thank you for your interest in working with us.\n\nPlease send your CV and a short cover letter to our HR team, quoting the position you are applying for. Shortlisted candidates will be contacted.",
 "General enquiry":"Thank you for contacting us.\n\nWe have received your enquiry and a member of our team will respond with the information you need."};
let nid=1,sel=null,now=0;
const E=[];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function analyse(m){
 const t=m.subject+" "+m.body;let cat="General enquiry";
 for(const[c,r]of RULES)if(r.test(t)){cat=c;break}
 let pri="Normal";
 if(/legal|lawyer|attorney|sue\b|fraud|urgent|immediately|ombud|serious|outage|unacceptable/i.test(t))pri="Urgent";
 else if(/claim|pending|update|follow|still|not reflect|yesterday|cancel|weeks?\b/i.test(t)||["Billing","Cancellation","Complaint"].includes(cat))pri="Important";
 const faq=cat==="General enquiry"||/hours|documents|delivery|located|how (do|can) i apply/i.test(t)?KB.find(f=>f.k.test(t)):null;
 m.cat=faq&&cat==="General enquiry"?"General enquiry":cat;m.pri=pri;m.dept=DEPT[m.cat];m.faq=faq||null;
 m.sensitive=pri==="Urgent"||["Complaint","Cancellation"].includes(m.cat);
 const first=m.name.split(" ")[0];
 const g=`Good day ${first},\n\nThank you for contacting us.\n\n`;
 m.draft=(faq?g+faq.a+"\n\nPlease let us know if there is anything else we can help with.":g+BODIES[m.cat])+"\n\nKind regards,\nCustomer Support Team";
}
function add(name,subject,body,age,status){
 const m={id:nid++,name,subject,body,age,status:status||"open"};analyse(m);if(m.status==="done")m.sent=m.draft;E.push(m);return m}
const seed=[
 ["Sipho Dlamini","Payment not reflecting","Good morning,\n\nI made a payment yesterday, but it is still not reflecting on my account. Could you please assist me?\n\nRegards, Sipho",3],
 ["Lerato Nkosi","Legal action","This is my third email. My claim is still pending and if I don’t get feedback immediately I will contact my lawyer.",1],
 ["Ayesha Patel","Application status","Hi, I want to know the status of my application submitted two weeks ago.",9],
 ["Johan van Wyk","Can’t log in","I need assistance with my account, I get an error when I try to log in.",5],
 ["Naledi Khumalo","Cancel my policy","I want to cancel my policy with effect from next month.",30],
 ["Tebogo Mahlangu","Operating hours","What are your operating hours on Saturdays?",2],
 ["Pieter Botha","Complaint about service","I am very disappointed. The service I received at your branch was terrible and I have a complaint to lodge.",12],
 ["Zanele Mthembu","Vacancy enquiry","Do you have any vacancies? I would like to send my CV.",6],
 ["Kabelo Sithole","Documents required","What documents do I need to submit with my form?",4,"done"],
 ["Megan Naidoo","Delivery time","How long does delivery take to Durban?",1]];
seed.forEach(s=>add(s[0],s[1],s[2],s[3],s[4]));
const ord={Urgent:0,Important:1,Normal:2};
const over=m=>m.status==="open"&&m.age>SLA[m.pri];
function stats(){
 const open=E.filter(m=>m.status==="open");
 const d=[["Emails received",E.length],["Answered",E.length-open.length],["Awaiting response",open.length],["Urgent",open.filter(m=>m.pri==="Urgent").length],["Overdue",open.filter(over).length]];
 stats_el.innerHTML=d.map(x=>`<div class="stat"><b>${x[1]}</b><small>${x[0]}</small></div>`).join("")}
function filtered(){
 return E.filter(m=>(!fd.value||m.dept===fd.value)&&(!fp.value||m.pri===fp.value)&&(!fs.value||(fs.value==="od"?over(m):m.status===fs.value)))
  .sort((a,b)=>(a.status==="done")-(b.status==="done")||ord[a.pri]-ord[b.pri]||b.age-a.age)}
function ago(h){return h<1?"just now":h<24?Math.floor(h)+"h ago":Math.floor(h/24)+"d ago"}
function list(){
 const L=filtered();
 list_el.innerHTML=L.length?L.map(m=>`<div class="row ${m.pri}${m.id===sel?" sel":""}" data-id="${m.id}"><div class="t"><span>${esc(m.name)}</span><span class="sub">${ago(m.age)}</span></div><div class="s">${esc(m.subject)} — ${esc(m.body.replace(/\n/g," "))}</div><span class="tag ${m.pri}">${m.pri}</span><span class="tag">${m.cat}</span><span class="tag">→ ${m.dept}</span>${over(m)?'<span class="tag od">Overdue</span>':""}${m.status==="done"?'<span class="tag done">Answered</span>':""}</div>`).join(""):'<div class="empty">No emails match these filters.</div>'}
function detail(){
 const m=E.find(x=>x.id===sel);
 if(!m){det.innerHTML='<div class="empty">Select an email to review the AI classification and suggested reply.</div>';return}
 det.innerHTML=`<div class="det"><h2>${esc(m.subject)}</h2><div class="sub">From ${esc(m.name)} · ${ago(m.age)}</div>
 <span class="tag ${m.pri}">${m.pri} priority</span><span class="tag">${m.cat}</span><span class="tag">Assigned: ${m.dept}</span>${m.faq?'<span class="tag">FAQ match</span>':""}${over(m)?'<span class="tag od">Overdue (SLA '+SLA[m.pri]+'h)</span>':""}
 <div class="body">${esc(m.body)}</div>
 ${m.status==="done"?`<div class="note">Reply sent:</div><div class="body">${esc(m.sent)}</div>`:`
 <div class="note">${m.faq?"Drafted from the approved FAQ answer: “"+esc(m.faq.q)+"”.":"AI suggested response"}${m.sensitive?" This is a sensitive email, so it is never sent automatically. Please review carefully.":""}</div>
 <textarea id="dr">${esc(m.draft)}</textarea>
 <div class="bar" style="margin-top:8px"><button class="p" id="send">Approve &amp; send</button><button id="reset">Reset draft</button><select id="reas">${Object.keys(BODIES).map(c=>`<option${c===m.cat?" selected":""}>${c}</option>`).join("")}</select><button id="recat">Reclassify</button></div>`}</div>`;
 if(m.status!=="done"){
  send.onclick=()=>{m.sent=dr.value;m.status="done";render()};
  reset.onclick=()=>{dr.value=m.draft};
  recat.onclick=()=>{m.cat=reas.value;m.dept=DEPT[m.cat];m.faq=null;m.draft=`Good day ${m.name.split(" ")[0]},\n\nThank you for contacting us.\n\n${BODIES[m.cat]}\n\nKind regards,\nCustomer Support Team`;render()}}}
function render(){stats();list();detail()}
list_el.onclick=e=>{const r=e.target.closest(".row");if(r){sel=+r.dataset.id;render()}};
[fd,fp,fs].forEach(x=>x.onchange=()=>{list()});
adv.onclick=()=>{E.forEach(m=>{if(m.status==="open")m.age+=4});render()};
nb.onclick=()=>newf.classList.toggle("on");
nadd.onclick=()=>{if(!nbody.value.trim())return;const m=add(nf.value.trim()||"Customer",ns.value.trim()||"(no subject)",nbody.value.trim(),0);nf.value=ns.value=nbody.value="";sel=m.id;newf.classList.remove("on");render()};
kb.innerHTML=KB.map(f=>`<div><b>${esc(f.q)}</b><br><span class="sub">${esc(f.a)}</span></div>`).join("");
[...new Set(Object.values(DEPT))].forEach(d=>fd.insertAdjacentHTML("beforeend",`<option>${d}</option>`));
render();
