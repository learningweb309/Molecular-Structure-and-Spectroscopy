(()=>{
  const units=new Set(['m','cm','mm','μm','µm','nm','pm','Å','Hz','kHz','MHz','GHz','THz','J','kJ','eV','K','s','ms','μs','µs','ns','W','N','kg','g','mol','M','Pa','atm','rad','deg','m/s','cm/s','W/m²','m⁻¹','cm⁻¹','s⁻¹']);
  const tail=String.raw`[0-9A-Za-zΑ-Ωα-ωÀ-ÖØ-öø-ÿ₀-₉ₐ-ₜ⁰-⁹¹²³⁺⁻′″\u0300-\u036f]*`;
  const atom=String.raw`(?:[A-Za-zΑ-Ωα-ωÀ-ÖØ-öø-ÿ]${tail}|[0-9]+[A-Za-zΑ-Ωα-ωÀ-ÖØ-öø-ÿ]${tail}|[0-9]+(?:[.,][0-9]+)?(?:[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)?(?:×10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)?|[ΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ∇∂θφ])`;
  const operators=String.raw`\s*(?:=|≈|≃|≠|≤|≥|<|>|±|\+|−|-|–|—|×|÷|\/|\*|\^|→|∝)\s*`;
  const expression=new RegExp(atom+`(?:${operators}${atom})+`,'gu');
  const token=new RegExp(atom,'gu');
  const mathLike=s=>/[0-9ΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ∇∂θφ=≈≃≠≤≥<>±+−–—×÷/^→∝]/u.test(s);
  const lastAtom=s=>s.match(/([A-Za-zΑ-Ωα-ωÀ-ÖØ-öø-ÿ][A-Za-z0-9Α-Ωα-ωÀ-ÖØ-öø-ÿ₀-₉ₐ-ₜ⁰-⁹¹²³⁺⁻′″\u0300-\u036f]*|[0-9]+[A-Za-zΑ-Ωα-ωÀ-ÖØ-öø-ÿ][A-Za-z0-9Α-Ωα-ωÀ-ÖØ-öø-ÿ₀-₉ₐ-ₜ⁰-⁹¹²³⁺⁻′″\u0300-\u036f]*|[0-9]+(?:[.,][0-9]+)?(?:[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)?(?:×10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)?|[ΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ∇∂θφ])$/u)?.[1]||s;
  const isolate=node=>{
    const text=node.nodeValue,spans=[];
    for(const m of text.matchAll(expression))spans.push([m.index,m.index+m[0].length]);
    for(const m of text.matchAll(token))spans.push([m.index,m.index+m[0].length]);
    spans.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const merged=[];
    for(const pair of spans){const last=merged[merged.length-1];if(last&&pair[0]<=last[1])last[1]=Math.max(last[1],pair[1]);else merged.push(pair)}
    for(let i=0;i<merged.length-1;i++){
      const a=merged[i],b=merged[i+1],gap=text.slice(a[1],b[0]),left=text.slice(a[0],a[1]).trim(),right=text.slice(b[0],b[1]).trim();
      const joinsUnit=/^\s+$/u.test(gap)&&units.has(lastAtom(right))&&/[0-9ΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ∇∂θφ⁰-⁹]$/u.test(left);
      const joinsFormula=!!gap&&/^[\s()[\]{},=≈≃≠≤≥<>±+−–—×÷/*^→∝]+$/u.test(gap)&&mathLike(left)&&mathLike(right);
      if(joinsUnit||joinsFormula){a[1]=b[1];merged.splice(i+1,1);i--;}
    }
    for(let i=0;i<merged.length;i++){const span=merged[i];if(span[0]>0&&'([{'.includes(text[span[0]-1]))span[0]--;if(span[1]<text.length&&')]}'.includes(text[span[1]]))span[1]++}
    const compact=[];for(const [a,b]of merged){const last=compact[compact.length-1];if(last&&a<=last[1])last[1]=Math.max(last[1],b);else compact.push([a,b])}
    if(!compact.length)return;
    const fragment=document.createDocumentFragment();let pos=0;
    for(const [a,b]of compact){if(a>pos)fragment.append(document.createTextNode(text.slice(pos,a)));const bidi=document.createElement('bdi');bidi.dir='ltr';bidi.className='auto-ltr';bidi.textContent=text.slice(a,b);fragment.append(bidi);pos=b}
    if(pos<text.length)fragment.append(document.createTextNode(text.slice(pos)));node.replaceWith(fragment);
  };
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){
    const p=n.parentElement;if(!p||!/[A-Za-z\u00C0-\u024FΑ-Ωα-ωΔδπλνμµℏħṽωψρτΦΨ∞√∫Σ∇∂θφ0-9]/u.test(n.nodeValue))return NodeFilter.FILTER_REJECT;
    if(p.closest('script,style,textarea,code,svg,bdi,[dir="ltr"],.en,.engtitle,.formula-text,.chem,.math-inline,.auto-ltr'))return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;
  }});
  const pending=[];while(walker.nextNode())pending.push(walker.currentNode);pending.forEach(isolate);
})();
