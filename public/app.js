'use strict'
const $=s=>document.querySelector(s), main=$('main'), preview=window.sample
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const img=v=>window.assets?.[v]||v
const labels={tech:'기술과 도구',culture:'전시와 음악',life:'일상의 장면',thoughts:'사유와 기록'}
const num=i=>String(i+1).padStart(2,'0')
let posts,categories,author,dirty=false,current='',epoch=0
async function api(path,data){
 if(window.demoAPI)return demoAPI(path,data)
 const r=await fetch('/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 const json=await r.json()
 if(!r.ok)throw Error(json.error||'작성자 인증이 필요합니다.')
 return json
}
function tags(p){return p.tags.split(', ').filter(Boolean)}
function heading(t,s){return '<div class="intro"><h1>'+esc(t)+'</h1><span>'+esc(s)+'</span></div>'}
function card(p,i,latest=false){
 const over=p.overlay&&p.photo,title='<h3>'+esc(p.title)+'</h3>'
 return `<a class="card" href="#/post/${p.id}"><div class="photo${over?' layered':''}"><img src="${esc(img(p.photo||'a/moon.webp'))}" alt=""><i>${num(i)}</i>${over?title:''}</div><small>${p.category} / ${esc(tags(p)[0]||'journal')}</small>${over?'<br>':title}${esc(p.sub)}<time>${p.date.slice(0,10)}　—　${Math.max(1,Math.ceil(plain(p).length/450))} MIN READ${latest?'<span aria-hidden="true">⟶</span>':'　↗'}</time></a>`
}
const grid=(list,latest=false)=>list.length?'<div class="grid">'+list.map((p,i)=>card(p,i,latest)).join('')+'</div>':'<p class="empty">표시할 글이 없습니다.</p>'
const sections=()=>'<div class="sections">'+categories.map((c,i)=>`<a href="#/category/${c}" style="background-image:url('${img('a/b'+i+'0.webp')}')"><span>${c}</span></a>`).join('')+'</div>'
const frames=[]
function motion(){
 let art=$('#portrait'),box=$('.stage'),mq=matchMedia('(prefers-reduced-motion: reduce)')
 let target=0
 function load(i){
  if(frames[i])return frames[i]
  const f=new Image()
  f.src=img('a/'+i+'.webp')
  frames[i]=f
  return f
 }
 function sync(){
  if(!art.isConnected)return
  const distance=mq.matches?0:Math.round(innerHeight*.68)
  box.style.setProperty('--space',distance+'px')
  target=distance?Math.min(64,Math.round(64*Math.max(0,scrollY)/distance)):0
  const n=target,f=load(n)
  if(f.complete&&f.naturalWidth)art.src=f.src
  else f.decode().then(()=>{if(target===n)art.src=f.src}).catch(()=>{})
  if(!mq.matches)for(let j=Math.max(0,n-3);j<=Math.min(64,n+6);j++)load(j)
 }
 onscroll=onresize=sync
 mq.onchange=sync
 sync()
 return ()=>{onscroll=onresize=mq.onchange=null}
}
let stop
function home(){
 const featured=posts.filter(p=>p.featured),latest=posts.slice(0,3)
 main.innerHTML=`<div class="stage"><section class="hero"><div class="art"><img class="ink" src="${img('a/ink0.webp')}" alt="HEVC.PAGE"><svg class="ink press" viewBox="0 0 864 608" preserveAspectRatio="none" role="img" aria-label="HEVC.PAGE / Blog Archive / Est. 2026 / 記録" fill="#ffebd7">
 <g font-family="Cond,sans-serif" letter-spacing=".65">
 <text x="751" y="45" font-size="12">HEVC.PAGE /<tspan x="751" dy="15">BLOG ARCHIVE</tspan></text>
 <text x="751" y="81" font-size="19">EST. 2026</text>
 <path fill="#ff3323" d="M751 90h12v12h-12z"/>
 <text x="34" y="236" font-size="14">A BLOG ON<tspan x="34" dy="17">CULTURE,</tspan><tspan x="34" dy="17">TECH,</tspan><tspan x="34" dy="17">VISUALS,</tspan><tspan x="34" dy="17">THOUGHTS</tspan><tspan x="34" dy="17">AND MORE.</tspan></text>
 <path d="M34 335h27v4H34z"/>
 </g>
 <path d="M820 164v34m-17-17h34m-17-10 10 10-10 10-10-10zM752 266h112m-54-55v80M783 452v110" stroke="currentColor" fill="none"/>
 <g fill="#d91310">
 <path d="M590 435 864 253v50L663 438l59-34-182 114 97-83-41 22 31-36zM612 481l252-143v60L740 473l47-39-129 62 57-42z"/>
 <path d="M559 517l305-201v12zM585 437l279-191v2zM730 493l134-96v6zM533 519l180-137-56 50z"/>
 </g>
 <g transform="translate(697 240) skewY(-19) skewX(-15)">
 <path fill-rule="evenodd" d="M12 0l20 7-9 12zM0 22h33l7-7 7 11H0zM6 38h23l7-7 6 10H6zM6 53h23l7-7 6 10H6zM6 65l12 5h11l6-6 11 8-4 4v32l-12 4v-9H18v9l-12 5zM18 74v25h12V74zM50 11h38l7-8 15 10-6 6v40l-15 5v-9H65v37q1 5 8 5h24l9-26 1 23q17 13-9 16H64q-14 0-14-14V45l16 6h23V15H50z"/>
 </g>
 <g transform="translate(716 340) skewY(-20) skewX(-15) scale(1.09)">
 <path d="M20 0l16 5-5 4q14 2 19 15l-9 7-12-19Q15 34-4 42zM9 35h23l6-7 8 11H32v15h5l6-7 7 11H32v34l18-4-44 23-6-13 19-3V58H1v-4h18V39H9zM3 63q17 9 11 24l-6 2zM39 60l11 6-15 20zM51 10h37l7-8 14 10-6 5-4 31h5l7-9 9 13H83v48q0 14-18 16-1-10-16-14h20V83l-20 22-7-13 27-15V52H47v-4h39l2-15H55v-4h33l1-15H51zM50 56q23 7 12 20l-5 1zM83 55l9 18 14-20 12 10-24 13q9 13 31 18l-15 13Q90 91 83 55z"/>
 </g>
 <path d="M810 445h25v88h-25z" fill="#f3dfc7"/>
 <path stroke="#181211" stroke-width="25" stroke-dasharray="1 3 2 2 4 2 1 1 1 5 3 1" d="M822.5 446v86"/>
</svg>
<img id="portrait" src="${img('a/0.webp')}" alt="" ></div><div class="feature"><div id="story" aria-live="polite"></div><div id="dots"></div></div></section></div>${sections()}
 <section class="latest"><a href="#/posts" class="label"><span class="latest-mark"><svg viewBox="0 0 180 145" preserveAspectRatio="none" aria-hidden="true" fill="#ed2118">
 <path d="M38 102l22-17-7 3 34-19-10 3 48-20-8 6 44-15-24 11 3 1-44 17 11-2-49 22 6-5zM43 144l19-16-8 4 35-23-17 8 44-24-8 7 55-26-11 8 24-8-43 21 14-4-48 24 6-1-39 17 10-7z"/>
 <path fill="none" stroke="#cf1711" stroke-width="1.1" d="M41 94Q88 64 168 42M60 95l59-29M47 137l69-47M62 139l99-50M95 109l83-41M113 112l52-28M54 126l22-14"/>
 <path fill="#100e0e" d="M70 122l49-24-26 11 6-4zm35-21 39-17-25 10zM69 84l36-19-21 13z"/>
 </svg><b>Latest<br>Posts</b></span><span class="latest-note">RECENT WRITINGS<br>FROM HEVC.PAGE</span><span class="all-link">VIEW ALL POSTS　⟶</span></a>${latest.length?grid(latest,true):'<p class="empty">게시된 글이 없습니다. <a href="#/posts">전체 글 보기 ↗</a></p>'}</section>
 <a class="banner" href="#/archive"><b>Archive</b><span>ALL POSTS,<br>IN ONE PLACE.<br><br>BROWSE ARCHIVE ↗</span></a>`
 const stage=$(".stage"),pin=document.createElement("div")
 pin.className="pin";pin.append($(".hero"),$(".sections"),$(".latest"),$(".banner"));stage.append(pin)
 const portrait=$('#portrait')
 portrait.onerror=()=>{portrait.onerror=null;portrait.src=img('a/061908.webp')}
 function show(i){
  const p=featured[i]
  $('#story').innerHTML=p?`<a href="#/post/${p.id}"><i>${num(i)}</i>　/　<small>FEATURED</small><h2>${esc(p.title)}</h2>${esc(p.sub)}<u>READ ARTICLE　↗</u></a>`:`<a href="${posts.length||!author?'#/posts':'#/write'}"><small>HEVC / JOURNAL</small><h2>Personal<br>Notes</h2><u>${posts.length||!author?'전체 글 보기':'첫 글 쓰기'} ↗</u></a>`
  document.querySelectorAll('#dots button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 }
 featured.forEach((p,j)=>{const b=document.createElement('button');b.ariaLabel=p.title;b.onclick=()=>show(j);$('#dots').append(b)})
 show(0)
 stop=motion()
}
function archive(){
 const months=[...new Set(posts.map(p=>p.date.slice(0,7)))]
 main.innerHTML=heading('Archive',posts.length+' POSTS')+'<div class="banner"></div>'+months.map((m,i)=>`<details ${i?'':'open'}><summary>${m.replace('-',' / ')}　·　${posts.filter(p=>p.date.startsWith(m)).length}</summary>${posts.filter(p=>p.date.startsWith(m)).map(p=>`<a class="row" href="#/post/${p.id}"><small>${p.date.slice(8,10)}　${p.category}</small>${esc(p.title)} ↗</a>`).join('')}</details>`).join('')
}
function search(){
 main.innerHTML=heading('Search','제목 · 본문 · 분류 · 태그')+'<input id="q" type="search" aria-label="검색어" placeholder="검색어를 입력하세요"><div class="chips">'+[...new Set(posts.flatMap(tags))].map(t=>`<a href="#/tag/${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')+'</div><section id="results" aria-live="polite"></section>'
 const q=$('#q')
 q.value=history.state?.query||''
 q.oninput=()=>{
  history.replaceState({query:q.value},'')
  const word=q.value.trim().toLowerCase()
  $('#results').innerHTML=word?grid(posts.filter(p=>[p.title,p.sub,plain(p),p.category,labels[p.category],p.tags].join(' ').toLowerCase().includes(word))):''
 }
 q.oninput();q.focus()
}
function login(){
 main.innerHTML=heading('Studio','AUTHOR ONLY')+'<form class="login"><label>작성자 비밀번호<input name="password" type="password" inputmode="numeric" maxlength="16" required autocomplete="current-password" placeholder="숫자 12자리"></label><button class="primary">작성자 로그인</button><output role="alert"></output></form>'
 $('form').onsubmit=async e=>{e.preventDefault();try{await api('login',{password:e.currentTarget.elements.password.value});route()}catch(err){$('output').textContent=err.message}}
}
function desk(rows){
 main.innerHTML=heading('Studio','글 관리')+'<div class="actions"><a class="primary" href="#/write">+ 새 글</a><button id="change" aria-expanded="false" aria-controls="credentials">비밀번호 변경</button><button id="logout">로그아웃</button></div>'+rows.map(p=>`<a class="row" href="#/write/${p.id}"><small>${p.live?p.pending?'게시 중 · 수정 초안':'게시 중':'초안'}　/　${p.category}</small>${esc(p.title||'제목 없음')} ↗</a>`).join('')
 $('.actions').insertAdjacentHTML('afterend',`<form class="login" id="credentials" method="post" hidden>
  <label>현재 비밀번호<input name="password" type="password" inputmode="numeric" maxlength="16" required autocomplete="current-password"></label>
  <label>새 비밀번호 · 숫자 12자리<input name="newPassword" type="password" inputmode="numeric" maxlength="16" required autocomplete="new-password"></label>
  <label>새 비밀번호 확인<input name="confirmPassword" type="password" inputmode="numeric" maxlength="16" required autocomplete="new-password"></label>
  <p>저장하면 다른 기기와 브라우저에서 로그아웃됩니다.</p>
  <button class="primary">비밀번호 저장</button>
 </form><output id="changeResult" role="status"></output>`)
 const form=$('#credentials'),toggle=$('#change'),result=$('#changeResult')
 function showForm(open){
  form.reset()
  form.hidden=!open
  toggle.setAttribute('aria-expanded',String(open))
  result.textContent=''
  if(open)form.elements.password.focus()
 }
 toggle.onclick=()=>showForm(form.hidden)
 form.onsubmit=async e=>{
  e.preventDefault()
  const save=form.querySelector('button')
  save.disabled=toggle.disabled=true
  result.textContent='저장 중…'
  try{
   await api('password',Object.fromEntries(new FormData(form)))
   showForm(false)
   result.textContent='비밀번호를 변경했습니다. 다음 로그인부터 새 비밀번호를 사용하세요.'
  }catch(err){result.textContent=err.message}
  finally{save.disabled=toggle.disabled=false}
 }
 $('#logout').onclick=async()=>{await api('logout',{});location.hash='/'}
}
onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
async function route(){
 if(dirty&&!confirm('저장하지 않은 변경을 버리고 이동할까요?')){history.replaceState(null,'',current);return}
 dirty=false;current=location.hash;stop?.()
 const request=++epoch
 const [,page,key]=current.split('/')
 try{
  const data=preview||await api('blog')
  if(request!==epoch)return
  ;({posts,categories,author}=data)
  $('.write').hidden=!author
  $('#desk').textContent=author?'관리':'작성자 로그인'
  scrollTo(0,0)
  main.className=page?'inside':''
  if(!page)home()
  else if(page==='post')main.innerHTML=read(posts.find(p=>p.id==key))
  else if(page==='archive')archive()
  else if(page==='search')search()
  else if(['desk','write'].includes(page)){
   if(preview)main.innerHTML=heading('Preview','글쓰기는 ZIP의 시작 파일에서 사용할 수 있습니다.')
   else if(!author)login()
   else{
    const rows=(await api('manage')).posts
    if(request!==epoch)return
    if(page==='desk')desk(rows)
    else if(key&&!rows.some(p=>p.id==key))desk(rows)
    else editor(rows.find(p=>p.id==key))
   }
  }else{
   let term=decodeURIComponent(key||'')
   if(page==='category'&&term==='fashion')term='tech'
   const list=posts.filter(p=>page==='category'?p.category===term:page==='tag'?tags(p).includes(term):true)
   main.innerHTML=heading(page==='category'?term:page==='tag'?'#'+term:'Posts',(labels[term]||'')+' / '+list.length)+sections()+grid(list)
  }
  document.title=(main.querySelector('h1')?.textContent||'Journal')+' / hevc.page'
  if(page!=='search')main.focus({preventScroll:true})
 }catch(e){main.textContent='열지 못했습니다. '+e.message}
}


function plain(p){
 return p.rich?p.body.replace(/^!photo:([a-z0-9]+)$/gm,(_,id)=>[p.pictures[id]?.alt,p.pictures[id]?.caption].join(' ')):p.body
}
function inline(line){
 const re=/\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`|\[([^\[\]\n]+)\]\((https?:\/\/[^\s()]+)\)/gi
 let start=0,html=''
 for(const m of line.matchAll(re)){
  html+=esc(line.slice(start,m.index))
  const tag=m[1]?'strong':m[2]?'em':m[3]?'code':'a'
  html+='<' +tag+(m[5]?' href="'+esc(m[5])+'" rel="noopener noreferrer" target="_blank"':'')+'>'+esc(m[1]||m[2]||m[3]||m[4])+'</'+tag+'>'
  start=m.index+m[0].length
 }
 return html+esc(line.slice(start))
}
function render(p){
 if(!p.rich)return '<p>'+esc(p.body)+'</p>'
 let list=false,html=''
 for(const line of p.body.split('\n')){
  const item=line.startsWith('- ')
  if(item!==list)html+=item?'<ul>':'</ul>'
  list=item
  const pic=line.match(/^!photo:([a-z0-9]+)$/),m=pic&&Object.hasOwn(p.pictures,pic[1])&&p.pictures[pic[1]]
  if(m)html+=`<figure><img src="${esc(img(m.url))}" alt="${esc(m.alt)}"><figcaption>${esc(m.caption)}</figcaption></figure>`
  else if(line==='---')html+='<hr>'
  else if(line){
   const [tag,n]=item?['li',2]:line.startsWith('## ')?['h2',3]:line.startsWith('> ')?['blockquote',2]:['p',0]
   html+='<'+tag+'>'+inline(line.slice(n))+'</'+tag+'>'
  }
 }
 return html+(list?'</ul>':'')
}
function read(p,draft=false){
 if(!p)return heading('404','게시된 글을 찾을 수 없습니다.')
 return `<article><small><a href="#/category/${p.category}">${p.category}</a>　/　${draft?'미리보기':p.date.slice(0,10)}</small><div class="${p.overlay&&p.photo?'over':''}"><div><h1>${esc(p.title)}</h1><h3>${esc(p.sub)}</h3></div>${p.photo?'<img src="'+esc(img(p.photo))+'" alt="'+esc(p.coverAlt)+'">':''}</div><div class="prose">${render(p)}</div><div class="chips">${tags(p).map(t=>`<a href="#/tag/${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}${!draft&&author?'<a href="#/write/'+p.id+'">수정</a>':''}</div></article>`
}
const btn=(id,t)=>`<button type="button" id="${id}">${t}</button>`
const fmt={'소제목':['## ','','2'],'굵게':['**','**','b'],'기울임':['*','*','i'],'인용':['> ','','q'],'목록':['- ','','l'],'코드':['\x60','\x60','e'],'링크':['[',']','k'],'구분선':['---','','-']}
function editor(p={}){
 main.innerHTML=`<div class="mast"><b>Write</b> / ${window.demoAPI?'체험판 · 이 탭을 새로 열거나 새로고침하면 사라집니다':p.live?'게시 글 편집':p.id?'초안 편집':'새 글'} <output role="status">${p.id?'불러옴':'작성 전'}</output></div>
 <form id="editor"><div><label>제목<input name="title" maxlength="120" value="${esc(p.title)}" placeholder="제목을 입력하세요"></label><label>부제<input name="sub" maxlength="150" value="${esc(p.sub)}" placeholder="한 줄로 소개해 주세요"></label>
 <div class="tools">${Object.entries(fmt).map(([t,a])=>`<button type="button" data-fmt="${t}" title="Ctrl / ⌘ 또는 Alt+Shift + ${a[2]}">${t}</button>`).join('')}${btn('undo','실행 취소')+btn('redo','다시 실행')+btn('find','찾기')+btn('add','+ 본문 사진')+btn('library','보관함')}</div>
 <textarea aria-label="본문" name="body" maxlength="100000" placeholder="첫 문장을 써 보세요. 사진을 끌어 놓거나 붙여 넣을 수 있습니다."></textarea>
 <div class="meter"><span id="count"></span><label><input type="checkbox" name="rich" ${!p.id||p.rich?'checked':''}> 서식 적용</label></div>
 <div id="strip"></div></div>
 <aside><small>01 / COVER</small><div id="coverBox"><img id="cover" alt="표지 미리보기" hidden><div id="coverText" hidden><strong></strong><span></span></div><span id="noCover">표지 파일이나 보관함에서 사진을 선택하세요.</span></div><div class="tools">${btn('choose','표지 파일')+btn('reuse','보관함')+btn('adjust','편집')+btn('clear','비우기')}</div>
 <label>표지 대체텍스트<input name="coverAlt" maxlength="400" value="${esc(p.coverAlt)}"></label>
 <label><input type="checkbox" name="overlay" ${p.overlay?'checked':''}> 표지 위에 제목 겹치기</label>
 <small>02 / INDEX</small><label>분류<select name="category">${categories.map(c=>`<option value="${c}" ${p.category===c?'selected':''}>${c.toUpperCase()} / ${labels[c]}</option>`).join('')}</select></label><label>태그<input name="tags" maxlength="180" value="${esc(p.tags)}" placeholder="쉼표로 구분"></label><label><input type="checkbox" name="featured" ${p.featured?'checked':''}> 홈 추천에 표시</label></aside>
 <section class="actions"><button value="draft">임시저장</button>${btn('loadDraft','임시저장 불러오기')}<button value="preview">넓게 미리보기</button><button class="primary" value="publish">${p.live?'수정 게시':'게시'}</button>${p.live?'<button value="withdraw">게시 취소</button>':''}</section></form>
 <input hidden type="file" multiple accept="image/jpeg,image/png,image/webp"><dialog><button id="close">닫기 ×</button><div id="panel"></div></dialog>`
 const f=$('#editor'),el=f.elements,t=el.body,out=$('output'),file=$('[type=file]'),d=$('dialog'),panel=$('#panel')
 t.value=p.body||''
 let cover=p.photo||'',pics=p.pictures||{},busy=false,composing=false
 const data=()=>({...Object.fromEntries(new FormData(f)),id:p.id,revision:p.revision,photo:cover,pictures:pics,featured:el.featured.checked,overlay:!!cover&&el.overlay.checked,rich:el.rich.checked})
 const snap=()=>({body:t.value,start:t.selectionStart,end:t.selectionEnd,rich:el.rich.checked,pics,cover,alt:el.coverAlt.value})
 let stack=[snap()],pos=0
 function mark(){if(!f.isConnected)return;dirty=true;out.textContent='저장 전'}
 function showCoverText(){
  $('#coverText').hidden=!cover||!el.overlay.checked
  $('#coverText strong').textContent=el.title.value.trim()||'제목을 입력하세요'
  $('#coverText span').textContent=el.sub.value.trim()
 }
 el.title.oninput=el.sub.oninput=el.overlay.onchange=showCoverText
 function paint(){
  const size=Array.from(plain(data()).trim()).length
  $('#count').textContent=size+'자 · '+Math.max(1,Math.ceil(size/450))+'분 읽기'
  const photo=$('#cover')
  photo.hidden=!cover
  if(cover&&photo.getAttribute('src')!==img(cover))photo.src=img(cover)
  if(!cover)photo.removeAttribute('src')
  $('#noCover').hidden=!!cover
  el.overlay.disabled=!cover
  $('#clear').disabled=!cover
  showCoverText()
  $('#adjust').disabled=!cover
  const ids=Array.from(t.value.matchAll(/^!photo:([a-z0-9]+)$/gm),m=>m[1]).filter(id=>Object.hasOwn(pics,id))
  $('#strip').innerHTML=ids.map((id,i)=>`<div class="slot"><img alt="" src="${esc(img(pics[id].url))}"><span>${num(i)}　${esc(pics[id].caption||pics[id].alt||'본문 사진')}</span>${['편집','위로','아래로','제거'].map((name,j)=>`<button type="button" data-line="${i}" data-id="${id}" data-op="${j}" ${j===1&&!i||j===2&&i===ids.length-1?'disabled':''}>${name}</button>`).join('')}</div>`).join('')
  if(ids.length)el.rich.checked=true;el.rich.disabled=!!ids.length;$('#undo').disabled=!pos;$('#redo').disabled=pos===stack.length-1
 }
 function record(){
  stack.splice(pos+1);stack.push(snap());if(stack.length>101)stack.shift()
  pos=stack.length-1;mark();paint()
 }
 function step(delta){
  const s=stack[pos+delta];if(!s)return
  pos+=delta;t.value=s.body;el.rich.checked=s.rich;pics=s.pics;cover=s.cover;el.coverAlt.value=s.alt
  t.focus();t.setSelectionRange(s.start,s.end);mark();paint()
 }
 function remember(){Object.assign(stack[pos],{start:t.selectionStart,end:t.selectionEnd})}
 t.onbeforeinput=e=>{if(!composing)remember()}
 t.oncompositionstart=()=>composing=true
 t.oncompositionend=()=>{composing=false;if(stack[pos].body!==t.value)record()}
 f.oninput=e=>{mark();if(!composing&&[el.rich,t,el.coverAlt].includes(e.target)&&(e.target!==t||stack[pos].body!==t.value))record()}
 function insert(value,offset=0,length=0){
  if(t.value.length+value.length-(t.selectionEnd-t.selectionStart)>100000)return alert('본문은 10만 자까지 가능합니다.')
  remember();el.rich.checked=true
  const i=t.selectionStart;t.setRangeText(value,t.selectionStart,t.selectionEnd,'end')
  t.focus();if(length)t.setSelectionRange(i+offset,i+offset+length);record()
 }
 function format(name){
  const [a,b]=fmt[name],sel=t.value.slice(t.selectionStart,t.selectionEnd)||'텍스트'
  if(sel.includes('!photo:'))return alert('사진 표시 줄을 제외하고 글을 선택하세요.')
  if(name==='구분선'){t.selectionStart=t.selectionEnd;insert('\n---\n');return}
  if(name==='링크'){
   const url=prompt('링크 주소','https://');if(!url)return
   if(!/^https?:\/\/[^\s()]+$/i.test(url))return alert('HTTP 또는 HTTPS 주소를 입력하세요.')
   insert('['+sel+']('+url+')');return
  }
  if(b)insert(sel.split('\n').map(l=>l?a+l+b:'').join('\n'),a.length,sel.length)
  else insert((t.selectionStart&&t.value[t.selectionStart-1]!=='\n'?'\n':'')+(a==='---'?a:sel.split('\n').map(l=>a+l).join('\n'))+'\n')
 }
 f.querySelectorAll('[data-fmt]').forEach(b=>b.onclick=()=>format(b.dataset.fmt))
 $('#undo').onclick=()=>step(-1);$('#redo').onclick=()=>step(1)
 $('#find').onclick=()=>{const q=prompt('본문에서 찾기',t.value.slice(t.selectionStart,t.selectionEnd));if(!q)return
 let i=t.value.indexOf(q,t.selectionEnd);if(i<0)i=t.value.indexOf(q)
 if(i<0)return alert('찾는 문구가 없습니다.')
 t.focus();t.setSelectionRange(i,i+q.length);t.scrollTop=t.value.slice(0,i).split('\n').length*31-90}
 f.onkeydown=e=>{
  if(e.isComposing||composing||!(e.ctrlKey||e.metaKey||(e.altKey&&e.shiftKey)))return
  const k=e.altKey&&e.shiftKey?e.code.replace(/^(Key|Digit)/,'').toLowerCase().replace('minus','-'):e.key.toLowerCase(),name=Object.keys(fmt).find(n=>fmt[n][2]===k)
  if(k==='s'){e.preventDefault();f.requestSubmit();return}
  if(e.target!==t||(!name&&!['f','z','y'].includes(k)))return
  e.preventDefault();if(name)format(name);else if(k==='f')$('#find').click();else step(k==='y'||(e.shiftKey&&!e.altKey)?1:-1)
 }
 $('#strip').onclick=e=>{
  const {id,op}=e.target.dataset;if(!id)return
  if(op==='0')return editPhoto(id)
  const lines=t.value.split('\n'),i=lines.map((l,n)=>/^!photo:[a-z0-9]{12}$/.test(l)&&Object.hasOwn(pics,l.slice(7))?n:-1).filter(n=>n>=0)[+e.target.dataset.line]
  if(op==='3')lines.splice(i,1)
  else{const delta=op==='1'?-1:1;let j=i+delta;while(lines[j]!=null&&!lines[j].startsWith('!photo:'))j+=delta
   if(lines[j]!=null)[lines[i],lines[j]]=[lines[j],lines[i]]}
  t.value=lines.join('\n');record()
 }
 $('#close').onclick=()=>d.close()
 $('#loadDraft').onclick=()=>task(async()=>{
  const drafts=(await api('manage')).posts.filter(row=>!row.live||row.pending)
  if(!f.isConnected)return
  modal(heading('Drafts','임시저장 · '+drafts.length)+(drafts.length?drafts.map(row=>
   `<button type="button" class="row draftChoice" data-draft="${row.id}"><small>${row.live?'게시 글 수정 중':'새 글'} · ${esc(row.category)} · #${row.id}</small><strong>${esc(row.title||'제목 없음')}</strong><span>${esc(plain(row).slice(0,80))}</span></button>`
  ).join(''):'<p>임시저장한 글이 없습니다. 편집 화면에서 임시저장을 눌러 주세요.</p>'))
  panel.querySelectorAll('[data-draft]').forEach(button=>button.onclick=()=>{
   if(dirty&&!confirm('저장하지 않은 변경을 버리고 선택한 초안을 불러올까요?'))return
   dirty=false
   d.close()
   const next='#/write/'+button.dataset.draft
   if(location.hash===next)route()
   else location.hash=next
  })
 })
 function modal(html){panel.innerHTML=html;d.showModal();d.scrollTop=0}


 const getRaw=blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(blob)})
 const upload=async(blob,parent,cfg)=>(await api('upload',{raw:await getRaw(blob),parent,cfg})).id
 const defaults={ratio:'0',x:50,y:50,zoom:100,angle:0,flip:false,light:100,contrast:100,mono:false}
 async function load(src){
  const pic=new Image();pic.src=img(src);await pic.decode();return pic
 }
 function draw(canvas,pic,cfg,max){
  const rot=cfg.angle%180,w=rot?pic.height:pic.width,h=rot?pic.width:pic.height
  const ratio=+cfg.ratio||w/h,cw=Math.min(w,h*ratio)*100/cfg.zoom,ch=cw/ratio
  const scale=Math.min(1,max/Math.max(cw,ch))
  canvas.width=Math.max(1,Math.round(cw*scale));canvas.height=Math.max(1,Math.round(ch*scale))
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#100e0e';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.scale(canvas.width/cw,canvas.height/ch)
  ctx.translate(w/2-(w-cw)*cfg.x/100,h/2-(h-ch)*cfg.y/100)
  ctx.scale(cfg.flip?-1:1,1);ctx.rotate(cfg.angle*Math.PI/180)
  ctx.drawImage(pic,-pic.width/2,-pic.height/2)
  if(cfg.mono||cfg.light!==100||cfg.contrast!==100){
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),b=pixels.data
   for(let i=0;i<b.length;i+=4){
    const gray=.299*b[i]+.587*b[i+1]+.114*b[i+2]
    for(let j=i;j<i+3;j++)b[j]=((cfg.mono?gray:b[j])*cfg.light/100-128)*cfg.contrast/100+128
   }
   ctx.putImageData(pixels,0,0)
  }
 }
 async function variant(parent,pic,cfg){
  const canvas=document.createElement('canvas');draw(canvas,pic,cfg,1920)
  const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.91))
  return '/media/'+await upload(blob,parent,cfg)
 }
 async function task(fn){
  if(busy)return
  const prior=out.textContent;busy=true;f.inert=true;out.textContent='처리 중…'
  try{await fn()}catch(err){alert(err.message||'사진을 읽을 수 없습니다.')}
  finally{busy=false;f.inert=false;if(out.textContent==='처리 중…')out.textContent=dirty?'저장 전':prior}
 }
 function place(urls,isCover){
  if(isCover){cover=urls[0];el.coverAlt.value='';record();return}
  const tokens=[]
  for(const url of urls){
   const id=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('')
   pics={...pics,[id]:{url,alt:'',caption:''}}
   tokens.push('!photo:'+id)
  }
  t.selectionEnd=t.selectionStart
  insert('\n'+tokens.join('\n')+'\n')
 }
 function files(items,isCover=false){
  if(!items.length)return
  if(!isCover&&items.length+document.querySelectorAll('.slot').length>80)return alert('본문 사진은 80장까지 가능합니다.')
  task(async()=>{
   const urls=[]
   for(const item of items){
    if(!/^image\/(jpeg|png|webp)$/.test(item.type)||item.size>16000000)throw Error('16MB 이하 JPG, PNG, WebP 사진을 선택하세요.')
    const id=await upload(item)
    urls.push(await variant(id,await load('/media/'+id),defaults))
   }
   if(f.isConnected)place(urls,isCover)
  })
 }
 $('#add').onclick=()=>{file.multiple=true;file.click()}
 $('#choose').onclick=()=>{file.multiple=false;file.click()}
 file.onchange=()=>{files([...file.files],!file.multiple);file.value=''}
 t.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();files([...e.clipboardData.files])}}
 f.ondragover=e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()}
 f.ondrop=e=>{if(!e.dataTransfer.files.length)return;e.preventDefault();files([...e.dataTransfer.files])}
 function library(isCover){task(async()=>{
  const originals=(await api('library')).filter(o=>!o.parent)
  modal(heading('Film',isCover?'표지로 선택':'본문에 삽입')+'<div class="film">'+originals.map((o,i)=>`<button data-original="${o.id}"><img loading="lazy" alt="사진 ${i+1}" src="${img('/media/'+o.id)}">NO. ${num(i)} / 원본</button>`).join('')+'</div>'+(originals.length?'':'파일을 추가하면 여기에 원본이 보관됩니다.'))
  panel.querySelectorAll('[data-original]').forEach(b=>b.onclick=()=>task(async()=>{
   const id=b.dataset.original
   const url=await variant(id,await load('/media/'+id),defaults)
   if(d.open){d.close();place([url],isCover)}
  }))
 })}
 $('#library').onclick=()=>library(false);$('#reuse').onclick=()=>library(true)
 $('#adjust').onclick=()=>editPhoto(null)
 $('#clear').onclick=()=>{cover=el.coverAlt.value='';record()}
 function editPhoto(id){task(async()=>{
  const item=id?pics[id]:{url:cover,alt:el.coverAlt.value},entry=(await api('library')).find(o=>'/media/'+o.id===item.url)
  const parent=entry?.parent||await upload(await (await fetch(img(item.url))).blob())
  const pic=await load('/media/'+parent)
  let cfg={...defaults,...entry?.cfg}
  modal(heading('Frame',id?'본문 사진':'표지')+`<div class="lab"><div><canvas aria-label="사진 편집 미리보기"></canvas></div><div>
   <label>자르기<select id="ratio"><option value="0">원본 비율</option><option value="1">1 : 1</option><option value="1.5">3 : 2</option><option value="0.8">4 : 5</option><option value="1.77778">16 : 9</option></select></label>
   ${[['zoom','확대',100,300],['x','가로 위치',0,100],['y','세로 위치',0,100],['light','밝기',30,180],['contrast','대비',30,180]].map(([k,label,min,max])=>`<label>${label}<input type="range" id="${k}" min="${min}" max="${max}"></label>`).join('')}
   ${btn('rotate','90° 회전')+btn('flip','좌우 반전')+btn('mono','흑백')+btn('reset','원본 초기화')}
   <label>대체텍스트<input maxlength="400" id="alt" value="${esc(item.alt)}"></label>
   ${id?'<label>캡션<input maxlength="400" id="caption" value="'+esc(item.caption)+'"></label>':''}
   <button id="apply" class="primary">적용</button> ${btn('cancel','취소')}</div></div>`)
  function update(){
   for(const k of ['x','y','zoom','ratio','light','contrast']){
    const input=$('#'+k);input.value=cfg[k]
    input.oninput=()=>{cfg[k]=k==='ratio'?input.value:+input.value;draw($('canvas'),pic,cfg,780)}
   }
   for(const k of ['flip','mono']){
    $('#'+k).setAttribute('aria-pressed',cfg[k]);$('#'+k).onclick=()=>{cfg[k]=!cfg[k];update()}
   }
   draw($('canvas'),pic,cfg,780)
  }
  update()
  $('#rotate').onclick=()=>{cfg.angle=(cfg.angle+90)%360;update()}
  $('#reset').onclick=()=>{cfg={...defaults};update()}
  $('#cancel').onclick=()=>d.close()
  $('#apply').onclick=()=>task(async()=>{
   const url=await variant(parent,pic,cfg)
   if(!d.open||!f.isConnected)return
   const alt=$('#alt').value
   if(id)pics={...pics,[id]:{url,alt,caption:$('#caption').value}}
   else{cover=url;el.coverAlt.value=alt}
   d.close();record()
  })
 })}
 paint()
 f.onsubmit=e=>{
  e.preventDefault()
  if(el.rich.checked && t.value.split('\n').some(l=>l.startsWith('!photo:')&&(!/^!photo:[a-z0-9]{12}$/.test(l)||!Object.hasOwn(pics,l.slice(7)))))return alert('사진 표시 줄이 바뀌었습니다. 실행 취소하거나 해당 줄을 지운 후 보관함에서 다시 넣으세요.')
  const used=t.value.match(/^!photo:[a-z0-9]{12}$/gm)||[]
  if(el.rich.checked&&new Set(used).size!==used.length)return alert('같은 사진 표시가 중복됩니다. 보관함에서 다시 선택하세요.')
  const action=e.submitter?.value||'draft',x={...data(),action}
  if(action==='preview'){modal(read(x,true));return}
  if(action==='withdraw'&&!confirm('현재 내용을 초안으로 남기고 게시를 취소할까요?'))return
  task(async()=>{
   if(action==='withdraw'){const draft=await api('save',{...x,action:'draft'});x.revision=p.revision=draft.revision}
   const saved=await api('save',x)
   if(!f.isConnected)return
   dirty=false
   if(action==='publish')location.hash='/post/'+saved.id
   else if(action==='withdraw')location.hash='/desk'
   else{Object.assign(p,saved);current='#/write/'+p.id;history.replaceState(null,'',current);out.textContent='초안 저장 완료'}
  })
 }
}


onhashchange=route
route()
