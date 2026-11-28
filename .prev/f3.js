/* ============================================================
   v3.2 · 3D 피트니스 피규어 엔진
   자연스러운 인체 비례 실루엣 + 그라데이션 음영 + 타깃 근육 하이라이트
   ============================================================ */
var FIG3 = (function(){
  var FLOOR = 166;
  function N(v){ return Math.round(v*10)/10; }
  function P(x,y){ return {x:x,y:y}; }
  function add(a,b){ return P(a.x+b.x,a.y+b.y); }
  function sub(a,b){ return P(a.x-b.x,a.y-b.y); }
  function mul(a,k){ return P(a.x*k,a.y*k); }
  function len(a){ return Math.sqrt(a.x*a.x+a.y*a.y)||1; }
  function un(a){ var l=len(a); return P(a.x/l,a.y/l); }
  function pv(a){ return P(-a.y,a.x); }
  function xy(p){ return N(p.x)+' '+N(p.y); }
  function pol(p,d,l){ var r=d*Math.PI/180; return P(p.x+Math.cos(r)*l,p.y+Math.sin(r)*l); }
  function deg(a){ return Math.atan2(a.y,a.x)*180/Math.PI; }

  var BODY='url(#f3Body)', FAR='url(#f3Far)', EQ='url(#f3Eq)', EQ2='url(#f3Eq2)';

  /* 둥근 사다리꼴(테이퍼 캡슐) — 팔다리 볼륨 */
  function cap(p0,r0,p1,r1,fill){
    var d=un(sub(p1,p0)), m=pv(d);
    var a0=add(p0,mul(m,r0)), a1=add(p1,mul(m,r1)), b1=add(p1,mul(m,-r1)), b0=add(p0,mul(m,-r0));
    return '<path d="M'+xy(a0)+'L'+xy(a1)+'A'+N(r1)+' '+N(r1)+' 0 0 0 '+xy(b1)+
      'L'+xy(b0)+'A'+N(r0)+' '+N(r0)+' 0 0 0 '+xy(a0)+'Z" fill="'+fill+'"/>';
  }
  function limbs(chain,radii,fill){
    var s='';
    for(var i=0;i<chain.length-1;i++) s+=cap(chain[i],radii[i],chain[i+1],radii[i+1],fill);
    return s;
  }
  function circle(p,r,fill){ return '<circle cx="'+N(p.x)+'" cy="'+N(p.y)+'" r="'+N(r)+'" fill="'+fill+'"/>'; }

  /* 몸통 — 승모근 → 견갑 → 허리 → 골반 실루엣 */
  function torso(chest,pelvis,sw,ww,hw,fill){
    var u=un(sub(pelvis,chest)), m=pv(u), L=len(sub(pelvis,chest));
    function q(t,w){ return add(add(chest,mul(u,L*t)),mul(m,w)); }
    var sL=q(0,sw), sR=q(0,-sw), aL=q(0.24,sw*0.9), aR=q(0.24,-sw*0.9),
        wL=q(0.58,ww), wR=q(0.58,-ww), hL=q(1,hw), hR=q(1,-hw),
        nk=add(chest,mul(u,-L*0.2)), nL=add(nk,mul(m,sw*0.34)), nR=add(nk,mul(m,-sw*0.34));
    var d='M'+xy(sL)+
      'C'+xy(add(sL,mul(u,L*0.16)))+' '+xy(add(aL,mul(m,-1.5)))+' '+xy(aL)+
      'C'+xy(add(aL,mul(u,L*0.16)))+' '+xy(add(wL,mul(u,-L*0.06)))+' '+xy(wL)+
      'C'+xy(add(wL,mul(u,L*0.12)))+' '+xy(add(hL,mul(m,-1)))+' '+xy(hL)+
      'L'+xy(hR)+
      'C'+xy(add(hR,mul(m,1)))+' '+xy(add(wR,mul(u,-L*0.12)))+' '+xy(wR)+
      'C'+xy(add(wR,mul(u,L*0.06)))+' '+xy(add(aR,mul(u,-L*0.16)))+' '+xy(aR)+
      'C'+xy(add(aR,mul(m,1.5)))+' '+xy(add(sR,mul(u,-L*0.16)))+' '+xy(sR)+
      'C'+xy(add(sR,mul(u,-L*0.1)))+' '+xy(add(nR,mul(u,2)))+' '+xy(nk)+
      'C'+xy(add(nL,mul(u,2)))+' '+xy(add(sL,mul(u,-L*0.1)))+' '+xy(sL)+'Z';
    return '<path d="'+d+'" fill="'+fill+'"/>';
  }

  function head(neck,p,rx,ry,rot,fill){
    var s=cap(neck,6.1,p,7.0,fill);
    s+='<g transform="translate('+xy(p)+') rotate('+N(rot||0)+')">'+
       '<ellipse rx="'+N(rx)+'" ry="'+N(ry)+'" fill="'+fill+'"/>'+
       '<ellipse cx="'+N(-rx*0.22)+'" cy="'+N(-ry*0.26)+'" rx="'+N(rx*0.55)+'" ry="'+N(ry*0.5)+'" fill="url(#f3Hi)" opacity=".5"/></g>';
    return s;
  }

  /* 근육 하이라이트 */
  function muscle(pz){
    var c=pz.chest, pv0=pz.pelvis, u=un(sub(pv0,c)), m=pv(u), L=len(sub(pv0,c));
    function q(t,w){ return add(add(c,mul(u,L*t)),mul(m,w)); }
    var md=deg(m), s='', t=pz.mu;
    function blob(pt,rx,ry,rot){
      return '<g transform="translate('+xy(pt)+') rotate('+N(rot)+')">'+
        '<ellipse rx="'+N(rx*1.55)+'" ry="'+N(ry*1.6)+'" fill="url(#f3Glow)"/>'+
        '<ellipse rx="'+N(rx)+'" ry="'+N(ry)+'" fill="url(#f3Mu)"/></g>';
    }
    function seg(a,b,r){
      return cap(a,r*2.2,b,r*2.2,'var(--f3mu-soft)')+cap(a,r,b,r,'url(#f3Mu)');
    }
    if(t==='chest'){ s+=blob(q(0.26,7.6),9.4,6.6,md)+blob(q(0.26,-7.6),9.4,6.6,md); }
    else if(t==='back'){ s+=blob(q(0.36,9.6),7.2,11.5,md)+blob(q(0.36,-9.6),7.2,11.5,md); }
    else if(t==='shoulder'){
      s+=blob(pz.armN[0],7.4,7.4,0);
      if(pz.armF) s+=blob(pz.armF[0],6.6,6.6,0);
    }
    else if(t==='arms'){ s+=seg(pz.armN[0],pz.armN[1],5.4); if(pz.armF) s+=seg(pz.armF[0],pz.armF[1],4.6); }
    else if(t==='legs'){
      s+=seg(pz.legN[0],pz.legN[1],7.4);
      if(pz.legF) s+=seg(pz.legF[0],pz.legF[1],6.6);
    }
    else if(t==='core'){ s+=blob(q(0.62,0),9.6,11.5,md); }
    return s;
  }

  function build(pz){
    var s='<svg class="f3" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">';
    var sh=pz.sh||[160,169,74,5];
    s+='<ellipse cx="'+sh[0]+'" cy="'+sh[1]+'" rx="'+sh[2]+'" ry="'+sh[3]+'" fill="url(#f3Shad)"/>';
    s+=pz.gb||'';
    if(pz.armF) s+=limbs(pz.armF,[7.0,5.4,3.6],FAR);
    if(pz.legF) s+=limbs(pz.legF,[9.6,7.0,4.4,3.4],FAR);
    var sw=pz.sw||16.5, ww=pz.ww||10, hw=pz.hw||12.4;
    s+=torso(P(pz.chest[0],pz.chest[1]),P(pz.pelvis[0],pz.pelvis[1]),sw,ww,hw,BODY);
    s+=cap(P(pz.pelvis[0],pz.pelvis[1]),hw*0.98,add(P(pz.pelvis[0],pz.pelvis[1]),mul(un(sub(P(pz.pelvis[0],pz.pelvis[1]),P(pz.chest[0],pz.chest[1]))),2)),hw*0.9,BODY);
    if(pz.armN) s+=limbs(pz.armN,[7.8,6.0,4.0],BODY)+circle(P(pz.armN[2][0],pz.armN[2][1]),4.6,BODY);
    if(pz.legN) s+=limbs(pz.legN,[11,7.4,4.8,3.8],BODY);
    var nk=pz.neck?P(pz.neck[0],pz.neck[1]):add(P(pz.chest[0],pz.chest[1]),mul(un(sub(P(pz.chest[0],pz.chest[1]),P(pz.pelvis[0],pz.pelvis[1]))),7));
    s+=head(nk,P(pz.head[0],pz.head[1]),(pz.hr&&pz.hr[0])||9.6,(pz.hr&&pz.hr[1])||10.8,pz.hrot||0,BODY);
    s+=muscle(pz);
    s+=pz.gf||'';
    s+='</svg>';
    return s;
  }

  /* ── 기구 ─────────────────────────────────────────── */
  var G = {
    bar: function(x1,y1,x2,y2,w){
      return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+EQ+'" stroke-width="'+N(w||3.2)+'" stroke-linecap="round" fill="none"/>'+
        '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="url(#f3Hi)" stroke-width="0.9" stroke-linecap="round" fill="none" opacity=".65"/>';
    },
    plate: function(cx,cy,rot,h,w2){
      w2=w2||8.5;
      return '<g transform="translate('+cx+' '+cy+') rotate('+N(rot||0)+')">'+
        '<rect x="'+N(-w2/2)+'" y="'+N(-h/2)+'" width="'+N(w2)+'" height="'+N(h)+'" rx="'+N(w2*0.42)+'" fill="'+EQ2+'"/>'+
        '<rect x="'+N(-w2/2+1.6)+'" y="'+N(-h/2+3)+'" width="'+N(w2*0.34)+'" height="'+N(h-6)+'" rx="'+N(w2*0.2)+'" fill="url(#f3Hi)" opacity=".55"/></g>';
    },
    db: function(cx,cy,rot){
      return '<g transform="translate('+cx+' '+cy+') rotate('+N(rot||0)+')">'+
        '<rect x="-8.5" y="-2.1" width="17" height="4.2" rx="2.1" fill="'+EQ+'"/>'+
        '<rect x="-12" y="-5.4" width="4.6" height="10.8" rx="2.2" fill="'+EQ2+'"/>'+
        '<rect x="7.4" y="-5.4" width="4.6" height="10.8" rx="2.2" fill="'+EQ2+'"/>'+
        '<rect x="-11" y="-4" width="1.8" height="8" rx="0.9" fill="url(#f3Hi)" opacity=".7"/>'+
        '<rect x="8.4" y="-4" width="1.8" height="8" rx="0.9" fill="url(#f3Hi)" opacity=".7"/></g>';
    },
    bench: function(x1,y1,x2,y2,w){
      return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+EQ+'" stroke-width="'+N(w||13)+'" stroke-linecap="round" fill="none"/>'+
        '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="url(#f3Hi)" stroke-width="'+N((w||13)*0.3)+'" stroke-linecap="round" fill="none" opacity=".45" transform="translate(0 -2.4)"/>';
    },
    post: function(x,y1,y2,w){ return '<path d="M'+x+' '+y1+'V'+y2+'" stroke="'+EQ2+'" stroke-width="'+N(w||5)+'" stroke-linecap="round" fill="none"/>'; },
    cable: function(x1,y1,x2,y2){ return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="var(--f3cab)" stroke-width="1.7" stroke-linecap="round" fill="none"/>'; },
    pulley: function(cx,cy,r){ r=r||5; return circle(P(cx,cy),r,EQ2)+circle(P(cx,cy),r*0.4,'var(--f3hole)'); },
    seat: function(x1,y1,x2,y2){ return G.bench(x1,y1,x2,y2,11); },
    band: function(x1,y1,x2,y2){ return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+EQ2+'" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".8"/>'; }
  };

  return { build:build, G:G, P:P, add:add, sub:sub, mul:mul, pol:pol, un:un, pv:pv, len:len };
})();
