(()=>{
  const unitSet=new Set(['m','cm','mm','μm','µm','nm','pm','Å','Hz','kHz','MHz','GHz','THz','J','kJ','eV','K','s','ms','μs','µs','ns','W','N','kg','g','mol','M','Pa','atm','rad','deg','m/s','cm/s','W/m²','m⁻¹','cm⁻¹','s⁻¹']);
  const atom=String.raw`(?:[A-Za-z\u00C0-\u024FΑ-Ωα-ω][A-Za-z0-9\u00C0-\u024FΑ-Ωα-ω₀-₉⁰-⁹¹²³⁺⁻]*|[0-9]+(?:[.,][0-9]+)?(?:×10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)?|[ΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ])`;
  const operators=String.raw`\s*(?:=|≈|≃|≠|≤|≥|<|>|±|\+|−|-|–|—|×|÷|\/|\*|\^|→|∝)\s*`;
  const expression=new RegExp(atom+`(?:${operators}${atom})+`,'gu');
  const token=new RegExp(atom,'gu');
  const mathLike=s=>/[0-9ΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ=≈≃≠≤≥<>±+−–—×÷/^→∝]/u.test(s);
  const tail=s=>s.match(/([A-Za-zΑ-Ωα-ω\u00C0-\u024F][A-Za-z0-9Α-Ωα-ω\u00C0-\u024F₀-₉⁰-⁹¹²³⁺⁻]*|[0-9]+(?:[.,][0-9]+)?(?:×10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)?|[ΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ])$/u)?.[1]||s;
  const isolate=node=>{
    const text=node.nodeValue, spans=[];
    for(const m of text.matchAll(expression)) spans.push([m.index,m.index+m[0].length]);
    for(const m of text.matchAll(token)) spans.push([m.index,m.index+m[0].length]);
    spans.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const merged=[];
    for(const span of spans){
      const last=merged.at(-1);
      if(last&&span[0]<=last[1]) last[1]=Math.max(last[1],span[1]);
      else merged.push(span);
    }
    for(let i=0;i<merged.length-1;i++){
      const a=merged[i],b=merged[i+1],gap=text.slice(a[1],b[0]);
      if(/^\s+$/u.test(gap)){
        const left=text.slice(a[0],a[1]),right=text.slice(b[0],b[1]);
        if((mathLike(left)&&unitSet.has(tail(right)))||(unitSet.has(tail(left))&&/^[0-9ΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ]/u.test(right))){a[1]=b[1];merged.splice(i+1,1);i--;}
      }
    }
    if(!merged.length)return;
    const frag=document.createDocumentFragment();let pos=0;
    for(const [a,b] of merged){
      if(a>pos)frag.append(document.createTextNode(text.slice(pos,a)));
      const bidi=document.createElement('bdi');bidi.dir='ltr';bidi.className='auto-ltr';bidi.textContent=text.slice(a,b);frag.append(bidi);pos=b;
    }
    if(pos<text.length)frag.append(document.createTextNode(text.slice(pos)));
    node.replaceWith(frag);
  };
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){
    const p=n.parentElement;if(!p||!/[A-Za-z\u00C0-\u024FΑ-Ωα-ωΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ0-9]/u.test(n.nodeValue))return NodeFilter.FILTER_REJECT;
    if(p.closest('script,style,textarea,code,bdi,[dir="ltr"],.en,.engtitle,.formula-text,.chem,.math-inline,.auto-ltr'))return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;
  }});
  const pending=[];while(walker.nextNode())pending.push(walker.currentNode);pending.forEach(isolate);
})();
