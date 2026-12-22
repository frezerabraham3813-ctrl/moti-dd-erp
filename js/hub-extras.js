(()=>{
const main=document.querySelector('main.hub');
const card=(title,body)=>{const s=document.createElement('section');s.className='hub-card';s.style.marginTop='14px';s.innerHTML=`<h2>${title}</h2>${body}`;main.appendChild(s);return s;};

// Weekly quiz: 4 weeks x 5; first option is correct
const Q=`What do you do first before opening an ATM?;Verify authorization and ID;Unplug the cables;Remove the cassettes
The card reader cannot read cards. First step?;Clean it and test again;Replace the computer;Leave the machine
Why wear an ESD wrist strap?;To protect electronics from static;To power the board;To cool the board
What is the goal of preventive maintenance?;Prevent faults before they happen;Repair only after failure;Increase costs
What does SLA stand for?;Service Level Agreement;System Login Access;Spare List Area
The receipt printer is not printing. Check first?;The paper;The vault;The camera
Before replacing a circuit board you should?;Switch off the power;Spray it with water;Wash the cassette
A good ticket report includes?;Problem, cause and solution;Only a name;Nothing
An ATM is offline. First check?;Network cable and router;Dismantle the dispenser;Replace the screen
What happens to a faulty spare part?;It is recorded and returned;It is thrown away;It is taken home
The dispenser has a note jam. What do you do?;Clear it with the authorized person following procedure;Pull the notes by force;Count and keep the cash alone
A customer is upset. You should?;Listen and explain the situation;Argue;Hang up
How is an ITM mainly different from an ATM?;It connects to a teller by video;It never gives cash;It needs no power
How should passwords be handled?;Kept secret;Stuck on the machine;Shared with everyone
An SLA is about to be missed. You should?;Escalate early;Stay silent;Close the ticket
Card printer output is faded. You should?;Clean the printhead and check the ribbon;Heat the card;Change the network
What does a UPS do?;Gives backup power during an outage;Cuts paper;Reads cards
You see a suspected skimmer. You should?;Not touch it and report at once;Throw it away;Ignore it
After finishing a job you should?;Test and record it;Leave at once;Delete the records
When do you request a spare part?;After diagnosis confirms the need;Without checking;Every day for everything
What should you carry on a site visit?;ID and work order;Nothing;Only a phone
Before unplugging an ATM PC you should?;Shut it down properly;Pull the plug at once;Open the vault
A screen is black but the ATM has power. Check first?;Display cable and power;The receipt paper;The card stock
The EPP is used for?;Secure PIN entry;Printing receipts;Counting notes
Who may handle cash in cassettes?;Authorized custodians;Any passer-by;Any visitor
Card reader cleaning uses?;An approved cleaning card;Water;Sandpaper
An ATM keeps restarting. First look at?;Power supply and error logs;The signboard;The paint
Error logs help you to?;Find the cause of faults;Decorate reports;Charge the UPS
After replacing a part you should?;Run a test transaction or diagnostics;Leave immediately;Skip the report
A loose cable should be?;Secured properly;Left hanging;Cut off
Before touching internal power parts?;Disconnect power;Wet your hands;Wear rings
Thermal receipt paper prints blank. Likely cause?;Roll loaded the wrong side up;Low vault cash;Wrong keyboard
A shared customer card should be?;Handled by bank procedure;Kept by the technician;Thrown away
Unknown USB drive found near an ATM?;Do not plug it in, report it;Plug it in to see;Take it home
Software updates on ATMs should be?;Approved and recorded;Downloaded from anywhere;Done secretly
Good practice before a software change?;Make a backup;Delete the logs;Remove the lock
High heat inside an ATM can be caused by?;A blocked or failed fan;A full receipt bin;A new keypad
Dust in sensors may cause?;False jams and read errors;Faster work;More memory
When you cannot fix a fault on site?;Escalate with clear details;Mark it solved;Say nothing
A branch asks for a status update. You should?;Give an honest update and next step;Avoid the call;Guess a time
MTTR means?;Mean Time To Repair;Main Terminal To Reset;Monthly Total Transaction Report
Uptime means?;Time the machine is in service;Time spent driving;Battery weight
An IP conflict affects?;Network connection;Paper size;Door hinges
The ping command checks?;Network reachability;Printer ink;Cash amount
A UPS battery that cannot hold charge should be?;Reported and replaced;Ignored;Heated
When lifting heavy equipment?;Bend your knees and get help;Bend your back;Rush alone
A burning smell from a machine means?;Cut power safely and report;Keep running it;Spray water
Tools after a job should be?;Counted and collected;Left inside the ATM;Given to customers
Customer information you see at work is?;Confidential;For social media;For friends
A phone caller asks for an admin password. You?;Refuse and verify identity;Give it quickly;Post it in chat
Spare part records matter because?;They track stock and accountability;They fill paper;They slow work
Attendance should be recorded?;Honestly and on time;By a friend;At month end from memory
A safe on-road habit for field work?;No phone use while driving;Speed to meet SLA;Skip the seat belt
The first step in troubleshooting is?;Identify the symptom;Replace everything;Close the ticket
After a fix, the branch should?;Be informed and confirm it works;Not be told;Find out alone
A printer head is cleaned with?;An approved alcohol swab or kit;A knife;Soap and water
If two faults appear at once?;Prioritize by impact and SLA;Choose at random;Fix neither
A damaged power cord should be?;Replaced before use;Taped and hidden;Used carefully forever
Why label cables before removal?;To reconnect them correctly;For decoration;To add weight
Teamwork on a hard fault means?;Sharing findings and asking for help;Hiding the problem;Blaming others`.split('\n').map(l=>l.split(';'));
// Manager picks 3 of the 60 each week
const qz=card('📝 Weekly Quiz (3 questions)','<div id="qzMgr" hidden><p>Tick 3 questions, then release.</p><div style="max-height:260px;overflow:auto">'+Q.map((q,n)=>`<label style="font-weight:400"><input type="checkbox" style="width:auto" value="${n}"> ${n+1}. ${q[0]}</label>`).join('')+'</div><p><button id="qzPub">Release 3 questions</button></p><h3>Employee results</h3><div class="table-wrap" id="qzRes"></div><hr></div><div id="qzBody"><p class="muted">Loading…</p></div>');
const $q=s=>qz.querySelector(s);let shown;
function ask(ids){const body=$q('#qzBody'),set=ids.map(n=>Q[n]).filter(Boolean);if(!set.length){body.innerHTML='<p class="muted">The manager has not released this week’s questions yet.</p>';return;}
 body.innerHTML=set.map(([q,...o],n)=>`<fieldset style="border:0;padding:0;margin:0 0 12px"><legend><b>${n+1}. ${q}</b></legend>${o.map((x,k)=>({x,k,r:Math.random()})).sort((a,b)=>a.r-b.r).map(a=>`<label style="font-weight:400"><input type="radio" style="width:auto" name="q${n}" value="${a.k}"> ${a.x}</label>`).join('')}</fieldset>`).join('')+'<button id="qzGo">Check my answers</button> <b id="qzOut" aria-live="polite"></b>';
 $q('#qzGo').onclick=()=>{let c=0;set.forEach((q,n)=>{const v=body.querySelector(`input[name=q${n}]:checked`),ok=v&&v.value==='0';if(ok)c++;body.querySelectorAll('legend')[n].style.color=ok?'#16a34a':'#dc2626';});$q('#qzOut').textContent=`Score: ${c}/${set.length}`;save(ids.join(','),c,set.length);};}
async function save(quiz,score,total){$q('#qzGo').disabled=true;const {error}=await db.from('hub_quiz_results').insert({quiz,score,total});$q('#qzOut').textContent+=!error?' (saved)':error.code==='23505'?' (your first score is already recorded)':' (not saved: '+error.message+')';if(error&&error.code!=='23505')$q('#qzGo').disabled=false;}
async function results(){const box=$q('#qzRes');if(!shown){box.textContent='Release questions to see results.';return;}const [p,r]=await Promise.all([db.from('profiles').select('id,full_name').eq('role','engineer').eq('active',true).order('full_name'),db.from('hub_quiz_results').select('user_id,score,total,created_at').eq('quiz',shown)]);if(p.error||r.error){box.textContent='Could not load results. Run hub_results.sql.';return;}const by=Object.fromEntries(r.data.map(x=>[x.user_id,x]));box.innerHTML=`<p>${p.data.filter(u=>by[u.id]).length} of ${p.data.length} answered</p><table><thead><tr><th>Employee</th><th>Score</th><th>Answered on</th></tr></thead><tbody>${p.data.map(u=>{const x=by[u.id];return `<tr><td>${esc(u.full_name)}</td><td>${x?x.score+'/'+x.total:'Not yet'}</td><td>${x?new Date(x.created_at).toLocaleString('en-GB',{timeZone:'Africa/Addis_Ababa'}):'—'}</td></tr>`;}).join('')}</tbody></table>`;}
async function syncQuiz(){const {data,error}=await db.from('hub_puzzle').select('quiz').eq('id',1).maybeSingle();if(error){$q('#qzBody').textContent='Quiz is not set up. Run hub_quiz.sql.';return;}const v=data?.quiz||'';if(v!==shown){shown=v;ask(v?v.split(',').map(Number):[]);}if(ME?.role==='manager')results();}
const boxes=()=>[...qz.querySelectorAll('#qzMgr input:checked')];
$q('#qzMgr').onchange=e=>{if(boxes().length>3)e.target.checked=false;};
$q('#qzPub').onclick=async()=>{const ids=boxes().map(b=>b.value);if(ids.length!==3)return alert('Please tick exactly 3 questions.');const {error}=await db.from('hub_puzzle').upsert({id:1,quiz:ids.join(',')});if(error)alert(error.message);else{await syncQuiz();alert('Released');}};
const waitQ=setInterval(()=>{if(!ME)return;clearInterval(waitQ);if(ME.role==='manager')$q('#qzMgr').hidden=false;syncQuiz();setInterval(syncQuiz,30000);},300);

})();
