(()=>{'use strict';
  let ui={};try{ui=JSON.parse(document.getElementById('wmou-front-i18n')?.textContent||'{}');}catch(e){}
  const tr=(key,fallback)=>typeof ui[key]==='string'?ui[key]:fallback;
  // Progressive enhancement: without JS the mobile navigation stays visible.
  if(document.body)document.body.classList.add('wmou-js');
  // Keep the platform-owned module links untouched; avoid a full-document scan.
  // The native Z-BlogPHP SearchPanel can use <label><input name="q"></label>
  // plus <input type="submit">. Keep these nodes *in place* to preserve
  // labels, plugin handlers, fields, and original form semantics. The CSS
  // styles the unmodified HTML even if this script fails or is cached.
  document.querySelectorAll('.wmou-module[data-module="searchpanel"] form, .wmou-module#divSearchPanel form, form.search-inline').forEach(form=>{
    const field=form.querySelector('input[name="q"],input[type="search"],input#edtSearch');
    if(!field)return;
    form.classList.add('wmou-search-form');
    form.setAttribute('role','search');
    if(!field.getAttribute('placeholder')||/[\u3400-\u9fff]/.test(field.getAttribute('placeholder'))||['Search articles or keywords','Search this site','Search article titles or content'].includes(field.getAttribute('placeholder')))field.setAttribute('placeholder',tr('search_articles_keywords','Search articles or keywords'));
    if(!field.getAttribute('aria-label')||/[\u3400-\u9fff]/.test(field.getAttribute('aria-label')))field.setAttribute('aria-label',tr('enter_keywords','Enter keywords'));
    const submit=form.querySelector('button[type="submit"],input[type="submit"],button:not([type])');
    if(submit){
      submit.setAttribute('title',tr('search_articles','Search articles'));
      submit.setAttribute('aria-label',tr('submit_search','Submit search'));
      if(submit.tagName==='INPUT' && /[\u3400-\u9fff]/.test(submit.value))submit.value=tr('search','Search');
    }
  });
  // Mobile sidebar hiding is handled by the critical CSS (avoids JS layout writes).
  // Make the clean blog entry clickable without intercepting its real nested links.
  document.querySelectorAll('.article-card[data-wmou-card-url]').forEach(card=>{
    const go=()=>{const url=card.getAttribute('data-wmou-card-url');if(url){location.assign(url);}};
    card.addEventListener('click',event=>{
      if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
      if(event.target.closest('a,button,input,textarea,select,[contenteditable],summary'))return;
      go();
    });
    card.addEventListener('keydown',event=>{
      if(event.target!==card)return;
      if(event.key==='Enter'){event.preventDefault();go();}
    });
  });
  const button=document.querySelector('[data-mobile-toggle]');
  const menu=document.querySelector('[data-mobile-nav]');
  if(button&&menu){
    const close=()=>{button.setAttribute('aria-expanded','false');button.setAttribute('aria-label',tr('open_nav_menu','Open navigation menu'));button.setAttribute('title',tr('open_nav_menu','Open navigation menu'));menu.classList.remove('is-open');};
    button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?tr('close_nav_menu','Close navigation menu'):tr('open_nav_menu','Open navigation menu'));button.setAttribute('title',open?tr('close_nav_menu','Close navigation menu'):tr('open_nav_menu','Open navigation menu'));menu.classList.toggle('is-open',open);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
    menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  }
  document.querySelectorAll('[data-copy-link]').forEach(copy=>copy.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(location.href);copy.textContent=tr('link_copied','Link copied');}
    catch(e){copy.textContent=tr('copy_failed','Copy failed');}
    window.setTimeout(()=>{copy.textContent=tr('copy_link','Copy link');},2200);
  }));
  const tocLinks=[...document.querySelectorAll('.reading-toc-nav .toc-list a,.mobile-toc .toc-list a')];
  if(tocLinks.length&&'IntersectionObserver' in window){
    const linkTargets=[];const byId=new Map();
    for(const a of tocLinks){
      let url;try{url=new URL(a.getAttribute('href')||'',location.href);}catch(e){continue;}
      if(url.origin!==location.origin||url.pathname!==location.pathname||!url.hash)continue;
      let id='';try{id=decodeURIComponent(url.hash.slice(1));}catch(e){id=url.hash.slice(1);}
      const node=document.getElementById(id);if(!node)continue;
      linkTargets.push({a,node,id});if(!byId.has(id))byId.set(id,[]);byId.get(id).push(a);
    }
    const nodes=[...new Set(linkTargets.map(x=>x.node))];
    if(nodes.length){
      let pending=false,lastActive='';
      const update=()=>{
        if(pending)return;pending=true;
        requestAnimationFrame(()=>{
          pending=false;let active=nodes[0];
          for(const node of nodes){if(node.getBoundingClientRect().top<120)active=node;else break;}
          if(!active||active.id===lastActive)return;lastActive=active.id;
          for(const [id,anchors] of byId){const yes=id===active.id;for(const a of anchors){a.classList.toggle('is-active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}}
        });
      };
      const observer=new IntersectionObserver(update,{rootMargin:'-110px 0px -60% 0px',threshold:0});
      nodes.forEach(node=>observer.observe(node));update();
    }
  }
})();

function shardMayMatch(shard,query){if(!shard.grams||typeof atob!=='function'||typeof TextEncoder==='undefined')return true;try{const bits=atob(shard.grams);if(bits.length!==4096)return true;for(const run of (query.match(/[a-z0-9\u3400-\u9fff]{3,}/g)||[])){for(let i=2;i<run.length;i++){let h=0;for(const b of new TextEncoder().encode(run.slice(i-2,i+1)))h=(h*31+b)&32767;if(!(bits.charCodeAt(h>>3)&(1<<(h&7))))return false;}}return true;}catch{return true;}}
'use strict';
const toggle=document.querySelector('.nav-toggle'),nav=document.querySelector('.nav');
toggle?.addEventListener('click',()=>{const on=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(on));});
const topButton=document.querySelector('.back-top');if(topButton){const updateTop=()=>{topButton.hidden=window.scrollY<400;};window.addEventListener('scroll',updateTop,{passive:true});updateTop();topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));}
const q=document.querySelector('#search');if(q){const base=document.querySelector('meta[name="wang-site-base"]')?.content||new URL('../',location.href).href;const searchUrl=f=>new URL('search/'+f,base).href;const r=document.querySelector('#results');q.value=new URLSearchParams(location.search).get('q')||'';let pending=null,timer,sequence=0,worker=null,controller=null;const cache=new Map();function load(){if(!pending)pending=fetch(searchUrl('index.json'),{cache:'no-cache'}).then(x=>{if(!x.ok)throw Error();return x.json()}).catch(e=>{pending=null;throw e;});return pending;}function matches(i,v){return [i.title,i.description,i.category,i.tags,i.body].join(' ').toLowerCase().includes(v);}function show(id,items){if(id!==sequence)return;r.replaceChildren();const frag=document.createDocumentFragment();let count=0;for(const i of items){if(typeof i.path!=='string'||! /^(?:[a-z0-9][a-z0-9-]{0,119}\/){0,4}[a-z0-9][a-z0-9-]{0,119}\.html$/.test(i.path))continue;const a=document.createElement('a');a.href=new URL(i.path,base).href;a.title=i.title;a.textContent=i.title;frag.append(a);if(++count>=100)break;}if(!count)r.textContent='No matching results';else r.append(frag);}function fail(id){if(id===sequence)r.textContent='Search index unavailable. Open this site over HTTP(S).';}async function scan(m,v,id,signal){const found=[];for(const shard of m.shards){if(id!==sequence||signal.aborted)return;if(!/^part-[a-f0-9]{24}\.json$/.test(shard.file))throw Error();if(!shardMayMatch(shard,v))continue;let rows=cache.get(shard.file);if(!rows){const x=await fetch(searchUrl(shard.file),{signal});if(!x.ok)throw Error();rows=await x.json();}cache.delete(shard.file);cache.set(shard.file,rows);while(cache.size>4)cache.delete(cache.keys().next().value);for(const i of rows){if(matches(i,v))found.push(i);if(found.length>=100)break;}if(found.length>=100)break;await new Promise(resolve=>setTimeout(resolve,0));}show(id,found);}async function update(){const id=++sequence,v=q.value.toLowerCase().trim();controller?.abort();controller=new AbortController();const signal=controller.signal;r.replaceChildren();if(!v){r.textContent='Enter a keyword';return;}r.textContent='Searching…';try{const m=await load();if(id!==sequence)return;if(Array.isArray(m)){show(id,m.filter(i=>matches(i,v)).slice(0,100));return;}if(m.mode!=='sharded'||!Array.isArray(m.shards))throw Error();if(typeof Worker!=='undefined'&&/^worker-[a-f0-9]{24}\.js$/.test(m.worker)){try{if(!worker)worker=new Worker(searchUrl(m.worker));worker.onmessage=({data})=>{if(data.seq!==id)return;if(data.error)scan(m,v,id,signal).catch(()=>fail(id));else show(id,data.found);};worker.onerror=()=>{worker?.terminate();worker=null;scan(m,v,id,signal).catch(()=>fail(id));};worker.postMessage({seq:id,manifest:m,query:v});return;}catch{worker=null;}}await scan(m,v,id,signal);}catch{fail(id);}}q.addEventListener('input',()=>{sequence++;controller?.abort();worker?.postMessage({cancel:true});clearTimeout(timer);timer=setTimeout(update,160);});update();}

