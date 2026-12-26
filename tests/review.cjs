// Run from repository root with Node 24 and jsdom installed.
const html=require('node:fs').readFileSync('index.html','utf8')
const {JSDOM}=require('jsdom'),assert=require('node:assert/strict')
let alerts=[]
function boot(data){return new JSDOM(html,{url:'https://example.org/',runScripts:'dangerously',beforeParse(w){Object.assign(w,{confirm:()=>true,alert:m=>alerts.push(m),scrollTo(){},TextEncoder});Object.defineProperty(w,'crypto',{value:crypto});if(data)w.localStorage.setItem('rupee.ledger.v1',data)}}).window}
const old=boot(JSON.stringify({si:false,banks:['Unused','HNB'],opening:[0,110000,0],tx:[{sms:'legacy',src:1,from:1,type:0,to:0,amount:500,date:'2025-01-01',adj:[[1,10000]]}]}))
old.eval("state=rebuild(state,{old:state.banks,banks:['HNB'],amounts:new Map()},{});removeEntry(0)")
assert.equal(old.eval("String(state.opening)"),'100000,0')
let w=boot()
w.eval(`(async()=>{
const check=(x,m)=>{if(!x)throw Error(m)}
const S='LKR 3,000.00 debited from AC **X for CEFT 25/12/2025 00:51:44 Do not Share OTP',C='You have authorized LKR 3000 from Your Savings A/C No. X on 2025-12-25 at 00:51:45 Available account balance is Rs.11000.00',G=C.replace('3000','1167').replace('11000','9833').replace('00:51:45','10:24:02'),A='HNB ATM Withdrawal e-Receipt Amt(Approx.): 5000.00 LKR A/C: X Txn Fee: 30.00LKR Date: 25.12.25 Time:09:43',H='LKR 6,000.00 credited to Ac No:X on 21/12/25 22:34:57 Reason:CEFT-X Bal:LKR 6983.51 *DO NOT SHARE ACCOUNT DETAILS /OTP*',N='Dear Customer, LKR 1,234.00 Credited to your A/c XX on 25/12/2025 at 10:24. Call Centre 1972',P='Your account has been debited with LKR 125.00 on 25/12/2025 at 12:20:30 Available Balance Rs. 2000.00'
const reset=si=>{state={si,banks:['Sampath Bank','Central Finance','HNB'],opening:[1000000,800000,1000000,0],tx:[]};home()}
const sum=()=>ledger(state.opening,state.tx,'2025-12-25')
async function paste(s){pasteSMS();get('sms').value=s;await previewSMS()}
function post(k,d){if(get('kind')){get('kind').value=k;get('kind').oninput();if(d!=null)get('other').value=d}quickSave();check(!smsDraft,'save')}
setup();get('pick').value=0;get('pick').dispatchEvent(new Event('change'));check(draft.banks.length===1,'pick');amounts();get('opening').requestSubmit();get('person').value='A';get('reg').requestSubmit();check(state.opening.length===2,'setup')
for(let si of [true,false]){
reset(si);settings();preferences();check(get('period'),'prefs')
for(let [i,s] of [S,C,H,A,N,P,P.replace('LKR','Rs.'),'Your Account X was credited by LKR 125.00 on 25/12/2025 01:23:40 PM','Seylan Card XX debit Txn 123 of LKR 125.00 done on 25/12/2025 01:23:40 PM','ATM Cash Deposit Rs 200.00 To A/C No XX with BOC'].entries()){
 setupPhone(i);let re=new RegExp(pattern(i).slice(5),'is'),u=s.replace(re,bridgeURL+templates[i][3])
 check(u.startsWith(bridgeURL)&&decodeAlert(u.slice(bridgeURL.length)),'template '+i+' '+u)
 check(!re.test(s+' OTP 123456'),'OTP')
}
for(let rev of [true,false]){
reset(si);await paste(rev?C:S);post(rev?3:2,rev?0:1)
await paste(G);post(0,0);await paste(rev?S:C);get('details').querySelector('button').click();await paste(A);post()
for(let s of [S,C,G,A]){await paste(s);check(!smsDraft,'duplicate')}
let r=sum();check(r.total===2680300&&r.expense===119700&&r.income===0&&String(r.b)==='700000,983300,497000,500000',JSON.stringify(r))
removeEntry(1);check(sum().b[3]===0&&sum().b[2]===1000000,'atm delete')
}
reset(si);await paste(S);post(2,1);await paste(C.replace('00:51','00:56'));post(1);check(sum().income===300000,'separate')
await paste(P);check(get('amt').value==='125.00'&&!get('bankId').value,'common')
for(let x of ['no',S+' OTP 123456',P+' failed','Available balance LKR 100.00'])check(!parseSMS(x),'invalid')
categories();for(let k of [0,1]){get('cat'+k).value='Custom '+k;newCategory(k)}
add();get('from').value=0;get('amount').value=15;get('extra').value=7;record();historyPage(0);check(get('app').textContent.includes('Custom 0'),'expense category')
add(0);get('amount').value=25;get('type').value=1;change();get('extra').value=6;record();historyPage(2,0);check(get('app').textContent.includes('Custom 1')&&state.tx.length===3,'edit')
let data=JSON.stringify(state);reset(si);await restore({files:[{text:()=>data}]});check(JSON.stringify(state)===data,'restore')
removeEntry(0);check(sum().income===300000,'delete')
history.replaceState(null,'','#r1=S~credited~100.00~21/12/2025~09:12:33');await incoming();check(!location.hash&&get('amt')&&state.tx.length===2,'preview')
}
const copy=JSON.stringify(state)
session={revision:1,token:'test'};api=async()=>[{revision:2}]
await cloudSave({...state,si:!state.si});check(session.revision===2&&localStorage.getItem(key)===copy,'isolated cloud save')
api=async()=>[];await cloudSave({...state,tx:[]});check(state.tx.length===2&&session.revision===2,'conflict')
return copy})()`).then(data=>{assert.equal(boot(data).eval('JSON.stringify(state)'),data);assert.equal(alerts.length,1);console.log('PASS including expected stale version rejection')})