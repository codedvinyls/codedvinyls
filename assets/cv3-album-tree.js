/* CODEDVINYLS 앨범 목록 v3 + 분류 나무 · 필터 다섯 칸 (2026-12-10 · 스위치 CV_SITE_ALBUM_TREE · 꺼짐 기본).
   이 파일 = cv3-album.js 를 그대로 바탕으로 한 판(켜짐일 때만 쪽이 이 파일을 건다 · 꺼짐 = cv3-album.js 바이트 그대로).
   더한 것: 장르 나무(1단 › 2단 › 3단 · 합집합 기본 · 같은 1단 안 둘 이상 = 「하나라도 해당 · 모두 해당」) · 발매 연도(10년 칩 · 합집합) ·
   발매 국가(하나) · 고른 조건 줄 · 0장 칸(같은 칸 안 선택은 빼고 센다) = 고를 수 없음 · 휴대폰 시트.
   글자 = 쪽(<main data-tree> · 명세 json 에서 지은 것)이 준 것만. 상태 = 주소 질의(g · md · yr · cty 가 늘었다 · 옛 genre= 는 1단으로 읽는다).
   
   CODEDVINYLS 앨범 목록 v3 (2026-11-22 · 구현 ②) — 거르기 · 정렬 · 더 보기.
   마크업 = _tools/site_album_v3.py(main.cv3-list) · 카드 = _tools/site_card.py · 모양 = assets/cv3-album.css.
   동작 = assets/cv-album.js ③(앨범 목록)을 v3 칸 꼴로 옮긴 것 — 규칙은 그대로다:
     보기 탭 「판매 중」(기본) · 「다룬 판 전체」 · 장르 · 레이블 · 추천 · 찾기(낱말마다 AND · 대소문자 · 악센트 무시) · 조건끼리 AND ·
     정렬(new · price-asc · price-desc · year-asc · year-desc · 값 없는 칸 = 끝 · 같으면 들어온 순) · 「더 보기」 30칸씩 ·
     상태 = 주소 질의(?q=…&view=all&genre=…&label=…&pick=1&sort=…) · 옛 #all · 뒤로 가기 = popstate ·
     나눈 쪽(main data-list · data-catalog · data-total · data-all) = HTML 칸 + 목록 JSON 두 벌(같은 출처 · 번호 n 으로 잇기 · 꼴 그대로) ·
     이어 붙이기 = 「더 보기」가 화면 아래 800px 안에 들면 · 목록 실패 = 「더 보기」가 전체 목록 쪽(data-all)으로 간다 ·
     다른 조건을 둘 때 0장이 되는 장르 · 레이블 = 고를 수 없음(목록이 다 왔을 때만).
   ★261226(대표 챗 · 편집장 dg-1467) 왼쪽 거르기 칸 · 날짜 묶음 머리 = 없앰 → 쪽 이름 줄(.cv3-lh) 하나에 이름 · 보기 · 조건 · 정렬 ·
     판은 새로 들어온 순으로 한 장씩 이어진다 · 가격 뒤 = 지금 위치(목록 JSON 줄 pl = "s" 매장 | "o" 온라인 창고 · 글자 = main data-place-s · -o).
     · 장수 표시 0(대표 챗 「앨범 숫자 표시 하지마」) — 쪽 이름 옆 · 칸 옆 · 시트 단추 어디에도 수가 없다. 세는 것은 0장이 되는 칸을 잠그는 데만 쓴다.
     · 찾기 칸 = 머리의 찾기 칸(틀 v3 · form.cv3-q)과 이 쪽 찾기 칸(899 이하) 둘 다 같은 조건에 묶는다.
   JS 없으면 = HTML 칸 전부 보임 · 거르기(레이블 · 정렬 · 찾기)는 숨은 채 · 장르 낱말 = 그 장르 쪽 링크. */