// Static moments: native accessible lightbox; links remain usable without JS.
if(document.body.classList.contains('cms-moments')&&typeof HTMLDialogElement!=='undefined'&&typeof HTMLDialogElement.prototype.showModal==='function'){
 const dialog=document.createElement('dialog');dialog.className='cms-image-dialog';dialog.setAttribute('aria-label','Image preview');
 let images=[],current=0;const img=document.createElement('img'),close=document.createElement('button'),prev=document.createElement('button'),next=document.createElement('button');prev.type=next.type='button';prev.textContent='‹';next.textContent='›';prev.className='cms-prev';next.className='cms-next';prev.setAttribute('aria-label','Previous image');next.setAttribute('aria-label','Next image');function show(){const a=images[current];if(!a)return;img.src=a.href;img.alt=a.querySelector('img')?.alt||'Image';prev.hidden=next.hidden=images.length<2;}function move(delta){current=(current+delta+images.length)%images.length;show();}prev.onclick=()=>move(-1);next.onclick=()=>move(1);dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);});close.type='button';close.textContent='×';close.setAttribute('aria-label','Close image preview');dialog.append(close,img,prev,next);document.body.append(dialog);
 close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 document.addEventListener('click',e=>{const a=e.target.closest('a[data-static-image]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();images=Array.from(a.closest('.wx-images')?.querySelectorAll('[data-static-image]')||[a]);current=images.indexOf(a);show();dialog.showModal();});
}

// Original Moments "load more" interaction with crawlable static pagination fallback.
// No dynamic backend required; relative links are rebased to the fetched document.
if(document.body.classList.contains('cms-moments')){
 const more=document.querySelector('.wx-load-wrap > a.wx-load-more'),feed=document.getElementById('wxFeed');
 if(more&&feed&&location.protocol.match(/^https?:$/)){
  let busy=false;const seen=new Set(Array.from(feed.querySelectorAll('article.wx-post[id]'),a=>a.id));
  more.addEventListener('click',async e=>{
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const target=new URL(more.href,location.href);if(target.origin!==location.origin)return;
   e.preventDefault();if(busy)return;busy=true;more.setAttribute('aria-busy','true');more.textContent='Loading…';
   try{
    const response=await fetch(target.href,{credentials:'same-origin'});if(!response.ok||new URL(response.url).origin!==location.origin)throw Error('Unable to load');
    const doc=new DOMParser().parseFromString(await response.text(),'text/html');const incoming=doc.querySelector('#wxFeed');if(!incoming)throw Error('Missing post list');
    const fragment=document.createDocumentFragment();let count=0;
    for(const post of incoming.querySelectorAll('article.wx-post[id]')){
     if(seen.has(post.id))continue;const node=document.importNode(post,true);
     for(const el of node.querySelectorAll('[href],[src],[poster],[srcset]')){
      for(const attr of ['href','src','poster']){const value=el.getAttribute(attr);if(value&&!value.startsWith('#')&&!/^[a-z][a-z0-9+.-]*:/i.test(value))el.setAttribute(attr,new URL(value,response.url).href);}
      const srcset=el.getAttribute('srcset');if(srcset&&!srcset.includes('data:'))el.setAttribute('srcset',srcset.split(',').map(item=>{const parts=item.trim().split(/\s+/);if(parts[0])parts[0]=new URL(parts[0],response.url).href;return parts.join(' ');}).join(', '));
     }
     seen.add(node.id);fragment.append(node);count++;
    }
    if(!count)throw Error('No new posts');feed.append(fragment);
    // Code assets are loaded only if the newly appended static page contains code.
    if(incoming.querySelector('pre,code')){
     for(const [kind,tag,attr,ext] of [['css','link','href','css'],['js','script','src','js']]){
      const source=doc.querySelector(tag+'[data-wang-code="'+kind+'"]');if(!source||document.querySelector(tag+'[data-wang-code="'+kind+'"]'))continue;
      const url=new URL(source.getAttribute(attr),response.url);if(url.origin!==location.origin||!new RegExp('/assets/code\\.[a-f0-9]{16}\\.'+ext+'$').test(url.pathname))continue;
      const asset=document.createElement(tag);asset.dataset.wangCode=kind;asset.setAttribute(attr,url.href);if(kind==='css')asset.rel='stylesheet';asset.addEventListener('error',()=>asset.remove());document.head.append(asset);
     }
     window.WangCode?.scan(feed);
    }
    const next=doc.querySelector('.cms-pagination [aria-current="page"] + a');
    if(next&&new URL(next.getAttribute('href'),response.url).origin===location.origin){more.href=new URL(next.getAttribute('href'),response.url).href;more.textContent='Load more';}
    else{const end=document.createElement('span');end.className='wx-load-end';end.textContent='All posts loaded';more.replaceWith(end);}
   }catch(_){location.assign(target.href);}
   finally{busy=false;more.removeAttribute('aria-busy');}
  });
 }
}

/* Optional count display: list snapshots; detail uses one small response, JSON fallback. */
(()=>{const meta=n=>document.querySelector('meta[name="wang-views-'+n+'"]')?.content;const source=meta('json'),api=meta('api'),site=meta('site');if(!source||!document.querySelector('[data-views-key]'))return;
 const counts=Object.create(null);let loading=null,loaded=false,sent=false;const show=()=>document.querySelectorAll('[data-views-key]').forEach(el=>{const n=counts[el.dataset.viewsKey];if(Number.isSafeInteger(n)&&n>=0){const text=n+(n===1?' view':' views');if(el.textContent!==text)el.textContent=text;el.hidden=false;}});
 const snapshot=()=>{if(!loading)loading=fetch(source,{credentials:'omit',cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(v=>{for(const [k,n] of Object.entries(v.counts||{}))if(Number.isSafeInteger(n)&&n>=0)counts[k]=Math.max(counts[k]||0,n);loaded=true;show();}).catch(()=>{loading=null;});return loading;};
 const el=document.querySelector('[data-views-count-page]');const report=()=>{if(sent||document.visibilityState!=='visible')return;sent=true;const opts={method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({site,key:el.dataset.viewsKey}),keepalive:true};if(typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function')opts.signal=AbortSignal.timeout(4000);fetch(api,opts).then(r=>{if(!r.ok)throw Error();return r.json();}).then(v=>{if(!Number.isSafeInteger(v.count)||v.count<0)throw Error();counts[el.dataset.viewsKey]=Math.max(counts[el.dataset.viewsKey]||0,v.count);show();if(document.querySelectorAll('[data-views-key]').length>1)snapshot();}).catch(snapshot);};
 if(el&&api&&site&&navigator.doNotTrack!=='1'&&navigator.globalPrivacyControl!==true){if(document.visibilityState!=='visible')snapshot();report();document.addEventListener('visibilitychange',report);}else if(typeof requestIdleCallback==='function')requestIdleCallback(snapshot,{timeout:1000});else setTimeout(snapshot,0);
 const feed=document.getElementById('wxFeed');if(feed&&typeof MutationObserver!=='undefined')new MutationObserver(records=>{if(loaded&&records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&n.matches?.('.wx-post,.post-grid'))))show();}).observe(feed,{childList:true,subtree:true});})();
