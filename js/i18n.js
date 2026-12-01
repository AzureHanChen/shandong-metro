'use strict';
// Display-only localization: model strings, save files, IDs and editable values remain canonical.
(function(CM){
  const hasHan=s=>/\p{Script=Han}/u.test(s),cache=new Map(),sources=new WeakMap(),attrs=new WeakMap(),listeners=new Set();
  let language='zh-CN',initialLanguage='zh-CN',traditional=null,traditionalLoad=null,switchId=0;
  try{
    const settings=JSON.parse(localStorage.getItem('cm1.settings')||'null');
    if(settings?.language==='zh-TW')initialLanguage='zh-TW';
  }catch(e){/* settings unavailable */}
  const twControls=new Map([
    ['设置','設定'], ['设置分类','設定分類'], ['恢复默认','恢復預設'], ['全屏','全螢幕'],
    ['搜索车站','搜尋車站'], ['搜索车站、线路、道路、区域','搜尋車站、線路、道路、區域'],
    ['已保存','已儲存'], ['保存中…','儲存中…'], ['移动车站','移動車站'],
    ['载入后会舍弃未保存的进度和未确认的建设草案。','載入後會捨棄未儲存的進度和未確認的建設草案。'],
  ]);
  // 东京地铁繁中线网与小田急站名使用「台」，并保留运营方地名拼写。
  const twStationNames = {
    tk: [
      [/地下鐵赤[冢塚]/g, '地鐵赤塚'], [/地下鐵成增/g, '地鐵成增'],
      [/(冰川|平和|白金|五月)臺/g, '$1台'], [/雜司之谷/g, '雜司谷'],
    ],
  };
  function sanitize(s){return s.replace(/笕桥机场(?:[（(]军用[）)])?/g,'城东片区').replace(/王家墩机场(?:[（(]军用[）)])?/g,'王家墩片区').replace(/军用机场[^，。；\n]*/g,'未开发用地');}
  function text(value){
    if(typeof value!=='string'||!hasHan(value))return value;
    const twNames = language==='zh-TW' && twStationNames[CM.mapId];
    const key=twNames?CM.mapId+'\0'+value:value;let result=cache.get(key);if(result!==undefined)return result;
    // Paths and URLs are data. Preserve them byte-for-byte, including Chinese directory names.
    const protectedParts=[];
    const source=sanitize(value.replace(/(?:[A-Za-z]:[\\/]|\\\\)[^\r\n<>"|]*|https?:\/\/[^\s<>"）)]+/g,p=>{const token='\uE000'+protectedParts.length+'\uE001';protectedParts.push(p);return token;}));
    const restore=s=>s.replace(/\uE000(\d+)\uE001/g,(_,i)=>protectedParts[+i]);
    if(language==='zh-CN'||!hasHan(source))return restore(source);
    if(!traditional)traditional=window.OpenCC.Converter({from:'cn',to:'tw'});
    result=twControls.get(source)||traditional(traditional(source)).replace(/([多這那幾某每各一二兩三四五六七八九十百千萬\d]\s*)箇/g,'$1個');
    if(twNames) for(const [pattern,name] of twNames) result=result.replace(pattern,name);
    result=restore(result);
    if(cache.size>12000)cache.delete(cache.keys().next().value);cache.set(key,result);return result;
  }
  function excluded(el){return !el||!!el.closest('script,style,textarea,input,pre,code,[contenteditable="true"],[data-no-i18n]');}
  function node(n){
    if(n.nodeType!==3||excluded(n.parentElement))return;const current=n.nodeValue,old=sources.get(n),source=old&&old.last===current?old.source:current,last=text(source);
    if(last!==current)n.nodeValue=last;sources.set(n,{source,last});
  }
  const attrKeys=['title','aria-label','placeholder','data-tip','alt'];
  function element(el){
    if(el.closest('script,style,pre,code,[data-no-i18n]'))return;let rec=attrs.get(el);if(!rec){rec=new Map();attrs.set(el,rec);}for(const key of attrKeys){if(!el.hasAttribute(key))continue;const current=el.getAttribute(key),old=rec.get(key),source=old&&old.last===current?old.source:current,last=text(source);if(last!==current)el.setAttribute(key,last);rec.set(key,{source,last});}
  }
  function localize(root){
    if(!root)return;if(root.nodeType===3){node(root);return;}if(root.nodeType===1)element(root);
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);for(let n=walker.nextNode();n;n=walker.nextNode()){if(n.nodeType===3)node(n);else element(n);}
  }
  function invalidate(){
    const R=CM.R;if(R){R.clearImages();R.dropThemeStash();R.textWidths.clear();R._rk=null;R.labelImage=null;R.overview=null;R.overviewStale=true;R.heatKey='';}
    const ui=CM.ui;
    if(ui){
      if(ui.g()){ui._ecoT=null;ui.updateTop();ui.rerenderPage();}
      else if(ui.opsApp)ui.opsApp.refresh();
      ui.layoutHud();
      if(ui.voApp)ui.voApp.refresh();
    }
    if(CM.Stats&&CM.Stats.isOpen())CM.Stats.redraw();if(CM.NetMap)CM.NetMap.refresh(true);
  }
  function activate(next){
    language=next;cache.clear();
    if(typeof document==='undefined')return;
    document.documentElement.lang=language;
    localize(document.body);document.title=text('城市与地铁 · 山东专题版');invalidate();for(const f of listeners)f(language);
  }
  function loadTraditional(){
    if(!traditionalLoad){
      traditionalLoad=new Promise((resolve,reject)=>{
        const asset=document.querySelector('[data-language-asset="zh-TW"]');
        if(!asset){reject(new Error('找不到繁体中文资源'));return;}
        const script=document.createElement('script');
        script.src=asset.src;
        script.onload=resolve;
        script.onerror=()=>{script.remove();reject(new Error('繁体中文资源加载失败'));};
        document.head.appendChild(script);
      }).catch(error=>{
        traditionalLoad=null;
        throw error;
      });
    }
    return traditionalLoad;
  }
  function apply(next){
    if(next!=='zh-TW')next='zh-CN';
    const id=++switchId;
    if(next==='zh-CN'||window.OpenCC||typeof document==='undefined'){
      activate(next);
      return;
    }
    return loadTraditional().then(()=>{
      if(id===switchId)activate(next);
    }).catch(error=>console.warn(error.message));
  }
  CM.I18n={text,get:()=>language,apply,localize,search:s=>(String(s)+' '+text(String(s))).toLowerCase(),on(fn){listeners.add(fn);return()=>listeners.delete(fn);}};
  if(typeof document==='undefined')return;
  // Translate newly constructed controls before callers measure or attach them.
  const h=CM.U.h;CM.U.h=function(){const el=h.apply(this,arguments);localize(el);return el;};
  const prototypes=[window.CanvasRenderingContext2D&&window.CanvasRenderingContext2D.prototype,window.OffscreenCanvasRenderingContext2D&&window.OffscreenCanvasRenderingContext2D.prototype];
  for(const proto of prototypes)if(proto)for(const key of ['fillText','strokeText','measureText']){const base=proto[key];proto[key]=function(value){const args=Array.from(arguments);args[0]=value==null?'':text(String(value));return base.apply(this,args);};}
  // Observe changed nodes only; source text is retained so switching back never translates a translation.
  const observer=new MutationObserver(records=>{observer.disconnect();for(const r of records){if(r.type==='characterData')node(r.target);else if(r.type==='attributes')element(r.target);else for(const n of r.addedNodes)localize(n);}observe();});
  function observe(){observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrKeys});}
  apply(initialLanguage);observe();
})(window.CM);
