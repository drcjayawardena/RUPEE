// Node 24 with jsdom. All network calls are stubbed.
const assert=require('node:assert/strict'),{JSDOM}=require('jsdom')
const html=require('node:fs').readFileSync('index.html','utf8')
const init={opening:[1000000,800000,1000000,0],si:false,banks:['Sampath Bank','Central Finance','HNB'],tx:[]}
const key='rupee.ledger.v1',sk='rupee.firebase'
function boot(book=init){
 const files=[],alerts=[]
 const w=new JSDOM(html,{url:'https://test.invalid/',runScripts:'dangerously',beforeParse(w){
  w.localStorage.setItem(key,JSON.stringify(book))
  Object.assign(w,{scrollTo(){},TextEncoder,alert:m=>alerts.push(m),confirm:()=>true,fetch:async()=>{throw Error('offline')}})
  Object.defineProperty(w,'crypto',{value:crypto})
  w.URL.createObjectURL=b=>{files.push(b);return 'blob:test'}
  w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=()=>{}
 }}).window
 w.eval("setSession({uid:'test',email:'test@example.org',ver:'A',dirty:false});home()")
 return {w,files,alerts,e:s=>w.eval(s),read:()=>JSON.parse(w.localStorage.getItem(key))}
}
async function conflicts(){
 let remote=structuredClone(init),ver='A',writes=0
 const a=boot(),b=boot()
 for(const d of [a,b]){
  d.w.confirm=()=>{throw Error('destructive choice')}
  d.w.fetch=async(url,opt)=>{
   if(opt.method==='PATCH'){
    writes++
    if(new URL(url).searchParams.get('currentDocument.updateTime')!==ver)return Response.json({error:{status:'FAILED_PRECONDITION'}},{status:409})
    remote=JSON.parse(JSON.parse(opt.body).fields.data.stringValue)
    return Response.json({updateTime:ver='B'})
   }
   return Response.json({fields:{data:{stringValue:JSON.stringify(remote)}},updateTime:ver})
  }
  d.e("token='fake';expires=Date.now()+60000")
 }
 await Promise.all([a.e('syncing'),b.e('syncing')])
 for(const [d,n] of [[a,1200],[b,2300]])await d.e("save({...state,tx:[{type:0,amount:"+n+",date:'2025-12-25',from:0,to:0}]});syncing")
 assert.equal(writes,2);assert.equal(remote.tx[0].amount,1200);assert.equal(b.read().tx[0].amount,2300)
 assert.equal(b.e('session.ver'),'A');assert.equal(b.e('paused()'),true)
 await b.e('sync()');await b.e('sync()')
 assert.deepEqual(JSON.parse(b.e("localStorage.getItem(holdKey('test')+'.remote')")),remote)
 b.e('exportDevice()');await b.e('exportRemote()')
 assert.deepEqual(JSON.parse(await b.files[0].text()),b.read())
 assert.deepEqual(JSON.parse(await b.files[1].text()),remote)
 b.e("session=JSON.parse(localStorage.getItem(syncKey));save({...state,tx:[]})")
 await b.e('sync()');assert.equal(writes,2);assert.equal(b.read().tx.length,1)
 assert.equal(remote.tx[0].amount,1200)
 a.w.close();b.w.close()
}
const S='LKR 3,000.00 debited from AC **X for CEFT 25/12/2025 00:51:44 Do not Share OTP'
const C='You have authorized LKR 3000 from Your Savings A/C No. X on 2025-12-25 at 00:51:45 Available account balance is Rs.11000.00'
const groceries=C.replace('3000','1167').replace('11000','9833').replace('00:51:45','10:24:02')
const atm='HNB ATM Withdrawal e-Receipt Amt(Approx.): 5000.00 LKR A/C: X Txn Fee: 30.00LKR Date: 25.12.25 Time:09:43'
async function sms(reverse,independent){
 const {w,files,e,read}=boot({...init,si:reverse})
 const paste=async s=>{w.input=s;await e("pasteSMS();get('sms').value=input;previewSMS()")}
 const ledger=()=>e("ledger(state.opening,state.tx,'2025-12-25')")
 await paste(reverse?C:S);e(reverse?'quickSave(3,0)':'quickSave(2,1)')
 assert.equal(read().tx.length,1)
 const other=independent?C.replace('00:51','00:56').replace('11000','14000'):reverse?S:C
 if(!independent){await paste(groceries);e('quickSave(0,0)')}
 const before=read();await paste(other);assert.deepEqual(read(),before)
 assert.equal(e('smsDraft.matches.length'),1)
 w.confirm=()=>false;e('pair(state.tx.length-1)');assert.deepEqual(read(),before);w.confirm=()=>true
 if(independent){e('quickSave(1,0)');assert.equal(ledger().income,300000);assert.equal(read().tx.length,2);assert.equal(ledger().b[1],1400000)}
 else{
  e("get('app').querySelector('button[onclick^=pair]').click()")
  assert.ok(read().tx[1].sms2);assert.equal(ledger().b[1],983300)
  await paste(atm);e('quickSave(2,3)')
  assert.equal(ledger().total,2680300);assert.equal(ledger().expense,119700);assert.equal(ledger().income,0)
 }
 for(const s of [reverse?C:S,other]){await paste(s);assert.equal(e('smsDraft'),null)}
 assert.deepEqual(read().opening,init.opening)
 const saved=read();e('backup()');const data=await files[0].text();assert.deepEqual(JSON.parse(data),saved)
 w.data=data;await e('restore({files:[{text:async()=>data}]})');assert.deepEqual(read(),saved)
 await e("history.replaceState(null,'','#sms=secret');incoming()");assert.equal(e('smsDraft'),null);assert.equal(w.location.hash,'')
 await e("history.replaceState(null,'','#r1=S~credited~125.00~25/12/2025~01:10:00');incoming()")
 assert.equal(e('smsDraft.amount'),12500);assert.deepEqual(read(),saved)
 w.close()
}
;(async()=>{
 await conflicts()
 await sms(false,false);await sms(true,false);await sms(false,true)
 const old={...init,balAt:{HNB:'2025-01-01'},tx:[{type:0,amount:500,from:2,to:0,date:'2025-01-01',sms:'old',adj:[[2,500]]}]}
 const d=boot(old);assert.deepEqual(d.read(),old);assert.ok(d.e('validBackup(state)'));d.w.close()
 console.log('PASS')
})()