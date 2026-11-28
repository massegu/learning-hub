"""R19.5 browser integration: actual app scripts, real DOM, synthetic Auth/RPC.
Runs locally in Chromium; never connects to hosted Supabase or Cloudflare.
Tests the selected branch's real practice/selector/observer, NOT the live staging website.
"""
import functools
import http.server
import json
import os
import threading
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from browser_support import ROOT, SDK, QuietHandler

P1='11111111-1111-4111-8111-111111111111'
P2='22222222-2222-4222-8222-222222222222'
USER='33333333-3333-4333-8333-333333333333'
CHILD='44444444-4444-4444-8444-444444444444'
class Service:
    def __init__(self):
        self.lock=threading.Lock()
        self.reserved={}
        self.history=[]
        self.offline=False
        self.calls=[]
    def invoke(self,kind,payload):
        with self.lock:
            self.calls.append(kind)
            p=payload.get('p_profile')
            r=payload.get('p_request')
            if kind=='r195_reserve':
                if self.offline:
                    return {'error':{'code':'NETWORK'}}
                for existing in self.reserved.values():
                    if existing['profile']==p and existing['request']==r:
                        return {'data':{'status':'reserved','requestId':r,'caseId':existing['caseId']}}
                for c in payload['p_candidates']:
                    used=any(x['profile']==p and x['caseId']==c['caseId'] for x in self.reserved.values()) or any(
                        x['profile']==p and x['caseId']==c['caseId'] for x in self.history)
                    if used:
                        continue
                    self.reserved[r]={'request':r,'profile':p,'caseId':c['caseId'],'family':c['family'],
                                      'ageBand':c['ageBand'],'level':c['level']}
                    return {'data':{'status':'reserved','requestId':r,'caseId':c['caseId']}}
                return {'data':{'status':'coverage_exhausted','requestId':r}}
            if kind=='r195_confirm':
                if self.offline:
                    return {'error':{'code':'NETWORK'}}
                row=self.reserved.get(r)
                if not row or row['profile']!=p:
                    return {'error':{'code':'NOT_FOUND'}}
                if not any(x['request']==r for x in self.history):
                    self.history.append(dict(row))
                return {'data':{'status':'confirmed','requestId':r,'caseId':row['caseId']}}
            if kind=='r195_release':
                row=self.reserved.get(r)
                if not row or row['profile']!=p:
                    return {'data':{'status':'absent'}}
                if any(x['request']==r for x in self.history):
                    return {'data':{'status':'confirmed'}}
                del self.reserved[r]
                return {'data':{'status':'released'}}
            raise AssertionError('Unknown RPC '+kind)
service=Service()
handler=functools.partial(QuietHandler,directory=str(ROOT))
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{server.server_port}'
SETUP=r"""
window.__r195QA={};
window.__r195QA.setup=(userId,profileId)=>{
 window.__r195QA.confirmed=0;
 const api={...window.LearningAPI,user:{id:userId},createAttemptId:()=>crypto.randomUUID(),
  client:{
   from(table){
    if(table==='learner_profiles')return {select:()=>({eq:()=>({maybeSingle:async()=>({data:{id:profileId},error:null})})})};
    if(table==='content_seen'){
     return {select(){return {eq(){return this;},order(){return this;},
      range:async(a,b)=>{
       const res=await fetch('/__r195_history?profile='+profileId);
       const rows=await res.json();return {data:rows.slice(a,b+1),error:null};
      }};}}
    }
    throw Error('Unexpected table '+table);
   },
   async rpc(name,args){const reply=await (await fetch('/__r195_rpc',{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})})).json();
    if(name==='r195_confirm'&&reply?.data?.status==='confirmed')window.__r195QA.confirmed=(window.__r195QA.confirmed||0)+1;
    return reply;}
  }};
 window.LearningAPI=api;
 const session=GliaxR192Practice.createSession('R195-browser-fixture', {api,profileId,userId});
 window.__r195QA.api=api;
 window.__r195QA.session=session;
 window.__r195QA.profileId=profileId;
 window.__r195QA.userId=userId;
 return true;
};
window.__r195QA.select=async()=>{
 const item=await window.__r195QA.session.next('CP','executive','junior',2);
 if(!item)throw Error('Missing selected exercise');
 return item;
};
window.__r195QA.mount=(item)=>{
 const old=document.querySelector('#r195-fixture');
 if(old)old.remove();
 const outer=document.createElement('div');
 outer.id='r195-fixture';
 outer.innerHTML='<section id="exercise"><h3 id="r195-prompt"></h3><div id="r195-visual"></div><div id="r195-options"></div><div id="r195-feedback"></div><button id="r195-next">Siguiente</button></section>';
 document.body.append(outer);
 const ui={prompt:outer.querySelector('#r195-prompt'),visual:outer.querySelector('#r195-visual'),
  area:outer.querySelector('#r195-options'),feedback:outer.querySelector('#r195-feedback'),
  next:outer.querySelector('#r195-next'),profile:{age_band:'junior'},retry:()=>{}};
 window.__r195QA.stop=GliaxR192Practice.mount(item,ui);
 window.__r195QA.item=item;
 return item.id;
};
// Return a non-callable value: Playwright automatically invokes a returned JS function
// if it is the final evaluated expression, which previously mounted a null item.
true;
"""
def intercept(route):
    req=route.request
    address=req.url
    if address==BASE+'/js/config.js':
        config=(ROOT/'js/config.js').read_text(encoding='utf-8')
        route.fulfill(content_type='application/javascript',body=config+
            "\nObject.assign(window.LH_CONFIG,{r192Practice:true,staging:true,r195AntiRepetition:true,supabaseUrl:'https://wejcfaralctolzxjbcil.supabase.co'});")
    elif address==BASE+'/js/gliax-r195-antirepetition.js':
        source=(ROOT/'js/gliax-r195-antirepetition.js').read_text(encoding='utf-8')
        assert "https://gliax-staging.pages.dev" in source
        source=source.replace("https://gliax-staging.pages.dev", BASE)
        route.fulfill(content_type='application/javascript',body=source)
    elif 'cdn.jsdelivr.net/npm/@supabase/supabase-js' in address:
        route.fulfill(content_type='application/javascript',body=SDK)
    elif 'jszip@3.10.1/dist/jszip.min.js' in address:
        route.fulfill(content_type='application/javascript',body=(ROOT/'node_modules/jszip/dist/jszip.min.js').read_bytes())
    elif address.startswith(BASE+'/__r195_history'):
        p=urlparse(address).query.replace('profile=','')
        with service.lock:
            rows=[{'item_signature':x['request'],'mechanic_signature':json.dumps(
                {'caseId':x['caseId'],'family':x['family'],'ageBand':x['ageBand'],'level':x['level']})}
                  for x in service.history if x['profile']==p]
        route.fulfill(json=rows)
    elif address==BASE+'/__r195_rpc':
        req_body=req.post_data_json
        route.fulfill(json=service.invoke(req_body['name'],req_body['args']))
    elif address.startswith(BASE+'/'):
        route.continue_()
    else:
        route.abort()
