(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const phone='+919716242676';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
$('#year').textContent=String(new Date().getFullYear());

/* Navigation, scroll progress and active section */
const header=$('#siteHeader'),nav=$('#mainNav'),menu=$('#menuToggle'),progress=$('#scrollProgress');
const closeNav=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')};
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
$$('.nav-link').forEach(a=>a.addEventListener('click',closeNav));
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))closeNav()});
function updateScroll(){
 const y=window.scrollY,span=document.documentElement.scrollHeight-window.innerHeight;
 header.classList.toggle('scrolled',y>18);
 progress.style.width=(span>0?(y/span)*100:0)+'%';
}
window.addEventListener('scroll',updateScroll,{passive:true});updateScroll();
if('IntersectionObserver'in window){
 const navTargets=$$('.main-nav a').map(a=>$(a.getAttribute('href'))).filter(Boolean);
 const navObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){$$('.nav-link').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))}}),{rootMargin:'-38% 0px -54% 0px',threshold:0});
 navTargets.forEach(s=>navObserver.observe(s));
}

/* Motion: animate into view without hiding content when libraries are unavailable */
if(!reduced&&window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 gsap.from('.hero-copy > *',{y:18,opacity:.75,duration:.7,stagger:.08,ease:'power2.out',delay:.12});
 gsap.from('.hero-art > *',{y:20,opacity:.82,duration:.8,stagger:.08,ease:'power2.out',delay:.2});
 $$('.reveal').forEach(el=>{
   gsap.fromTo(el,{y:18,opacity:.92},{y:0,opacity:1,duration:.55,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 91%',once:true}});
 });
 gsap.to('.hero-art-backdrop',{y:-16,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
}else if(!reduced&&'IntersectionObserver'in window){
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');revealObserver.unobserve(e.target)}}),{threshold:.08});
 $$('.reveal').forEach(el=>revealObserver.observe(el));
}

/* Course enquiry shortcuts */
$$('[data-enquire]').forEach(button=>button.addEventListener('click',()=>{
 const select=$('#studentClass'),message=$('[name="message"]');
 const value=button.dataset.enquire;
 if(select){let option=Array.from(select.options).find(o=>o.text===value||o.value===value);if(!option&&value.includes('Classes 1–8'))option=Array.from(select.options).find(o=>o.text==='Classes 1–8');if(option)select.value=option.value;}
 if(message)message.value='I am interested in '+value+'. Please share the current details and demo availability.';
 $('#contact').scrollIntoView({behavior:reduced?'auto':'smooth'});
 setTimeout(()=>$('#enquiryForm [name="name"]').focus({preventScroll:true}),reduced?0:450);
}));

/* FAQ accordion */
$$('.faq-question').forEach(button=>button.addEventListener('click',()=>{
 const item=button.closest('.faq-item'),expanded=button.getAttribute('aria-expanded')==='true';
 $$('.faq-item').forEach(other=>{other.classList.remove('open');other.querySelector('.faq-question').setAttribute('aria-expanded','false')});
 if(!expanded){item.classList.add('open');button.setAttribute('aria-expanded','true')}
}));

/* WhatsApp enquiry form: user reviews and sends manually */
$('#enquiryForm').addEventListener('submit',e=>{
 e.preventDefault();
 const form=e.currentTarget;
 if(!form.reportValidity())return;
 const data=new FormData(form);
 const name=String(data.get('name')||'').trim();
 const number=String(data.get('phone')||'').trim();
 if(!/^[6-9][0-9]{9}$/.test(number)){form.querySelector('[name="phone"]').setCustomValidity('Enter a valid 10-digit Indian mobile number.');form.querySelector('[name="phone"]').reportValidity();form.querySelector('[name="phone"]').setCustomValidity('');return}
 const message=[
 'Hello Vidya Ashram Coaching Center, I would like to enquire about a class / free demo.',
 'Name: '+name,'Phone: '+number,'Class / goal: '+data.get('level'),'Subject: '+data.get('subject'),
 'Message: '+(String(data.get('message')||'').trim()||'Please share the current details.')
 ].join('\n');
 $('#formFeedback').textContent='Opening WhatsApp with your draft. Review the message before sending.';
 const opened=window.open('https://wa.me/919716242676?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
 if(!opened)$('#formFeedback').textContent='Your browser blocked the new tab. Please use the WhatsApp contact link on this page.';
});

/* Public artwork lightbox */
const galleryItems=$$('[data-lightbox]'),lightbox=$('#lightbox'),lightboxImg=$('#lightboxImage'),lightboxCaption=$('#lightboxCaption');
let galleryIndex=0,lastFocus=null;
function showImage(index){
 if(!galleryItems.length)return;
 galleryIndex=(index+galleryItems.length)%galleryItems.length;
 const item=galleryItems[galleryIndex];
 lightboxImg.src=item.dataset.lightbox;lightboxImg.alt=item.querySelector('img')?.alt||'Vidya Ashram public promotional artwork';
 lightboxCaption.textContent=item.dataset.caption||'Vidya Ashram public promotional artwork';
}
function openLightbox(index){
 lastFocus=document.activeElement;showImage(index);lightbox.hidden=false;document.body.classList.add('no-scroll');$('#lightboxClose').focus();
}
function closeLightbox(){lightbox.hidden=true;document.body.classList.remove('no-scroll');if(lastFocus?.focus)lastFocus.focus()}
galleryItems.forEach((item,index)=>item.addEventListener('click',()=>openLightbox(index)));
$('#lightboxClose').addEventListener('click',closeLightbox);
$('#lightboxPrev').addEventListener('click',()=>showImage(galleryIndex-1));
$('#lightboxNext').addEventListener('click',()=>showImage(galleryIndex+1));
lightbox.addEventListener('click',e=>{if(e.target===lightbox)closeLightbox()});

/* AI-style enquiry guide — deterministic and based on checked public information */
const panel=$('#chatPanel'),messages=$('#chatMessages'),question=$('#chatQuestion');
let language='en',spoken=false;
function openChat(){panel.hidden=false;$('#chatLaunch').setAttribute('aria-expanded','true');question.focus()}
function closeChat(){panel.hidden=true;$('#chatLaunch').setAttribute('aria-expanded','false')}
$('#chatLaunch').addEventListener('click',openChat);
$('#faqAsk').addEventListener('click',openChat);
$('#chatClose').addEventListener('click',closeChat);
$('#languageToggle').addEventListener('click',()=>{language=language==='en'?'hi':'en';$('#languageToggle').textContent=language==='en'?'हि':'EN';question.placeholder=language==='en'?'Ask about programmes or guidance…':'कोर्स या जानकारी के बारे में पूछें…'});
function replyFor(query){
 const s=query.toLowerCase(),hindi=/[\u0900-\u097f]/.test(query)||language==='hi';
 const reply=(en,hi)=>hindi?hi:en;
 if(/class|grade|standard|school|कक्षा|क्लास/.test(s))return reply('Public posts mention all-subject support in some primary and middle-school creatives, Science and Mathematics for Classes 7–10, and subject coaching for Classes 11–12. Class ranges differ between posts, so confirm the active batches.','Public posts mein kuch promotional creatives mein primary aur middle classes ke liye all-subject support, Classes 7–10 ke liye Science aur Maths, aur Classes 11–12 ke liye subject coaching mention hai. Posts mein class ranges alag hain, isliye current batches confirm karein.');
 if(/jee|neet|foundation|entrance/.test(s))return reply('IIT-JEE and NEET foundation guidance is promoted publicly. Exact syllabus, eligibility, faculty and batch schedule need confirmation. Call +91 97162 42676.','IIT-JEE aur NEET foundation guidance public posts mein advertise ki gayi hai. Exact syllabus, eligibility, faculty aur batch schedule centre se confirm karein. Call: +91 97162 42676.');
 if(/science|math|physics|chemistry|biology|subject|गणित|विज्ञान/.test(s))return reply('Science and Mathematics are mentioned for school classes. Senior-school creatives also mention Physics, Chemistry, Mathematics and Biology. Please confirm current subject combinations.','School classes ke liye Science aur Mathematics mention hain. Senior-school creatives mein Physics, Chemistry, Mathematics aur Biology bhi listed hain. Current subject combinations confirm karein.');
 if(/ssc|gd|chsl/.test(s))return reply('SSC GD and CHSL appear in one older promotional flyer. Please call the institute to confirm whether a current batch is available.','Ek older promotional flyer mein SSC GD aur CHSL ka mention hai. Current batch ke liye centre se call par confirm karein.');
 if(/home|tuition|area|घर|ट्यूशन/.test(s))return reply('Home tuition around Alipur is mentioned publicly. Tutor availability, subjects, nearby-area coverage and fees need direct confirmation.','Alipur aur aas-paas home tuition ka public posts mein mention hai. Tutor availability, subjects, area aur fees directly confirm karein.');
 if(/fee|price|cost|timing|batch|schedule|duration|फीस|समय|टाइम/.test(s))return reply('A current fee chart, duration and subject-wise timetable were not available in the public material reviewed. Please call +91 97162 42676 and ask for the latest details.','Current fee chart, duration aur subject-wise timetable public sources mein nahi mile. Latest details ke liye +91 97162 42676 par call karein.');
 if(/demo|trial|free|डेमो/.test(s))return reply('A free demo is mentioned in public promotional posts. Current availability is not confirmed. Call or WhatsApp +91 97162 42676 to ask for a suitable slot.','Public promotional posts mein free demo ka mention hai, lekin current availability confirm nahi. Slot ke liye +91 97162 42676 par call ya WhatsApp karein.');
 if(/address|location|where|map|contact|phone|number|पता|कहाँ|कहां/.test(s))return reply('Room No. 101, 1st Floor, Jaimal Market, opposite Dayal Market, Main Narela Road, Alipur, Delhi 110036. Public contact: +91 97162 42676.','पता: Room No. 101, 1st Floor, Jaimal Market, Dayal Market के सामने, Main Narela Road, Alipur, Delhi 110036. Public contact: +91 97162 42676.');
 if(/result|rank|review|rating|feedback|रिजल्ट|रिव्यू/.test(s))return reply('The public Google listing snapshot showed 4.9/5 from 28 reviews. I could not verify student ranks or marks records, so I will not invent results. Open the Reviews section for the original listing.','Public Google listing snapshot mein 28 reviews ke saath 4.9/5 rating dikh rahi thi. Verified student ranks ya marks records nahi mile, isliye main results invent nahi karunga. Original listing ke liye Reviews section dekhein.');
 return reply('I can help with public information about classes, subjects, JEE / NEET guidance, SSC GD / CHSL, home tuition, demo enquiries and the address. For fees or current batches, please confirm with the institute.','Main public information ke basis par classes, subjects, JEE / NEET, SSC GD / CHSL, home tuition, demo aur address ke baare mein guide kar sakta hoon. Fees aur current batches centre se confirm karein.');
}
function addMessage(text,kind){
 const node=document.createElement('div');node.className='chat-message '+kind;node.textContent=text;messages.append(node);messages.scrollTop=messages.scrollHeight;return node;
}
function sendQuestion(value){
 const text=String(value||'').trim();if(!text)return;
 addMessage(text,'user');question.value='';
 const answer=replyFor(text);
 window.setTimeout(()=>{
  addMessage(answer,'bot');
  if(spoken&&'speechSynthesis'in window){speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(answer);utter.lang=/[\u0900-\u097f]/.test(answer)?'hi-IN':(language==='hi'?'hi-IN':'en-IN');speechSynthesis.speak(utter)}
 },130);
}
$('#chatSend').addEventListener('click',()=>sendQuestion(question.value));
question.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();sendQuestion(question.value)}});
$$('[data-question]').forEach(button=>button.addEventListener('click',()=>sendQuestion(button.dataset.question)));
$('#speechToggle').addEventListener('click',()=>{spoken=!spoken;$('#speechToggle').textContent=spoken?'Disable spoken replies':'Enable spoken replies';if(!spoken&&'speechSynthesis'in window)speechSynthesis.cancel()});
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#voiceInput').addEventListener('click',()=>{
 if(!SpeechRecognition){$('#chatStatus').textContent='Voice input is not supported in this browser.';return}
 const recognition=new SpeechRecognition();recognition.lang=language==='hi'?'hi-IN':'en-IN';recognition.interimResults=false;
 recognition.onstart=()=>$('#chatStatus').textContent='Listening…';
 recognition.onresult=e=>sendQuestion(e.results[0][0].transcript);
 recognition.onerror=()=>$('#chatStatus').textContent='Voice input could not be captured.';
 recognition.onend=()=>$('#chatStatus').textContent='FAQ prototype · No server storage';
 recognition.start();
});

