(function(){
  var c=document.getElementById("field"),x=c.getContext("2d"),dpr=Math.min(window.devicePixelRatio||1,2),W,H;
  var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,N=240,t0=performance.now();
  function size(){W=c.width=Math.floor(innerWidth*dpr);H=c.height=Math.floor(innerHeight*dpr);if(still)frame(t0)}
  function frame(now){
    var t=(now-t0)/1000,k=2+0.045*(t+40);
    x.fillStyle="#050b14";x.fillRect(0,0,W,H);
    var R=Math.min(W,H)*0.46,cx=W*0.5,cy=H*0.52,rot=0.02*t;
    x.lineWidth=1*dpr;
    for(var n=0;n<N;n++){
      var a=2*Math.PI*n/N-Math.PI/2+rot,m=(k*n)%N,b=2*Math.PI*m/N-Math.PI/2+rot,v=0.5+0.5*Math.sin(n*0.05+0.4*t);
      x.strokeStyle="rgba("+Math.round(20+43*v)+","+Math.round(90+118*v)+","+Math.round(110+102*v)+","+(0.08+0.16*v)+")";
      x.beginPath();x.moveTo(cx+R*Math.cos(a),cy+R*Math.sin(a));x.lineTo(cx+R*Math.cos(b),cy+R*Math.sin(b));x.stroke();
    }
    if(!still)requestAnimationFrame(frame);
  }
  size();addEventListener("resize",size);if(!still)requestAnimationFrame(frame);
})();
(function(){
  var form=document.getElementById("find");if(!form)return;
  var list=document.getElementById("list"),cards=[].slice.call(list.children),out=document.getElementById("found"),none=document.getElementById("none");
  var F=["episode","publisher","subject","type","from","to"],q=form.elements.q,sort=form.elements.sort,extra=null,loading=null;
  function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"')}
  cards.forEach(function(el,i){el._i=i;el._t=norm(el.textContent)});
  function full(){
    if(!loading)loading=fetch("/sources/data/search.json").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){extra=d;cards.forEach(function(el){if(d[el.id])el._t+=" "+norm(d[el.id])})}).catch(function(){});
    return loading;
  }
  function terms(){var s=norm(q.value),r=[],m,re=/"([^"]+)"|(\S+)/g;while((m=re.exec(s)))r.push(m[1]||m[2]);return r}
  function run(push){
    var v={},T=terms(),n=0;F.forEach(function(f){v[f]=form.elements[f].value});
    cards.forEach(function(el){
      var d=el.dataset,p=d.date||"";
      var ok=(!v.episode||(" "+d.episodes+" ").indexOf(" "+v.episode+" ")>-1)&&(!v.publisher||d.publisher===v.publisher)&&(!v.subject||(" "+d.subjects+" ").indexOf(" "+v.subject+" ")>-1)&&(!v.type||d.type===v.type)&&(!v.from||(p&&(p+"-12-31").slice(0,7)>=v.from))&&(!v.to||(p&&p.slice(0,7)<=v.to))&&T.every(function(t){return el._t.indexOf(t)>-1});
      el.hidden=!ok;if(ok)n++;
    });
    out.textContent=n+(n===1?" source":" sources")+(n<cards.length?" of "+cards.length:"");
    none.hidden=n>0;
    if(push!==false){var u=new URLSearchParams();if(q.value.trim())u.set("q",q.value.trim());F.forEach(function(f){if(v[f])u.set(f,v[f])});if(sort.value!=="newest")u.set("sort",sort.value);var s=u.toString();history.replaceState(null,"",location.pathname+(s?"?"+s:"")+(push===true?"":location.hash))}
  }
  function order(){
    var s=sort.value,by={newest:function(a,b){return (b.dataset.date||"").localeCompare(a.dataset.date||"")||a._i-b._i},oldest:function(a,b){return (a.dataset.date||"9").localeCompare(b.dataset.date||"9")||a._i-b._i},publisher:function(a,b){return a.dataset.publisher.localeCompare(b.dataset.publisher)||a._i-b._i},used:function(a,b){return b.dataset.episodes.split(" ").length-a.dataset.episodes.split(" ").length||a._i-b._i}}[s];
    cards.slice().sort(by).forEach(function(el){list.appendChild(el)});
  }
  var P=new URLSearchParams(location.search);
  ["q","sort"].concat(F).forEach(function(f){var e=form.elements[f];if(P.get(f)){e.value=P.get(f);if(e.value!==P.get(f))e.value=e.options?e.options[0].value:""}});
  var wait;
  q.addEventListener("focus",full);
  q.addEventListener("input",function(){clearTimeout(wait);wait=setTimeout(function(){(extra?Promise.resolve():full()).then(function(){run(true)})},120)});
  form.addEventListener("change",function(e){if(e.target===sort)order();if(e.target!==q)run(true)});
  form.addEventListener("submit",function(e){e.preventDefault();full().then(function(){run(true)})});
  form.addEventListener("reset",function(){setTimeout(function(){order();run(true)},0)});
  order();if(q.value)full().then(function(){run(false)});run(false);
  if(location.hash){var t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView()}
})();