def load(context):
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.route('**/*',intercept)
    page.goto(BASE+'/',wait_until='networkidle')
    page.wait_for_selector('#profileSelect',state='attached')
    assert page.evaluate('Boolean(GliaxR192Practice&&GliaxR195Antirepetition)')
    page.evaluate(SETUP)
    assert page.evaluate('GliaxR195Antirepetition.enabled()')
    return page,errors
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
        context=browser.new_context(viewport={'width':1360,'height':930})
        p1,e1=load(context)
        p2,e2=load(context)
        p1.evaluate("([u,p])=>__r195QA.setup(u,p)",[USER,P1])
        p2.evaluate("([u,p])=>__r195QA.setup(u,p)",[USER,P1])
        r1=p1.evaluate("async()=>{const item=await __r195QA.select();return __r195QA.mount(item)}")
        p1.wait_for_function("document.querySelector('#r195-prompt').getClientRects().length>0")
        p1.wait_for_function("__r195QA.confirmed>=1 && !Object.keys(localStorage).some(k=>k.startsWith('lh:r195-exposure:v1:'))")
        assert any(x['profile']==P1 and x['caseId']==r1 for x in service.history)
        r2=p2.evaluate("async()=>{const item=await __r195QA.select();return __r195QA.mount(item)}")
        assert r1!=r2,(r1,r2)
        p2.wait_for_function("__r195QA.confirmed>=1 && !Object.keys(localStorage).some(k=>k.startsWith('lh:r195-exposure:v1:'))")
        assert len([x for x in service.history if x['profile']==P1])==2
        print('PASS: actual practice UI and independent tabs never duplicate reserved cases within profile')
        p2.evaluate("([u,p])=>__r195QA.setup(u,p)",[CHILD,P2])
        r3=p2.evaluate("async()=>{const item=await __r195QA.select();return __r195QA.mount(item)}")
        p2.wait_for_function("!Object.keys(localStorage).some(k=>k.startsWith('lh:r195-exposure:v1:'))")
        assert r3==r1,'separate professional profile should be allowed same case'
        print('PASS: different profile can use same case; age and level remain professional-selected')
        p1.evaluate("()=>__r195QA.stop()")
        p2.evaluate("()=>__r195QA.stop()")
        # A shown exercise remains in the durable outbox after a lost response.
        pending_id=p1.evaluate("async()=>{window.__r195QA.pendingItem=await __r195QA.select();return __r195QA.pendingItem.id}")
        assert pending_id not in (r1,r2),(pending_id,r1,r2)
        service.offline=True
        p1.evaluate("()=>__r195QA.mount(__r195QA.pendingItem)")
        p1.wait_for_function("Object.keys(localStorage).some(k=>k.startsWith('lh:r195-exposure:v1:'))")
        assert len([x for x in service.history if x['profile']==P1])==2
        service.offline=False
        # Simulate closing and reopening the browser page with same profile.
        p1.reload(wait_until='networkidle')
        p1.wait_for_selector('#profileSelect',state='attached')
        p1.evaluate(SETUP)
        p1.evaluate("([u,p])=>__r195QA.setup(u,p)",[USER,P1])
        p1.evaluate("async()=>{await GliaxR195Antirepetition.flushPending(__r195QA.api,__r195QA.profileId,__r195QA.userId)}")
        assert len([x for x in service.history if x['profile']==P1])==3
        assert not p1.evaluate("Object.keys(localStorage).some(k=>k.startsWith('lh:r195-exposure:v1:'))")
        print('PASS: offline shown case survives reload and is confirmed on reconnection with its original ID')
        assert not e1 and not e2,{'page1':e1,'page2':e2}
        browser.close()
    print('PASS: full frontend scripts + actual practice mount in Chromium, simulated Auth/RPC boundary')
finally:
    server.shutdown()
    server.server_close()
