
"use strict";
// ANUBIS V2 - intentionally offline and non-trading. Every displayed quote is fictional.
const DEMO_STOCKS=[
 {symbol:"RELIANCE",name:"Reliance Industries",sector:"Energy",price:1420,change:1.2},
 {symbol:"TCS",name:"Tata Consultancy Services",sector:"IT",price:3650,change:-.8},
 {symbol:"HDFCBANK",name:"HDFC Bank",sector:"Banking",price:910,change:.6},
 {symbol:"INFY",name:"Infosys",sector:"IT",price:1580,change:-1.5},
 {symbol:"ITC",name:"ITC",sector:"Consumer",price:420,change:.3},
 {symbol:"ICICIBANK",name:"ICICI Bank",sector:"Banking",price:1160,change:.9},
 {symbol:"BHARTIARTL",name:"Bharti Airtel",sector:"Telecom",price:1710,change:-.4},
 {symbol:"HINDUNILVR",name:"Hindustan Unilever",sector:"Consumer",price:2500,change:.2},
 {symbol:"LT",name:"Larsen & Toubro",sector:"Industrials",price:3420,change:1.1},
 {symbol:"SUNPHARMA",name:"Sun Pharma",sector:"Healthcare",price:1770,change:-.6}
];
const NAV=[
 ["Overview","◈"],["Market Radar","▦"],["Stock Intelligence","◎"],["Scenario Lab","◇"],
 ["Capital Guardian","♜"],["Paper Portfolio","▤"],["Income Planner","₹"],["Decision Journal","▧"],["Model Audit","✓"]
];
const STORE="anubis-v2-demo",INITIAL=100000,FEE_RATE=.001;
let page=0,selected="RELIANCE",notice="",search="",sector="All",onlyWatch=false,canStore=true;
function safeText(v){return String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
const money=n=>"₹"+Number(n).toLocaleString("en-IN",{maximumFractionDigits:2,minimumFractionDigits:0});
const pct=n=>(n>0?"+":"")+Number(n).toFixed(2)+"%";
const stock=id=>DEMO_STOCKS.find(x=>x.symbol===id)||DEMO_STOCKS[0];
function load(){
 try{
  const o=JSON.parse(localStorage.getItem(STORE)||"{}");
  return {watch:Array.isArray(o.watch)?o.watch.filter(x=>DEMO_STOCKS.some(s=>s.symbol===x)):["RELIANCE","TCS","HDFCBANK"],trades:Array.isArray(o.trades)?o.trades.filter(t=>DEMO_STOCKS.some(s=>s.symbol===t.symbol)&&["BUY","SELL"].includes(t.side)&&Number.isSafeInteger(t.qty)&&t.qty>0&&Number.isFinite(t.price)&&t.price>0&&Number.isFinite(t.fee)&&t.fee>=0):[],journal:Array.isArray(o.journal)?o.journal.filter(j=>j&&typeof j.thesis==="string"&&typeof j.counter==="string"):[]};
 }catch(e){canStore=false;return {watch:["RELIANCE","TCS","HDFCBANK"],trades:[],journal:[]};}
}
let state=load();
function persist(){
 try{localStorage.setItem(STORE,JSON.stringify(state));canStore=true}
 catch(e){canStore=false;notice="Browser storage unavailable. Export your demo records before closing this page."}
}
function getPortfolio(){
 const positions={},ledger=[],feeTotal={amount:0};let cash=INITIAL,realized=0;
 for(const t of state.trades){
  const p=positions[t.symbol]||(positions[t.symbol]={qty:0,cost:0}),gross=t.price*t.qty,fee=t.fee;
  feeTotal.amount+=fee;
  if(t.side==="BUY"){p.qty+=t.qty;p.cost+=gross+fee;cash-=gross+fee}
  else if(p.qty>=t.qty){
   const removed=p.qty?t.qty*p.cost/p.qty:0;p.qty-=t.qty;p.cost-=removed;
   cash+=gross-fee;realized+=gross-fee-removed;
  }
  ledger.push(t);
 }
 let holdings=0,unrealized=0;
 for(const [sym,p] of Object.entries(positions)){if(p.qty>0){const market=p.qty*stock(sym).price;holdings+=market;unrealized+=market-p.cost;}}
 return {cash,holdings,total:cash+holdings,pnl:cash+holdings-INITIAL,realized,unrealized,positions,feeTotal:feeTotal.amount,ledger};
}
function button(label,act,cls="",args=""){return '<button type="button" class="button '+cls+'" data-action="'+act+'" '+args+'>'+label+'</button>'}
function panel(title,inside){return '<section class="card"><h2>'+title+'</h2>'+inside+'</section>'}
function metric(label,value,detail="",cls=""){return '<section class="card"><div class="metric-label">'+label+'</div><div class="metric-value '+cls+'">'+value+'</div><div class="metric-detail">'+detail+'</div></section>'}
function row(label,value){return '<div class="datarow"><span class="small">'+label+'</span><strong>'+value+'</strong></div>'}
function field(id,label,value,type="number",extras=""){return '<div class="field"><label class="label" for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" value="'+safeText(value)+'" '+extras+'></div>'}
function navSelect(){return '<select id="stockSelect" aria-label="Choose fictional stock quote">'+DEMO_STOCKS.map(s=>'<option value="'+s.symbol+'" '+(s.symbol===selected?"selected":"")+'>'+s.symbol+' · '+s.name+'</option>').join("")+'</select>'}
function graph(sym){
 const seed=sym.split("").reduce((a,c)=>a+c.charCodeAt(0),0),pts=[];
 for(let i=0;i<27;i++){const y=112+25*Math.sin(i*.65+seed*.1)+18*Math.sin(i*.31+seed)+8*Math.cos(i*1.9+seed*.07)-1.1*i;pts.push((i*20)+","+(Math.max(22,Math.min(164,y))).toFixed(1));}
 return '<svg viewBox="0 0 520 180" class="chart" role="img" aria-label="Synthetic illustrative curve, not price history"><path d="M0 45H520 M0 90H520 M0 135H520" stroke="#345244" stroke-dasharray="4 5"/><polyline fill="none" stroke="#cbe3a5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+pts.join(" ")+'"/></svg><div class="mini">Synthetic illustration only · not historical price movement</div>';
}
function stockRows(list,controls=true){
 if(!list.length)return '<div class="empty">No matching sample stocks. Change the filters to see more.</div>';
 return '<div class="tablewrap"><table><thead><tr><th>Symbol</th><th>Sector</th><th class="right">Demo price</th><th class="right">Demo change</th><th>Research</th><th>Watch</th></tr></thead><tbody>'+
 list.map(s=>'<tr data-symbol="'+s.symbol+'" data-sector="'+s.sector+'"><td><button class="tdbutton" data-action="inspect" data-symbol="'+s.symbol+'">'+s.symbol+'</button><div class="mini">'+s.name+'</div></td><td>'+s.sector+'</td><td class="right">'+money(s.price)+'</td><td class="right '+(s.change>=0?"positive":"negative")+'">'+pct(s.change)+'</td><td><span class="stat warnstat">Unverified</span></td><td>'+button(state.watch.includes(s.symbol)?"★ Saved":"☆ Add","watch","ghost",'data-symbol="'+s.symbol+'" aria-label="Toggle watchlist for '+s.symbol+'"')+'</td></tr>').join("")+'</tbody></table></div>';
}
function noticeBar(){
 return '<div class="note">DEMO ONLY: Actual company names are shown with <strong>invented prices and movements</strong>. No NSE/BSE feed, investment recommendation, forecasts or live orders.</div>';
}
function overview(){
 const pf=getPortfolio();
 return '<p class="intro">Your research workspace, organised around evidence, risk and deliberate decisions—not speculative predictions.</p>'+noticeBar()+
 '<div class="grid">'+metric("Virtual portfolio",money(pf.total),"Starting demo cash: "+money(INITIAL),pf.pnl>=0?"positive":"negative")+
 metric("Demo P/L",money(pf.pnl),"Includes estimated paper fees",pf.pnl>=0?"positive":"negative")+
 metric("Saved stocks",String(state.watch.length),"Fictional quote watchlist")+
 metric("Prediction engine","OFFLINE","Signals withheld until validated","warn")+'</div>'+
 '<div class="split">'+panel("Illustrative market chart",graph(selected)+row("Selected sample",selected)+button("Inspect this stock","inspect","primary",'data-symbol="'+selected+'"'))+
 panel("Capital protection checks",row("Real-money trading",'<span class="positive">Disabled</span>')+row("Data connection",'<span class="warn">Not connected</span>')+row("Model validation",'<span class="warn">Not completed</span>')+row("Broker credentials","Not collected")+'<div class="note">A confident-looking chart is not an investment signal.</div>'+button("Open risk calculator","go","",'data-page="4"'))+'</div>'+
 panel("My saved stocks",stockRows(DEMO_STOCKS.filter(s=>state.watch.includes(s.symbol))))+
 '<div class="features">'+['Inspect the evidence before forming a thesis','Calculate worst-case exposure, not only upside','Keep a journal of why a decision might fail'].map((x,i)=>'<div class="feature"><strong>0'+(i+1)+' · '+["Research","Protect","Reflect"][i]+'</strong><p>'+x+'</p></div>').join("")+'</div>';
}
function radar(){
 return '<p class="intro">Explore Indian-listed company examples. Until a licensed data feed is integrated, the numbers below are entirely invented.</p>'+
 '<div class="card"><div class="filters"><input id="stockSearch" type="search" placeholder="Search symbol, company or sector" aria-label="Search sample stocks" value="'+safeText(search)+'">'+
 '<select id="sectorFilter" aria-label="Filter sector"><option value="All">All sectors</option>'+[...new Set(DEMO_STOCKS.map(s=>s.sector))].map(x=>'<option value="'+x+'" '+(sector===x?"selected":"")+'>'+x+'</option>').join("")+'</select>'+
 button(onlyWatch?"★ Watchlist only":"☆ All stocks","filterWatch",onlyWatch?"primary":"")+'</div><div id="radarRows">'+stockRows(filtered())+'</div></div>'+
 panel("Before taking action",'<div class="datarow">1. Confirm the current price and timestamp from a legitimate market source.</div><div class="datarow">2. Review financial statements, filings and material announcements.</div><div class="datarow">3. Check position sizing, liquidity and portfolio concentration.</div><div class="datarow">4. Record what would invalidate the investment thesis.</div>');
}
function filtered(){return DEMO_STOCKS.filter(s=>(sector==="All"||sector===s.sector)&&(!onlyWatch||state.watch.includes(s.symbol))&&[s.symbol,s.name,s.sector].join(" ").toLowerCase().includes(search.toLowerCase()))}
function analysis(){
 const s=stock(selected);
 return '<p class="intro">Company research should separate known facts from missing information. This demo deliberately refuses to invent fundamentals.</p>'+
 '<div class="selectorbar">'+navSelect()+button(state.watch.includes(selected)?"★ In watchlist":"☆ Save stock","watch","",'data-symbol="'+selected+'"')+'</div>'+
 '<div class="split">'+panel(s.name+' · '+s.symbol,metric("Fictional reference quote",money(s.price),"Artificial change: "+pct(s.change))+graph(s.symbol))+
 panel("Evidence status",row("Company fundamentals",'<span class="warn">Not loaded</span>')+row("Financial filing validation",'<span class="warn">Pending</span>')+row("Technical indicators",'<span class="warn">Not computed</span>')+row("News and announcements",'<span class="warn">Not connected</span>')+row("Investment signal",'<span class="stat off">WITHHELD</span>'))+'</div>'+
 panel("Counter-analysis · Devil's Advocate",'<p class="small">Before considering a position, investigate debt trends, earnings quality, valuation, governance issues, liquidity, corporate actions and broader sector weakness. This is a checklist, not a company-specific finding.</p><div class="actions">'+button("Compare scenarios","go","primary",'data-page="3"')+button("Record investment thesis","go","",'data-page="7"')+'</div>');
}
function scenario(){
 const s=stock(selected);
 return '<p class="intro">Calculate hypothetical outcomes without implying that either movement will occur.</p>'+
 panel("Scenario assumptions",'<div class="selectorbar">'+navSelect()+'</div><div class="formgrid three">'+field("scQty","Shares (hypothetical)",10,"number",'min="1" step="1"')+field("scUp","Upward scenario (%)",10,"number",'min="0" max="1000" step=".5"')+field("scDown","Downward scenario (%)",10,"number",'min="0" max="100" step=".5"')+'</div>'+
 button("Compare possible outcomes","scenario","primary")+'<div id="scResult"></div><div class="note">These percentages are your assumptions—not model forecasts or probabilities. Hypothetical prices use invented demo quotes.</div>')+
 panel("Forecast validation gate",row("Historical test","Not available")+row("Calibration / uncertainty","Not available")+row("Out-of-sample evaluation","Not available")+row("Prediction status",'<span class="warn">Disabled by design</span>'));
}
function guardian(){
 return '<p class="intro">A planned exit is a risk-management assumption, not a guaranteed selling price. Model transaction costs and a price gap below your exit.</p>'+
 panel("Position size and downside stress test",'<div class="formgrid three">'+field("rCapital","Capital for this trade (₹)",25000,"number",'min="0" step="100"')+
 field("rPct","Risk budget (% of capital)",1,"number",'min=".01" max="100" step=".1"')+
 field("rEntry","Entry price (₹)",100,"number",'min=".01" step=".01"')+
 field("rExit","Planned exit price (₹)",95,"number",'min="0" step=".01"')+
 field("rTarget","Illustrative target (₹)",112,"number",'min=".01" step=".01"')+
 field("rGap","Gap below planned exit (%)",5,"number",'min="0" max="100" step=".5"')+'</div>'+
 button("Calculate risk exposure","risk","primary")+'<div id="riskResult"></div><p class="mini">Fee assumption: 0.10% of traded value on each side, for illustration only. Real taxes, brokerage and slippage differ.</p>')+
 panel("Safety guardrails",row("Use borrowed money?","Not supported in this demo")+row("Risk of price gaps","Included in stress scenario")+row("Guaranteed stop-loss execution","No")+row("Order placement","Never automatic"));
}
function paper(){
 const p=getPortfolio(),active=Object.entries(p.positions).filter(([,h])=>h.qty>0);
 return '<p class="intro">Practise trades using fixed invented prices. Paper transactions remain on this device unless you clear browser storage.</p>'+
 '<div class="grid">'+metric("Total paper equity",money(p.total),"Unrealised + cash",p.pnl>=0?"positive":"negative")+
 metric("Virtual cash",money(p.cash),"After paper trades and fees")+
 metric("Unrealised P/L",money(p.unrealized),"Using fictional reference prices",p.unrealized>=0?"positive":"negative")+
 metric("Realised P/L",money(p.realized),"Paper sales after assumed fees",p.realized>=0?"positive":"negative")+'</div>'+
 '<div class="split equal">'+panel("Simulate transaction",'<div class="field"><label class="label" for="stockSelect">Sample stock</label>'+navSelect()+'</div>'+
 '<div class="small">Reference quote: <strong>'+money(stock(selected).price)+'</strong> · Estimated fee: 0.10% each transaction</div>'+
 '<div style="margin-top:12px">'+field("paperQty","Quantity (whole shares)",1,"number",'min="1" step="1"')+'</div>'+
 '<div class="actions">'+button("Paper buy","buy","primary")+button("Paper sell","sell")+'</div><div id="tradeMsg" role="status" class="small"></div>')+
 panel("Holdings and cost basis",active.length?'<div class="tablewrap"><table><thead><tr><th>Stock</th><th>Qty</th><th class="right">Avg cost</th><th class="right">Value</th><th class="right">Unrealised</th></tr></thead><tbody>'+
 active.map(([sym,h])=>{const v=h.qty*stock(sym).price,g=v-h.cost;return '<tr><td>'+sym+'</td><td>'+h.qty+'</td><td class="right">'+money(h.cost/h.qty)+'</td><td class="right">'+money(v)+'</td><td class="right '+(g>=0?"positive":"negative")+'">'+money(g)+'</td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No paper holdings. Try a virtual trade to see how the portfolio behaves.</div>')+'</div>'+
 panel("Paper transaction ledger",p.ledger.length?'<div class="tablewrap"><table><thead><tr><th>Time</th><th>Action</th><th>Symbol</th><th class="right">Qty</th><th class="right">Price</th><th class="right">Fee</th></tr></thead><tbody>'+p.ledger.slice().reverse().map(t=>'<tr><td>'+safeText(new Date(t.at).toLocaleString("en-IN"))+'</td><td class="'+(t.side==="BUY"?"positive":"warn")+'">'+t.side+'</td><td>'+t.symbol+'</td><td class="right">'+t.qty+'</td><td class="right">'+money(t.price)+'</td><td class="right">'+money(t.fee)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">No transactions yet.</div>')+
 '<div class="actions">'+button("Export demo data","export")+button("Reset demo portfolio and journal","reset","danger")+'</div><p class="mini">Your local browser holds these demo records. They are not encrypted or suitable for confidential financial information. Exporting and clearing data is your responsibility.</p>';
}
function income(){
 return '<p class="intro">Translate income goals into capital requirements. Illustrative annual returns do not imply monthly payouts or guaranteed earnings.</p>'+
 panel("Second-income feasibility calculator",'<div class="formgrid three">'+field("iCapital","Investable capital (₹)",100000,"number",'min="0"')+
 field("iReturn","Assumed annual return (%)",8,"number",'min="-100" max="100" step=".5"')+
 field("iGoal","Desired monthly equivalent (₹)",5000,"number",'min="0"')+'</div>'+
 button("Estimate scenarios","income","primary")+'<div id="incomeResult"></div><div class="note">Volatility, taxes, inflation, fees and losses can materially change outcomes. An annual gain divided by 12 is not actual monthly cash flow.</div>')+
 panel("Income vs wealth creation",'<p class="small">Capital growth, dividends, interest, and withdrawing investment principal are different. A stable monthly second income cannot be assumed from equity returns; assess essential expenses and emergency savings separately.</p>');
}
function journal(){
 return '<p class="intro">Write down reasons for and against an investment before acting. This feature helps expose confirmation bias.</p>'+
 panel("New research note",'<div class="formgrid"><div class="field"><label class="label" for="jStock">Company example</label><select id="jStock">'+DEMO_STOCKS.map(s=>'<option value="'+s.symbol+'" '+(s.symbol===selected?"selected":"")+'>'+s.symbol+'</option>').join("")+'</select></div><div class="field"><label class="label" for="jStatus">Research status</label><select id="jStatus"><option>Investigating</option><option>Watch</option><option>Avoid for now</option></select></div></div>'+
 '<div class="field"><label class="label" for="jThesis">My reasoning</label><textarea id="jThesis" maxlength="1500" placeholder="What facts would support the idea?"></textarea></div>'+
 '<div class="field"><label class="label" for="jCounter">What could prove me wrong?</label><textarea id="jCounter" maxlength="1500" placeholder="List contrary evidence, not just your preferred conclusion."></textarea></div>'+
 button("Save research note","saveJournal","primary")+
 '<div class="note">Notes are saved only in your browser storage, which is not encrypted. Do not enter passwords, account details, or sensitive financial information.</div>')+
 panel("Past research notes",state.journal.length?state.journal.slice().reverse().map(j=>'<article class="journal-card"><div class="mini">'+safeText(new Date(j.at).toLocaleString("en-IN"))+' · '+safeText(j.symbol)+' · '+safeText(j.status)+'</div><strong>Investment reasoning</strong><p>'+safeText(j.thesis)+'</p><strong>Contradictory evidence</strong><p>'+safeText(j.counter)+'</p>'+button("Delete note","deleteJournal","ghost",'data-id="'+safeText(j.id)+'"')+'</article>').join(""):'<div class="empty">No research notes yet. Write one to begin building a decision history.</div>')+
 '<div class="actions">'+button("Export notes and demo portfolio","export")+'</div>';
}
function audit(){
 return '<p class="intro">ANUBIS must earn the right to present investment predictions. V2 does not contain a predictive model or live data.</p>'+
 '<div class="grid">'+metric("Verified predictions","0","No production forecast model")+
 metric("Directional accuracy","—","Cannot be calculated yet")+
 metric("Profit factor","—","Requires reliable test trades")+
 metric("Maximum drawdown","—","Requires return series")+'</div>'+
 panel("Required validation before signals",[
  ["Licensed/authorised NSE or BSE market data","Not connected"],
  ["Historical point-in-time records and delistings","Not implemented"],
  ["Corporate-action adjustments and filing validation","Not implemented"],
  ["Walk-forward and out-of-sample backtesting","Not implemented"],
  ["Transaction-cost and slippage evaluation","Not implemented"],
  ["Prospective paper-trading track record","Not implemented"],
  ["Probability calibration and abstention logic","Not implemented"],
 ].map(x=>row(x[0],'<span class="stat off">'+x[1]+'</span>')).join("")+
 '<div class="note">A trading strategy can show high directional accuracy and still lose money. No untested percentage or AI-generated buy/sell signal is shown here.</div>')+
 panel("Later technical upgrades",'<div class="features"><div class="feature"><strong>Data adapter</strong><p>Reliable provider, exchange licence, timestamps and stale-data guards.</p></div><div class="feature"><strong>Strategy engine</strong><p>Documented hypothesis, execution costs, strict backtest separation.</p></div><div class="feature"><strong>Audit trail</strong><p>Immutable prediction records, calibrated probabilities and benchmark comparison.</p></div></div>');
}
const VIEWS=[overview,radar,analysis,scenario,guardian,paper,income,journal,audit];
function render(){
 document.getElementById("nav").innerHTML=NAV.map((n,i)=>'<button class="nav-btn '+(page===i?"active":"")+'" type="button" data-action="go" data-page="'+i+'" '+(page===i?'aria-current="page"':'')+'><span>'+n[1]+'</span><b>'+n[0]+'</b></button>').join("");
 document.getElementById("pageTitle").textContent=NAV[page][0];
 document.getElementById("view").innerHTML=(notice?'<div class="note" role="status">'+safeText(notice)+'</div>':"")+VIEWS[page]();
 document.getElementById("storageStatus").textContent=canStore?"DEMO RECORDS · THIS BROWSER":"STORAGE NOT AVAILABLE";
}
function setPage(i){page=Number(i);notice="";render();window.scrollTo({top:0,behavior:"instant"});}
function val(id){const el=document.getElementById(id);return el?Number(el.value):NaN;}
function report(id,html){const el=document.getElementById(id);if(el)el.innerHTML=html}
function riskCalc(){
 const c=val("rCapital"),r=val("rPct"),e=val("rEntry"),x=val("rExit"),t=val("rTarget"),gap=val("rGap");
 if(![c,r,e,x,t,gap].every(Number.isFinite)||!(c>0&&r>0&&r<=100&&e>x&&x>=0&&t>e&&gap>=0&&gap<=100)){
  report("riskResult",'<div class="note">Enter positive capital, 0–100% risk budget, an exit below entry, a target above entry, and a valid gap percentage.</div>');return;
 }
 const riskPer=e-x+FEE_RATE*(e+x),q=Math.floor(Math.min(c/(e*(1+FEE_RATE)),c*r/100/riskPer));
 const expected=q*riskPer,stressExit=x*(1-gap/100);
 const stressLoss=q*(e-stressExit+FEE_RATE*(e+stressExit));
 const reward=q*(t-e-FEE_RATE*(e+t)),rr=expected>0?reward/expected:0;
 report("riskResult",'<div class="divider"></div><div class="grid">'+metric("Max planned shares",String(q),"Whole shares under both limits")+
 metric("Estimated deployed",money(q*e*(1+FEE_RATE)),"Includes illustrative buy fee")+
 metric("Planned loss",money(expected),"Assumes exit at chosen price","warn")+
 metric("Gap stress loss",money(stressLoss),"Exit "+money(stressExit)+" rather than "+money(x),"negative")+'</div>'+
 row("Risk budget",money(c*r/100))+row("Estimated reward at target",money(reward))+row("Reward : planned risk",rr.toFixed(2)+" : 1")+
 '<div class="note">A sudden move may produce worse losses than this chosen stress scenario. Fees here are illustrative and omit real taxes and slippage.</div>');
}
function scenarioCalc(){
 const qty=val("scQty"),up=val("scUp"),down=val("scDown"),p=stock(selected).price;
 if(!Number.isInteger(qty)||qty<1||qty>1e7||![up,down].every(Number.isFinite)||up<0||up>1000||down<0||down>100){report("scResult",'<div class="note">Enter a whole share quantity and valid positive scenario percentages.</div>');return}
 const base=qty*p;report("scResult",'<div class="divider"></div><div class="grid three">'+metric("Hypothetical purchase",money(base),"Before costs")+
 metric("If price rises "+up+"%",money(base*up/100),"Gain before costs","positive")+
 metric("If price falls "+down+"%",money(-base*down/100),"Loss before costs","negative")+'</div>'+
 row("Illustrative higher quote",money(p*(1+up/100)))+row("Illustrative lower quote",money(p*(1-down/100))));
}
function incomeCalc(){
 const c=val("iCapital"),r=val("iReturn"),g=val("iGoal");
 if(![c,r,g].every(Number.isFinite)||c<0||r< -100||r>100||g<0){report("incomeResult",'<div class="note">Enter capital, return between -100% and +100%, and a non-negative monthly goal.</div>');return}
 const annual=c*r/100,month=annual/12,need=r>0?g*12/(r/100):NaN;
 report("incomeResult",'<div class="divider"></div><div class="grid three">'+metric("Illustrative annual result",money(annual),"Before tax and expenses",annual>=0?"positive":"negative")+
 metric("Monthly arithmetic equivalent",money(month),"Not actual monthly income",month>=0?"positive":"negative")+
 metric("Capital at chosen rate",r>0?money(need):"Not calculable",r>0?"To mathematically equal goal":"Positive return assumption required")+'</div>'+
 '<div class="note">The capital figure is only a mathematical illustration. A steady rate cannot be assumed and withdrawals may reduce principal.</div>');
}
function trade(side){
 const q=val("paperQty"),p=stock(selected).price,pf=getPortfolio(),cost=q*p,fee=cost*FEE_RATE,holding=pf.positions[selected]?.qty||0;
 if(!Number.isSafeInteger(q)||q<1||q>100000){report("tradeMsg",'<span class="warn">Enter a valid whole share quantity.</span>');return}
 if(side==="BUY"&&cost+fee>pf.cash+1e-8){report("tradeMsg",'<span class="warn">Not enough virtual cash including assumed fees.</span>');return}
 if(side==="SELL"&&q>holding){report("tradeMsg",'<span class="warn">Cannot sell more shares than your paper holdings.</span>');return}
 state.trades.push({symbol:selected,side,qty:q,price:p,fee,at:new Date().toISOString()});persist();notice=side+" simulated: "+q+" × "+selected+" at fictional quote "+money(p)+" (fee "+money(fee)+").";render();
}
function addJournal(){
 const sym=document.getElementById("jStock").value,status=document.getElementById("jStatus").value;
 const thesis=document.getElementById("jThesis").value.trim(),counter=document.getElementById("jCounter").value.trim();
 if(!thesis||!counter){notice="Write both your reasoning and contradictory evidence.";render();return}
 state.journal.push({id:String(Date.now())+"-"+Math.random().toString(36).slice(2,7),at:new Date().toISOString(),symbol:sym,status,thesis:thesis.slice(0,1500),counter:counter.slice(0,1500)});
 persist();notice="Research note saved locally.";render();
}
function download(){
 const content=JSON.stringify({app:"ANUBIS",version:2,disclaimer:"Offline fictional demo data only",exportedAt:new Date().toISOString(),...state},null,2);
 const blob=new Blob([content],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="anubis-demo-backup.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b)return;
 const action=b.dataset.action;
 if(action==="go")return setPage(b.dataset.page);
 if(action==="inspect"){selected=b.dataset.symbol;return setPage(2);}
 if(action==="watch"){const sym=b.dataset.symbol;if(state.watch.includes(sym))state.watch=state.watch.filter(x=>x!==sym);else state.watch.push(sym);persist();return render();}
 if(action==="filterWatch"){onlyWatch=!onlyWatch;return render();}
 if(action==="risk")return riskCalc();
 if(action==="scenario")return scenarioCalc();
 if(action==="income")return incomeCalc();
 if(action==="buy"||action==="sell")return trade(action.toUpperCase());
 if(action==="saveJournal")return addJournal();
 if(action==="deleteJournal"){state.journal=state.journal.filter(j=>j.id!==b.dataset.id);persist();notice="Research note deleted.";return render();}
 if(action==="export")return download();
 if(action==="reset"){
  if(!confirm("Clear ANUBIS demo portfolio, watchlist and notes saved in this browser? This cannot be undone unless you exported a backup."))return;
  state={watch:["RELIANCE","TCS","HDFCBANK"],trades:[],journal:[]};persist();notice="Demo records cleared.";return render();
 }
});
document.addEventListener("change",e=>{
 if(e.target.id==="stockSelect"){selected=e.target.value;render()}
 if(e.target.id==="sectorFilter"){sector=e.target.value;report("radarRows",stockRows(filtered()))}
});
document.addEventListener("input",e=>{
 if(e.target.id==="stockSearch"){search=e.target.value;report("radarRows",stockRows(filtered()))}
});
render();