/* Owner dashboard: mock values only, search/filter/export are local */
const dashboard=$('#dashboard'),publicSite=$('#publicSite'),chatLaunch=$('#chatLaunch');
function showDashboard(on){
 dashboard.hidden=!on;publicSite.hidden=on;chatLaunch.hidden=on;closeChat();
 document.body.classList.toggle('no-scroll',on);window.scrollTo({top:0,behavior:'instant'});
 if(on)initCharts();
}
$('#ownerPreview').addEventListener('click',()=>showDashboard(true));
$('#backToSite').addEventListener('click',()=>showDashboard(false));
const sampleLeads=[
 {name:'Sample learner A',interest:'Class 9 · Science',date:'27 Dec 2026',status:'New'},
 {name:'Sample learner B',interest:'Class 11 · Physics',date:'26 Dec 2026',status:'Contacted'},
 {name:'Sample learner C',interest:'JEE Foundation',date:'26 Dec 2026',status:'Demo booked'},
 {name:'Sample learner D',interest:'Home tuition',date:'25 Dec 2026',status:'Joined'},
 {name:'Sample learner E',interest:'Class 8 · All subjects',date:'24 Dec 2026',status:'New'},
 {name:'Sample learner F',interest:'NEET Foundation',date:'23 Dec 2026',status:'Contacted'},
 {name:'Sample learner G',interest:'SSC GD / CHSL',date:'22 Dec 2026',status:'Demo booked'}
];
function renderLeads(){
 const q=$('#leadSearch').value.toLowerCase(),filter=$('#leadFilter').value;
 const rows=sampleLeads.filter(item=>(filter==='all'||item.status===filter)&&(item.name+' '+item.interest+' '+item.status).toLowerCase().includes(q));
 $('#leadRows').innerHTML=rows.length?rows.map(item=>{
  const cls=item.status==='New'?'status-new':item.status==='Joined'?'status-joined':'';
  return '<tr><td>'+item.name+'</td><td>'+item.interest+'</td><td>'+item.date+'</td><td><span class="lead-status '+cls+'">'+item.status+'</span></td></tr>';
 }).join(''):'<tr><td colspan="4">No matching sample enquiries.</td></tr>';
}
$('#leadSearch').addEventListener('input',renderLeads);
$('#leadFilter').addEventListener('change',renderLeads);
renderLeads();
$('#exportLeads').addEventListener('click',()=>{
 const head=['Learner','Interest','Date','Status'];
 const csv=[head,...sampleLeads.map(x=>[x.name,x.interest,x.date,x.status])].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='vidya-ashram-sample-enquiries.csv';a.click();URL.revokeObjectURL(url);
});
let chartsReady=false,trendChart=null,sourceChart=null;
function initCharts(){
 if(chartsReady)return;chartsReady=true;
 if(!window.Chart)return;
 const trend=$('#enquiryChart'),source=$('#sourceChart');
 const labels=['01–05','06–10','11–15','16–20','21–25','26–30'];
 trendChart=new Chart(trend,{type:'line',data:{labels,datasets:[{label:'Enquiries',data:[11,18,14,23,19,31],borderColor:'#a92f3f',backgroundColor:'rgba(169,47,63,.1)',fill:true,tension:.42,borderWidth:2.5,pointRadius:3,pointHoverRadius:5,pointBackgroundColor:'#fff',pointBorderColor:'#a92f3f'}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{backgroundColor:'#14233b',padding:11,displayColors:false}},scales:{x:{grid:{display:false},ticks:{color:'#7b8795',font:{family:'Manrope',size:9}}},y:{beginAtZero:true,grid:{color:'#edf0f3'},ticks:{color:'#7b8795',font:{family:'Manrope',size:9},stepSize:10}}}}});
 sourceChart=new Chart(source,{type:'doughnut',data:{labels:['Website','WhatsApp','Phone','Other'],datasets:[{data:[42,31,18,9],backgroundColor:['#a92f3f','#dfb95e','#53789e','#b8c2cc'],borderWidth:3,borderColor:'#fff',hoverOffset:5}]},options:{responsive:true,maintainAspectRatio:false,cutout:'72%',plugins:{legend:{display:false},tooltip:{backgroundColor:'#14233b',padding:10}}}});
 $('#dashPeriod').addEventListener('change',e=>{
  const days=Number(e.target.value);
  if(!trendChart)return;
  trendChart.data.labels=days===7?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:days===90?['Week 1','Week 2','Week 3','Week 4','Week 5','Week 6']:labels;
  trendChart.data.datasets[0].data=days===7?[4,7,5,9,6,11,8]:days===90?[26,31,28,37,34,42]:[11,18,14,23,19,31];
  trendChart.update();
 });
}
$$('[data-dash-tab]').forEach(button=>button.addEventListener('click',()=>{
 $$('[data-dash-tab]').forEach(b=>b.classList.toggle('active',b===button));
 const tab=button.dataset.dashTab;
 const headings={overview:'Good afternoon, Owner.',enquiries:'Enquiry management',courses:'Programme overview',reports:'Performance reports'};
 $('#dashTitle').textContent=headings[tab]||headings.overview;
 document.querySelector('.dash-page-head>div>p').textContent=tab==='overview'?'Here’s a high-level view of the sample enquiry workspace.':'This preview uses fictional values only. Connect an approved backend before using real institute data.';
 if(tab==='enquiries'){$('#leadSearch').focus({preventScroll:true})}
 if(tab==='courses')$('#leadFilter').value='all';
 renderLeads();
}));

/* Keyboard and media fallbacks */
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!lightbox.hidden){closeLightbox();return}
  if(!panel.hidden){closeChat();return}
  if(nav.classList.contains('open'))closeNav();
  if(!dashboard.hidden)showDashboard(false);
 }
 if(!lightbox.hidden&&e.key==='ArrowRight')showImage(galleryIndex+1);
 if(!lightbox.hidden&&e.key==='ArrowLeft')showImage(galleryIndex-1);
});
$$('img').forEach(img=>img.addEventListener('error',()=>{
 img.dataset.failed='true';img.style.visibility='hidden';
 const wrap=img.parentElement;if(wrap)wrap.classList.add('image-unavailable');
}));
})();