(function(){
  var L=document.querySelector('.cv3-list');if(!L)return;
  var grid=L.querySelector('.cv3-cards');if(!grid)return;
  var chips=[].slice.call(L.querySelectorAll('.cv3-tabs a')),STEP=30,shown=STEP;
  var first=L.getAttribute('data-first')||'all',F=L.querySelector('.cv3-ls')?L.querySelector('.cv3-lh'):null;
  var LU=L.getAttribute('data-list'),CU=L.getAttribute('data-catalog'),ALL=L.getAttribute('data-all')||'',TOTAL=+(L.getAttribute('data-total')||0);
  var PLC={s:L.getAttribute('data-place-s')||'',o:L.getAttribute('data-place-o')||''};
  var TC=null;try{TC=JSON.parse(L.getAttribute('data-tree')||'null');}catch(e){TC=null;}
  var ND=(TC&&Array.isArray(TC.nodes))?TC.nodes:[],DEC=(TC&&TC.decades)||[],CTN=(TC&&TC.countries)||[],NIDX={},NSLUG={};
  ND.forEach(function(n,i){NIDX[n[3]+'@'+n[2]]=i;if(n[1]===1&&n[4])NSLUG[n[4]]=i;});
  function nbyid(id){for(var i=0;i<ND.length;i++)if(ND[i][3]===id)return i;return -1;}
  function own(u){return /^\/album\/[a-z]+\.json(\?v=[0-9a-f]+)?$/.test(u||'');}   /* 같은 출처 · 앨범 목록 두 파일만 */
  var ready=!LU,failed=false,pend=false,TPL='',SOLD='',CUR='',TH=null,n0=0;
  function nz(t){t=String(t||'');try{t=t.normalize('NFKD').replace(/[̀-ͯ]/g,'');}catch(e){}return t.toLowerCase();}
  function txt(c,sel){var e=c.querySelector(sel);return e?e.textContent:'';}
  function ints(v){return v?v.split(',').map(function(x){return parseInt(x,10);}).filter(function(x){return x>=0;}):[];}
  function onum(v){v=parseInt(v,10);return v>=0?v:-1;}
  function fromEl(c,i){var a=c.querySelector('a');
    return {el:c,i:i,h:a?a.getAttribute('href'):'',n:+(c.getAttribute('data-n')||0),on:c.getAttribute('data-on')==='1',g:c.getAttribute('data-genre')||'',
      b:ints(c.getAttribute('data-b')),co:onum(c.getAttribute('data-c')),
      l:c.getAttribute('data-label')||'',p:c.getAttribute('data-pick')==='1',
      hay:nz(txt(c,'.cv3-ar')+' '+txt(c,'.cv3-al')+' '+(c.getAttribute('data-lc')||'')),y:+(c.getAttribute('data-y')||0),pr:0};}
  var items=[].slice.call(grid.querySelectorAll('.cv3-cell')).map(fromEl);
  L.classList.add('cv3-js');
  var btn=document.createElement('button');btn.type='button';btn.className='cv3-more';btn.textContent=L.getAttribute('data-more')||'';
  var more=btn;grid.parentNode.insertBefore(more,grid.nextSibling);
  var Q=F?{gb:[].slice.call(F.querySelectorAll('.cv3-chips [data-genre]')),sel:F.querySelector('.cv3-ls'),pk:F.querySelector('.cv3-fp'),
    qi:[].slice.call(document.querySelectorAll('form.cv3-q input[name="q"],.cv3-fq input')),so:F.querySelector('.cv3-ss'),
    fn:L.querySelector('.cv3-chs'),clr:L.querySelector('.cv3-clear'),empty:L.querySelector('.cv3-empty'),
    tr:F.querySelector('.cv3-tree'),yb:[].slice.call(F.querySelectorAll('.cv3-ax-year [data-y]')),cs:F.querySelector('.cv3-cs'),sh:F.querySelector('.cv3-sheet'),
    xs:L.querySelector('.cv3-xs'),sht:F.querySelector('.cv3-sht'),
    shx:F.querySelector('.cv3-shx')}:null;
  var SORTS=Q&&Q.so?[].map.call(Q.so.options,function(o){return o.value;}):['new'];
  function dec(s){try{return decodeURIComponent(s.replace(/\+/g,' '));}catch(e){return '';}}
  function qs(){var o={};(location.search||'').replace(/^\?/,'').split('&').forEach(function(p){if(!p)return;
    var i=p.indexOf('='),k=dec(i<0?p:p.slice(0,i));if(!(k in o))o[k]=dec(i<0?'':p.slice(i+1));});return o;}
  function read(){var s={view:first,genre:'',label:'',pick:false,q:'',sort:'new',bs:[],md:'any',yr:[],ct:''};
    if(F){var q=qs();
      if(chips.length&&(q.view==='all'||q.view==='now'))s.view=q.view;
      if(q.g){q.g.split(',').forEach(function(id){var i=nbyid(id);if(i>=0&&s.bs.indexOf(i)<0)s.bs.push(i);});}
      else if(q.genre&&NSLUG[q.genre]!==undefined)s.bs=[NSLUG[q.genre]];   /* 옛 주소 ?genre=<1단> */
      s.bs=norm(s.bs);
      if(q.md==='all')s.md='all';
      if(q.yr){q.yr.split(',').forEach(function(d){d=parseInt(d,10);if(DEC.some(function(x){return x[1]===d;})&&s.yr.indexOf(d)<0)s.yr.push(d);});s.yr.sort();}
      if(q.cty){var ci=CTN.indexOf(q.cty);if(ci>=0)s.ct=String(ci);}
      if(q.label&&Q.sel&&[].some.call(Q.sel.options,function(o){return o.value===q.label;}))s.label=q.label;
      s.pick=!!Q.pk&&q.pick==='1';
      if(Q.qi.length&&q.q)s.q=q.q.slice(0,80);
      if(q.sort&&SORTS.indexOf(q.sort)>0)s.sort=q.sort;}
    if((location.hash||'').slice(1)==='all')s.view='all';
    return s;}
  var S=read();
  function cp(s){return {view:s.view,genre:s.genre,label:s.label,pick:s.pick,q:s.q,sort:s.sort,bs:s.bs.slice(),md:s.md,yr:s.yr.slice(),ct:s.ct};}
  function norm(bs){var o=[];bs.forEach(function(i){if(o.indexOf(i)<0)o.push(i);});return o.sort(function(a,b){return a-b;});}
  function allowAll(s){return s.bs.length>1&&s.bs.every(function(i){return ND[i][2]===ND[s.bs[0]][2];});}   /* 같은 1단 안 가지 둘 이상일 때만 스위치 */
  function mode(s){return s.md==='all'&&allowAll(s)?'all':'any';}
  function href(s){if(!F)return s.view==='all'?'#all':location.pathname;
    var p=[];if(s.q)p.push('q='+encodeURIComponent(s.q));if(s.view!==first)p.push('view='+s.view);if(s.bs.length)p.push('g='+s.bs.map(function(i){return encodeURIComponent(ND[i][3]);}).join(','));
    if(s.bs.length&&mode(s)==='all')p.push('md=all');
    if(s.yr.length)p.push('yr='+s.yr.join(','));if(s.ct!=='')p.push('cty='+encodeURIComponent(CTN[+s.ct]));
    if(s.label)p.push('label='+encodeURIComponent(s.label));if(s.pick)p.push('pick=1');if(s.sort!=='new')p.push('sort='+s.sort);
    return location.pathname+(p.length?'?'+p.join('&'):'');}
  function terms(s){return nz(s.q).split(/\s+/).filter(Boolean);}
  function okT(c,s){if(!s.bs.length)return true;var m=mode(s)==='all';
    return m?s.bs.every(function(i){return c.b.indexOf(i)>=0;}):s.bs.some(function(i){return c.b.indexOf(i)>=0;});}
  function bucket(y){if(!(y>0))return 0;for(var i=DEC.length-1;i>=0;i--){if(y>=DEC[i][1])return DEC[i][1];}return 0;}
  function okY(c,s){return !s.yr.length||(c.y>0&&s.yr.indexOf(bucket(c.y))>=0);}
  function okC(c,s){return s.ct===''||c.co===+s.ct;}
  function match(c,s,skip,tw){return (s.view==='all'||c.on)
    &&(skip==='tree'||okT(c,s))&&(skip==='year'||okY(c,s))&&(skip==='ctry'||okC(c,s))
    &&(skip==='label'||!s.label||c.l===s.label)
    &&(!s.pick||c.p)
    &&(!tw||tw.every(function(t){return c.hay.indexOf(t)>=0;}));}
  function order(s){if(s.sort==='new')return items;
    var k=s.sort.slice(0,s.sort.indexOf('-'))==='price'?'pr':'y',d=/-desc$/.test(s.sort)?-1:1;
    return items.slice().sort(function(a,b){var x=a[k]||0,y=b[k]||0;if(!x!==!y)return x?-1:1;return x!==y?(x-y)*d:a.i-b.i;});}
  function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
  function free(s){return !s.bs.length&&!s.yr.length&&s.ct===''&&!s.label&&!s.pick&&!s.q;}
  function on(e,v){if(e)e.classList.toggle('is-on',!!v);}   /* 고른 것이 있는 낱말 = 밑줄 */
  function off(b,v){if(b.tagName==='BUTTON')b.disabled=v;if(v)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled');}
  function face(e){var v=e.parentNode.querySelector('.cv3-sel-v'),o=e.options[e.selectedIndex];if(v&&o)v.textContent=o.textContent;}   /* 고르는 칸의 보이는 글자 = 고른 값 */
  function lock(b,v,keep){var d=ready&&v===0&&!keep;if(b.tagName==='BUTTON')b.disabled=d;if(d)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled');}
  function nname(i){var o=[];while(i>=0){o.unshift(ND[i][0]);i=ND[i][5];}return o.join(' › ');}   /* 고른 길 = 대분류 › 중분류 › 소분류 */
  function walk(bs,i){return bs.length===1&&bs[0]===i?(ND[i][5]>=0?[ND[i][5]]:[]):[i];}   /* ★261226 한 번에 한 길 — 누르면 그 자리로 옮겨 간다 · 지금 자리를 다시 누르면 한 단계 위로(대분류 = 전체로). 옛 주소(?g=여러 개)는 그대로 읽는다 */
  function chip(k,v,t){var b=document.createElement('button');b.type='button';b.className='cv3-xc';b.setAttribute('data-k',k);b.setAttribute('data-v',String(v));
    b.setAttribute('aria-label',t+' '+TC.unx);span(b,'cv3-xn',t);var x=span(b,'cv3-xx','×');x.setAttribute('aria-hidden','true');return b;}
  function sel(s,n,ac){var o=Q.xs;if(!o)return;o.textContent='';
    s.bs.forEach(function(i){o.appendChild(chip('b',i,nname(i)));});
    if(allowAll(s)){var w=document.createElement('span');w.className='cv3-sw';w.setAttribute('role','group');
      [['any',TC.any],['all',TC.all]].forEach(function(p){var b=document.createElement('button');b.type='button';b.setAttribute('data-md',p[0]);b.textContent=p[1];
        var on=mode(s)===p[0];b.setAttribute('aria-pressed',on?'true':'false');
        if(p[0]==='all'&&ready&&!on&&ac===0){b.disabled=true;b.setAttribute('aria-disabled','true');}
        w.appendChild(b);});o.appendChild(w);}
    s.yr.forEach(function(d){var k=DEC.filter(function(x){return x[1]===d;})[0];o.appendChild(chip('y',d,k?k[0]:String(d)));});
    if(s.ct!=='')o.appendChild(chip('c',s.ct,CTN[+s.ct]));
    if(s.label&&Q.sel){var op=Q.sel.querySelector('option[value="'+s.label.replace(/"/g,'\\"')+'"]');o.appendChild(chip('l',s.label,op?op.textContent:s.label));}
    if(s.pick)o.appendChild(chip('p','1',TC.pick));}
  function tally(s,tw){var nc={},lb={},yc={},cc={},ac=0,s2=null;   /* 칸 옆 수 재료 — 같은 칸 안 선택은 빼고 센다(합집합 기본이라 이웃 값 수가 고른 것에 따라 줄지 않게) */
    if(allowAll(s)){s2=cp(s);s2.md='all';}
    items.forEach(function(c){
      if(s2&&match(c,s2,null,tw))ac++;
      if(!((s.view==='all'||c.on)&&(!s.pick||c.p)&&(!tw||tw.every(function(t){return c.hay.indexOf(t)>=0;}))))return;
      var t=okT(c,s),l=!s.label||c.l===s.label,y=okY(c,s),k=okC(c,s);
      if(l&&y&&k)c.b.forEach(function(i){nc[i]=(nc[i]||0)+1;});
      if(t&&y&&k)lb[c.l]=1;
      if(t&&l&&k){var bk=bucket(c.y);if(bk)yc[bk]=(yc[bk]||0)+1;}
      if(t&&l&&y&&c.co>=0)cc[c.co]=(cc[c.co]||0)+1;
      });
    return {nc:nc,lb:lb,yc:yc,cc:cc,ac:ac};}
  function facets(s,n,tw){var K=tally(s,tw),nc=K.nc,lb=K.lb,yc=K.yc,cc=K.cc,ac=K.ac;
    var open={};s.bs.forEach(function(i){open[i]=1;var p=ND[i][5];while(p>=0){open[p]=1;p=ND[p][5];}});
    var all=Q.tr&&Q.tr.querySelector('[data-all]');if(all)all.setAttribute('aria-pressed',s.bs.length?'false':'true');
    [].forEach.call(Q.tr?Q.tr.querySelectorAll('button[data-i]'):[],function(b){var i=+b.getAttribute('data-i'),on=s.bs.indexOf(i)>=0;
      b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('is-on',!!open[i]);lock(b,nc[i]||0,!!open[i]);   /* is-on = 고른 자리와 그 위 단계(길 전체에 밑줄) */
      var u=b.parentNode.querySelector(':scope > .cv3-tb');if(u)u.hidden=!open[i];});
    Q.yb.forEach(function(b){var d=+b.getAttribute('data-y'),on=s.yr.indexOf(d)>=0;b.setAttribute('aria-pressed',on?'true':'false');lock(b,yc[d]||0,on);});
    if(Q.cs){[].forEach.call(Q.cs.options,function(o,j){if(!o.value)return;o.disabled=ready&&!cc[+o.value]&&o.value!==s.ct;});Q.cs.value=s.ct;face(Q.cs);}
    if(Q.sel){[].forEach.call(Q.sel.options,function(o){o.disabled=ready&&!!o.value&&o.value!==s.label&&!lb[o.value];});Q.sel.value=s.label;face(Q.sel);}
    if(Q.pk)Q.pk.setAttribute('aria-pressed',s.pick?'true':'false');
    if(Q.so){Q.so.value=s.sort;face(Q.so);}
    Q.qi.forEach(function(i){if(document.activeElement!==i)i.value=s.q;});
    if(Q.empty)Q.empty.textContent=(n>0||!ready)?'':(Q.empty.getAttribute('data-empty')||'');
    if(Q.fn)Q.fn.hidden=free(s);
    on(F.querySelector('.cv3-fl'),s.label);on(F.querySelector('.cv3-ax-cty'),s.ct!=='');on(Q.sht,s.bs.length||s.yr.length||s.ct!==''||s.label||s.pick);
    sel(s,n,ac);
    }
  var small=window.matchMedia?matchMedia('(max-width:600px)'):null;
  function sheet(o,back){var d=!!(o&&small&&small.matches);   /* 조건 칸 — 601 이상 = 이름 줄 아래로 펼침 · 600 이하 = 한 장 시트(대화 상자 · 열린 동안 뒤 목록은 안 넘어간다) */
    L.classList.toggle('cv3-sheet-open',o);document.documentElement.classList.toggle('cv3-lock',d);Q.sht.setAttribute('aria-expanded',o?'true':'false');
    if(d){Q.sh.setAttribute('role','dialog');Q.sh.setAttribute('aria-modal','true');Q.shx.focus();}
    else{Q.sh.setAttribute('role','group');Q.sh.removeAttribute('aria-modal');if(back)Q.sht.focus();}}
  function trap(e){var f=[].filter.call(Q.sh.querySelectorAll('button,select'),function(x){return !x.disabled&&x.offsetParent!==null;}),a=f[0],z=f[f.length-1],c=document.activeElement;
    if(!a)return;if(e.shiftKey&&(c===a||!Q.sh.contains(c))){e.preventDefault();z.focus();}else if(!e.shiftKey&&(c===z||!Q.sh.contains(c))){e.preventDefault();a.focus();}}
  function span(p,c,t){var e=document.createElement('span');if(c)e.className=c;e.textContent=t;p.appendChild(e);return e;}
  function make(c){var r=c.r,x=c.x,li=document.createElement('li');li.className='cv3-cell';   /* site_album_v3._cell + site_card.card 와 같은 마크업 */
    li.setAttribute('data-on',c.on?'1':'0');li.setAttribute('data-n',String(c.n));if(x.lc)li.setAttribute('data-lc',x.lc);
    if(c.g)li.setAttribute('data-genre',c.g);if(c.l)li.setAttribute('data-label',c.l);if(c.p)li.setAttribute('data-pick','1');
    var a=document.createElement('a');a.className='cv3-card';a.setAttribute('href',r.href);
    var b=span(a,'cv3-jk','');
    var im=document.createElement('img');
    im.setAttribute('alt',typeof x.alt==='string'?x.alt:TPL.replace('{artist}',function(){return r.artist;}).replace('{album}',function(){return r.album;}));
    im.setAttribute('width',String(r.w));im.setAttribute('height',String(r.h));im.setAttribute('loading','lazy');im.setAttribute('decoding','async');
    b.appendChild(im);
    span(a,'cv3-ar',r.artist);span(a,'cv3-al',r.album);span(a,'cv3-ed',typeof x.v==='string'?x.v:'');
    var sd=!c.pr&&x.s===1,pl=c.pr&&(x.pl==='s'||x.pl==='o')?PLC[x.pl]:'',
      p=span(a,sd?'cv3-pr cv3-so':'cv3-pr',c.pr?CUR+fmt(c.pr)+(pl?' ':''):(sd?SOLD:''));
    if(pl)span(p,'cv3-ch',pl);   /* 위치 글자 = 목록 JSON 줄의 pl(site_card.place) · 가격이 보일 때만 · 값이 없으면 비움 */
    li.appendChild(a);c.im=im;return li;}
  /* 칸 자켓 주소 — 줄 t=1 + 머리 thumb 규칙 = 파생본(cv-album.js pic 과 같은 규칙 · HTML 칸과 같은 주소) · 아니면 원본. 자리에 넣은 뒤 부른다. */
  function pic(c){var im=c.im,r=c.r;
    if(TH&&c.x.t===1){var s=TH.dir+r.img.replace(/^assets\//,'').replace(/\.[^.\/]+$/,'');
      im.setAttribute('srcset',TH.w.map(function(w){return s+'-'+w+'.webp '+w+'w';}).join(', '));im.setAttribute('sizes',TH.sizes);
      im.setAttribute('src',s+'-'+TH.src+'.webp');}
    else im.setAttribute('src','/'+r.img);}
  function paint(){var s=S,n=0,tw=terms(s),seq=[],nc=free(s);L.setAttribute('data-sort',s.sort);
    chips.forEach(function(c){if(c.getAttribute('data-view')===s.view)c.setAttribute('aria-current','page');else c.removeAttribute('aria-current');});
    var mk=[];
    order(s).forEach(function(c){var on=match(c,s,null,tw);if(on)n++;
      if(on&&n<=shown&&!c.el){c.el=make(c);mk.push(c);}
      if(!c.el)return;
      c.el.classList.toggle('is-off',!on);c.el.classList.toggle('is-later',on&&n>shown);
      seq.push(c.el);});
    var cur=grid.firstElementChild;
    seq.forEach(function(e){if(e!==cur)grid.insertBefore(e,cur);else cur=cur.nextElementSibling;});   /* 정렬 차례로 자리 옮김 */
    mk.forEach(pic);
    n0=n;more.hidden=n<=shown&&(ready||TOTAL<=items.length);
    if(F)facets(s,n,tw);}
  var io=null;
  function kick(){if(io){io.unobserve(more);if(!more.hidden)io.observe(more);}}
  function step(auto){
    if(n0>shown){shown+=STEP;paint();kick();return;}
    if(!ready&&!failed){if(!auto)pend=true;start();return;}
    if(failed&&!auto&&ALL)location.href=ALL+location.search;}
  function go(s,quiet){S=s;shown=STEP;
    if(!ready&&(s.q||s.sort!=='new'||!free(s)))start();
    if(history.pushState){var u=href(s);if(u!==location.pathname+location.search+location.hash)history[quiet?'replaceState':'pushState'](null,'',u);}
    else if(!F)location.hash=s.view==='all'?'all':'';
    paint();kick();}
  chips.forEach(function(c){c.addEventListener('click',function(e){
    e.preventDefault();var s=cp(S);s.view=c.getAttribute('data-view');go(s);});});
  if(F){
    if(Q.tr)Q.tr.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button'):null;if(!b||b.getAttribute('aria-disabled')==='true')return;
      e.preventDefault();var s=cp(S);
      if(b.hasAttribute('data-all'))s.bs=[];
      else s.bs=walk(s.bs,+b.getAttribute('data-i'));
      if(!allowAll(s))s.md='any';go(s);});
    Q.yb.forEach(function(b){b.addEventListener('click',function(){if(b.getAttribute('aria-disabled')==='true')return;var s=cp(S),d=+b.getAttribute('data-y'),k=s.yr.indexOf(d);
      if(k>=0)s.yr.splice(k,1);else{s.yr.push(d);s.yr.sort();}go(s);});});
    if(Q.cs)Q.cs.addEventListener('change',function(){var s=cp(S);s.ct=Q.cs.value;go(s);});
    if(Q.xs)Q.xs.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button'):null;if(!b||b.getAttribute('aria-disabled')==='true')return;var s=cp(S);
      var md=b.getAttribute('data-md');if(md){s.md=md;go(s);return;}
      var k=b.getAttribute('data-k'),v=b.getAttribute('data-v');
      if(k==='b')s.bs=s.bs.filter(function(i){return i!==+v;});else if(k==='y')s.yr=s.yr.filter(function(d){return d!==+v;});
      else if(k==='c')s.ct='';else if(k==='l')s.label='';else if(k==='p')s.pick=false;
      if(!allowAll(s))s.md='any';go(s);});
    /* 조건 칸 여닫기 — 같은 단추 · 시트의 닫기 · Esc · 낱말을 골라도 닫히지 않는다 */
    if(Q.sht)Q.sht.addEventListener('click',function(){sheet(!L.classList.contains('cv3-sheet-open'));});
    if(Q.shx)Q.shx.addEventListener('click',function(){sheet(false,true);});
    document.addEventListener('keydown',function(e){if(!L.classList.contains('cv3-sheet-open'))return;
      if(e.key==='Escape')sheet(false,true);else if(e.key==='Tab'&&small&&small.matches)trap(e);});
    var mqf=function(){if(L.classList.contains('cv3-sheet-open'))sheet(false);};   /* 폭이 바뀌면 닫는다 */
    if(small&&Q.sht){if(small.addEventListener)small.addEventListener('change',mqf);else if(small.addListener)small.addListener(mqf);}
    if(Q.sel)Q.sel.addEventListener('change',function(){var s=cp(S);s.label=Q.sel.value;go(s);});
    if(Q.pk)Q.pk.addEventListener('click',function(){var s=cp(S);s.pick=!s.pick;go(s);});
    if(Q.so)Q.so.addEventListener('change',function(){var s=cp(S);s.sort=Q.so.value;go(s);});
    Q.qi.forEach(function(qi){var tq=0,typed=false;
      qi.addEventListener('input',function(){clearTimeout(tq);tq=setTimeout(function(){var s=cp(S);s.q=qi.value.trim().slice(0,80);go(s,typed);typed=true;},160);});
      qi.addEventListener('blur',function(){typed=false;});
      qi.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();qi.blur();}});
      if(qi.form)qi.form.addEventListener('submit',function(e){e.preventDefault();});});
    if(Q.clr)Q.clr.addEventListener('click',function(){go({view:S.view,genre:'',label:'',pick:false,q:'',sort:S.sort,bs:[],md:'any',yr:[],ct:''});Q.qi.forEach(function(i){i.value='';});});
    [].forEach.call(F.querySelectorAll('.cv3-pk,.cv3-fq,.cv3-fp,.cv3-ax,.cv3-sht,.cv3-shx'),function(e){e.hidden=false;});
    var qf=F.querySelector('.cv3-fq input'),qg=document.querySelector('.cv3-q-go');   /* 머리의 「찾기」 = 이 쪽 안에서는 쪽을 다시 열지 않고 찾기 칸으로 */
    if(qf&&qg)qg.addEventListener('click',function(e){if(qf.offsetParent!==null){e.preventDefault();qf.focus();}});
  }
  btn.addEventListener('click',function(){step(false);});
  window.addEventListener('hashchange',function(){S=read();shown=STEP;paint();kick();});
  window.addEventListener('popstate',function(){S=read();shown=STEP;paint();kick();});
  function join(lst,cat){var by={},xs={},seen={},out=[],rows=lst.albums||[];
    TPL=typeof lst.alt==='string'?lst.alt:'';SOLD=typeof lst.sold==='string'?lst.sold:'';CUR=typeof lst.cur==='string'?lst.cur:'';
    var t=lst.thumb;   /* 머리 thumb 꼴 밖 = 파생 0(원본 그대로) */
    TH=(t&&typeof t.dir==='string'&&/^\/album\/[a-z]+\/$/.test(t.dir)&&typeof t.sizes==='string'&&Array.isArray(t.w)&&t.w.length
      &&t.w.every(function(w){return typeof w==='number'&&w===Math.floor(w)&&w>0;})&&t.w.indexOf(t.src)>=0)?t:null;
    var im0=grid.querySelector('.cv3-jk img[sizes]');if(TH&&im0)TH.sizes=im0.getAttribute('sizes');   /* 칸 폭 식 = 쪽에 실린 칸 그대로(갤러리 판이 바꾼 값) */
    (cat.albums||[]).forEach(function(r){if(r&&typeof r.n==='number'&&typeof r.href==='string'&&/^\/album\/[a-z0-9-]+\/$/.test(r.href)
      &&typeof r.img==='string'&&!/^\/|\/\/|\.\.|:/.test(r.img)&&typeof r.artist==='string'&&typeof r.album==='string')by[r.n]=r;});
    rows.forEach(function(x){if(x&&typeof x.n==='number')xs[x.n]=x;});
    function num(v){return typeof v==='number'&&v>0?v:0;}
    items.forEach(function(c){var x=xs[c.n];seen[c.h]=1;if(x){c.y=num(x.y);c.pr=num(x.pr);if(Array.isArray(x.b))c.b=x.b;if(typeof x.c==='number')c.co=x.c;}});   /* HTML 칸 = 정렬 재료만 더함 */
    rows.forEach(function(x){var r=x&&by[x.n];if(!r||seen[r.href])return;seen[r.href]=1;
      out.push({el:null,n:x.n,h:r.href,on:x.on===1,g:typeof x.g==='string'?x.g:'',l:typeof x.l==='string'?x.l:'',p:x.p===1,r:r,x:x,
        b:Array.isArray(x.b)?x.b:[],co:typeof x.c==='number'?x.c:-1,
        hay:nz(r.artist+' '+r.album+' '+(typeof x.lc==='string'?x.lc:'')),y:num(x.y),pr:num(x.pr)});});
    items=items.concat(out);items.forEach(function(c,i){c.i=i;});}
  function get(u){return fetch(u,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error(String(r.status));return r.json();});}
  var go1=false;
  function start(){if(go1||ready||failed)return;go1=true;
    Promise.all([get(LU),get(CU)]).then(function(v){join(v[0]||{},v[1]||{});ready=true;if(pend){pend=false;shown+=STEP;}paint();kick();},
      function(){failed=true;paint();});}
  if(!ready){
    if(window.IntersectionObserver)io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)step(true);});},{rootMargin:'0px 0px 800px 0px'});
    if(own(LU)&&own(CU)&&window.fetch&&window.Promise){
      L.addEventListener('pointerdown',start,true);L.addEventListener('focusin',start,true);
      if((location.search||'').length>1||(location.hash||'')==='#all'||document.readyState==='complete')start();
      else window.addEventListener('load',start);}
    else failed=true;}
  paint();kick();
})();
