/* ============================================================
   v3.2 · 3D 피트니스 피규어 엔진
   인체 비례 실루엣 + 그라데이션 음영 + 타깃 근육 하이라이트
   ============================================================ */
var FIG3 = (function(){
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

  /* 몸통 — 승모근 → 견갑 → 허리 → 골반 */
  function torso(chest,hip,sw,ww,hw,fill){
    var u=un(sub(hip,chest)), m=pv(u), L=len(sub(hip,chest));
    function q(t,w){ return add(add(chest,mul(u,L*t)),mul(m,w)); }
    var sL=q(0,sw), sR=q(0,-sw),
        aL=q(0.22,sw*0.97), aR=q(0.22,-sw*0.97),
        wL=q(0.62,ww), wR=q(0.62,-ww),
        hL=q(1,hw), hR=q(1,-hw),
        nk=add(chest,mul(u,-L*0.13)), nL=add(nk,mul(m,sw*0.34)), nR=add(nk,mul(m,-sw*0.34));
    var d='M'+xy(nL)+
      'C'+xy(add(nL,mul(m,-sw*0.3)))+' '+xy(add(add(sL,mul(u,-L*0.04)),mul(m,sw*0.1)))+' '+xy(sL)+
      'C'+xy(add(sL,mul(u,L*0.14)))+' '+xy(add(add(aL,mul(u,-L*0.02)),mul(m,-sw*0.05)))+' '+xy(aL)+
      'C'+xy(add(aL,mul(u,L*0.22)))+' '+xy(add(wL,mul(m,-2.5)))+' '+xy(wL)+
      'C'+xy(add(wL,mul(u,L*0.18)))+' '+xy(add(hL,mul(m,-1)))+' '+xy(hL)+
      'C'+xy(add(add(hL,mul(m,-hw*0.9)),mul(u,L*0.07)))+' '+xy(add(add(hR,mul(m,hw*0.9)),mul(u,L*0.07)))+' '+xy(hR)+
      'C'+xy(add(hR,mul(u,-L*0.18)))+' '+xy(add(wR,mul(m,1)))+' '+xy(wR)+
      'C'+xy(add(wR,mul(m,2.5)))+' '+xy(add(aR,mul(u,-L*0.22)))+' '+xy(aR)+
      'C'+xy(add(add(aR,mul(u,L*0.02)),mul(m,sw*0.05)))+' '+xy(add(sR,mul(u,-L*0.14)))+' '+xy(sR)+
      'C'+xy(add(add(sR,mul(u,-L*0.04)),mul(m,-sw*0.1)))+' '+xy(add(nR,mul(m,sw*0.3)))+' '+xy(nR)+
      'C'+xy(add(nR,mul(u,-L*0.06)))+' '+xy(add(nL,mul(u,-L*0.06)))+' '+xy(nL)+'Z';
    return '<path d="'+d+'" fill="'+fill+'"/>';
  }

  function head(neck,p,rx,ry,rot,fill){
    var s=cap(neck,6.6,p,7.4,fill);
    s+='<g transform="translate('+xy(p)+') rotate('+N(rot||0)+')">'+
       '<ellipse rx="'+N(rx)+'" ry="'+N(ry)+'" fill="'+fill+'"/>'+
       '<ellipse cx="'+N(-rx*0.2)+'" cy="'+N(-ry*0.26)+'" rx="'+N(rx*0.58)+'" ry="'+N(ry*0.5)+'" fill="url(#f3Hi)" opacity=".45"/></g>';
    return s;
  }

  /* 근육 하이라이트 */
  function muscle(J,pz){
    var c=J.chest, hp=J.hip, u=un(sub(hp,c)), m=pv(u), L=len(sub(hp,c));
    function q(t,w){ return add(add(c,mul(u,L*t)),mul(m,w)); }
    var md=deg(m), s='', t=pz.mu||'chest';
    function blob(pt,rx,ry,rot){
      return '<g transform="translate('+xy(pt)+') rotate('+N(rot||0)+')">'+
        '<ellipse rx="'+N(rx*1.5)+'" ry="'+N(ry*1.55)+'" fill="url(#f3Glow)"/>'+
        '<ellipse rx="'+N(rx)+'" ry="'+N(ry)+'" fill="url(#f3Mu)"/></g>';
    }
    function seg(a,b,r){
      return cap(a,r*2.1,b,r*2.1,'var(--f3mu-soft)')+cap(a,r,b,r,'url(#f3Mu)');
    }
    if(t==='chest'){ s+=blob(q(0.24,6.4),8.4,5.8,md)+blob(q(0.24,-6.4),8.4,5.8,md); }
    else if(t==='back'){ s+=blob(q(0.30,8.6),6.2,10.5,md)+blob(q(0.30,-8.6),6.2,10.5,md); }
    else if(t==='shoulder'){
      s+=blob(J.shB,6.8,6.8,0);
      if(J.shA) s+=blob(J.shA,6.2,6.2,0);
    }
    else if(t==='arms'){ s+=seg(J.shB,J.elB,5.2); if(J.shA) s+=seg(J.shA,J.elA,4.6); }
    else if(t==='legs'){
      s+=seg(J.hipB,J.knB,7.0);
      if(J.hipA) s+=seg(J.hipA,J.knA,6.4);
    }
    else if(t==='core'){ s+=blob(q(0.58,0),8.6,10.5,md); }
    return s;
  }

  function joints(pz){
    var hip=pt(pz.hip), sd=(pz.spine==null?-90:pz.spine);
    var dir=un(pol(P(0,0),sd,1)), px=pv(dir);
    var tl=pz.tl||54;
    var chest=add(hip,mul(dir,tl));
    var shOff=(pz.shOff==null?14:pz.shOff), hipOff=(pz.hipOff==null?6.4:pz.hipOff);
    var UA=pz.ua||25, FA=pz.fa||22, TH=pz.th||36, SH=pz.sh||32, FT=pz.ft||9;
    var J={hip:hip,chest:chest,dir:dir,px:px};
    ['A','B'].forEach(function(k){
      var a=pz['arm'+k];
      if(a){
        var off=a.off||[0,0], sg=(a.side==null?1:a.side);
        var sh=add(add(chest,mul(px,shOff*sg)),P(off[0],off[1]));
        var el=pol(sh,a.a[0],a.len||UA), wr=pol(el,a.a[1],a.fl||FA);
        J['sh'+k]=sh; J['el'+k]=el; J['wr'+k]=wr;
      }
      var l=pz['leg'+k];
      if(l){
        var lo=l.off||[0,0], lg=(l.side==null?1:l.side);
        var hp2=add(add(hip,mul(px,hipOff*lg)),P(lo[0],lo[1]));
        var kn=pol(hp2,l.a[0],l.len||TH), an=pol(kn,l.a[1],l.sl||SH), to=pol(an,(l.a[2]==null?l.a[1]+90:l.a[2]),FT);
        J['hip'+k]=hp2; J['kn'+k]=kn; J['an'+k]=an; J['to'+k]=to;
      }
    });
    J.head=add(add(chest,mul(dir,13)),mul(px,pz.headOff||0));
    J.headRot=sd+90+(pz.headRot||0);
    return J;
  }

  function build(pz){
    var J=joints(pz);
    var sw=pz.sw||17, ww=pz.ww||10.4, hw=pz.hw||12.2;
    var s='<svg class="f3" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">';
    var sh=pz.shadow||[160,169,74,5];
    s+='<ellipse cx="'+sh[0]+'" cy="'+sh[1]+'" rx="'+sh[2]+'" ry="'+sh[3]+'" fill="url(#f3Shad)"/>';
    s+=pz.gb||'';
    if(J.shA) s+=limbs([J.shA,J.elA,J.wrA],[6.9,5.3,3.5],FAR)+circle(J.wrA,4.2,FAR);
    if(J.hipA) s+=limbs([J.hipA,J.knA,J.anA,J.toA],[9.4,6.8,4.4,3.4],FAR);
    s+=torso(J.chest,J.hip,sw,ww,hw,BODY);
    s+=cap(J.hip,hw*0.92,add(J.hip,mul(J.dir,-3)),hw*0.86,BODY);
    if(J.shB) s+=limbs([J.shB,J.elB,J.wrB],[7.7,5.9,3.9],BODY)+circle(J.wrB,4.7,BODY);
    if(J.hipB) s+=limbs([J.hipB,J.knB,J.anB,J.toB],[10.6,7.3,4.8,3.8],BODY);
    s+=head(add(J.chest,mul(J.dir,4)),J.head,(pz.hr&&pz.hr[0])||9.2,(pz.hr&&pz.hr[1])||10.4,J.headRot,BODY);
    s+=muscle(J,pz);
    s+=(typeof pz.gf==='function'?pz.gf(J,G):(pz.gf||''));
    s+='</svg>';
    return s;
  }

  function pt(a){ return (a && a.length) ? P(a[0],a[1]) : a; }

  /* ── 기구 ─────────────────────────────────────────── */
  var G = {
    bar: function(x1,y1,x2,y2,w){
      return '<path d="M'+N(x1)+' '+N(y1)+'L'+N(x2)+' '+N(y2)+'" stroke="'+EQ+'" stroke-width="'+N(w||3.2)+'" stroke-linecap="round" fill="none"/>'+
        '<path d="M'+N(x1)+' '+N(y1)+'L'+N(x2)+' '+N(y2)+'" stroke="url(#f3Hi)" stroke-width="0.9" stroke-linecap="round" fill="none" opacity=".6"/>';
    },
    plate: function(cx,cy,rot,h,w2){
      w2=w2||8.5;
      return '<g transform="translate('+N(cx)+' '+N(cy)+') rotate('+N(rot||0)+')">'+
        '<rect x="'+N(-w2/2)+'" y="'+N(-h/2)+'" width="'+N(w2)+'" height="'+N(h)+'" rx="'+N(w2*0.42)+'" fill="'+EQ2+'"/>'+
        '<rect x="'+N(-w2/2+1.7)+'" y="'+N(-h/2+3)+'" width="'+N(w2*0.3)+'" height="'+N(h-6)+'" rx="'+N(w2*0.18)+'" fill="url(#f3Hi)" opacity=".5"/></g>';
    },
    db: function(cx,cy,rot){
      return '<g transform="translate('+N(cx)+' '+N(cy)+') rotate('+N(rot||0)+')">'+
        '<rect x="-8.5" y="-2.1" width="17" height="4.2" rx="2.1" fill="'+EQ+'"/>'+
        '<rect x="-12.2" y="-5.4" width="4.6" height="10.8" rx="2.2" fill="'+EQ2+'"/>'+
        '<rect x="7.6" y="-5.4" width="4.6" height="10.8" rx="2.2" fill="'+EQ2+'"/>'+
        '<rect x="-11.2" y="-4" width="1.7" height="8" rx="0.85" fill="url(#f3Hi)" opacity=".65"/>'+
        '<rect x="8.6" y="-4" width="1.7" height="8" rx="0.85" fill="url(#f3Hi)" opacity=".65"/></g>';
    },
    bench: function(x1,y1,x2,y2,w){
      return '<path d="M'+N(x1)+' '+N(y1)+'L'+N(x2)+' '+N(y2)+'" stroke="'+EQ+'" stroke-width="'+N(w||13)+'" stroke-linecap="round" fill="none"/>'+
        '<path d="M'+N(x1)+' '+N(y1-2.2)+'L'+N(x2)+' '+N(y2-2.2)+'" stroke="url(#f3Hi)" stroke-width="'+N((w||13)*0.26)+'" stroke-linecap="round" fill="none" opacity=".4"/>';
    },
    post: function(x,y1,y2,w){ return '<path d="M'+N(x)+' '+N(y1)+'V'+N(y2)+'" stroke="'+EQ2+'" stroke-width="'+N(w||5)+'" stroke-linecap="round" fill="none"/>'; },
    cable: function(x1,y1,x2,y2){ return '<path d="M'+N(x1)+' '+N(y1)+'L'+N(x2)+' '+N(y2)+'" stroke="var(--f3cab)" stroke-width="1.7" stroke-linecap="round" fill="none"/>'; },
    pulley: function(cx,cy,r){ r=r||5; return circle(P(cx,cy),r,EQ2)+circle(P(cx,cy),r*0.4,'var(--f3hole)'); },
    seat: function(x1,y1,x2,y2){ return G.bench(x1,y1,x2,y2,11); }
  };

  return { build:build, G:G, P:P };
})();

/* ── 종목별 포즈 ──────────────────────────────────────── */
var F3P = (function(){
  var G = FIG3.G, P = {};
  P.bench = {
    hip:[196,104], spine:187, tl:50, sw:13.5, shOff:5, hipOff:5,
    armB:{a:[-96,-88], side:1},
    armA:{a:[-96,-88], side:-1, off:[0,-5]},
    legB:{a:[62,90,20], side:1, len:34, sl:31},
    legA:{a:[62,90,20], side:-1, off:[0,-6], len:34, sl:31},
    mu:'chest', shadow:[168,168,90,5],
    gb:G.bench(112,110,206,110)+G.post(126,116,166,5)+G.post(196,116,166,5)+G.bar(120,161,202,161,4),
    gf:function(J){
      var y=J.wrB.y, cx=(J.wrA.x+J.wrB.x)/2;
      return G.bar(64,y,244,y)+G.plate(70,y,0,46,9)+G.plate(238,y,0,46,9);
    }
  };
  P['smith-incline'] = {
    hip:[190,116], spine:-145, tl:50, sw:13.5, shOff:5, hipOff:5,
    armB:{a:[-84,-94], side:1},
    armA:{a:[-84,-94], side:-1, off:[0,-5]},
    legB:{a:[58,86,10], side:1, len:34, sl:30},
    legA:{a:[58,86,10], side:-1, off:[0,-6], len:34, sl:30},
    mu:'chest', shadow:[172,168,86,5],
    gb:G.bench(112,70,196,118)+G.post(200,124,166,5)+G.post(238,30,166,6),
    gf:function(J){ var y=J.wrB.y; return G.bar(70,y,246,y)+G.plate(76,y,0,44,9)+G.plate(240,y,0,44,9); }
  };
  P['incline-db'] = {
    hip:[190,116], spine:-145, tl:50, sw:13.5, shOff:5, hipOff:5,
    armB:{a:[-88,-96], side:1},
    armA:{a:[-84,-92], side:-1, off:[0,-6]},
    legB:{a:[58,86,10], side:1, len:34, sl:30},
    legA:{a:[58,86,10], side:-1, off:[0,-6], len:34, sl:30},
    mu:'chest', shadow:[172,168,86,5],
    gb:G.bench(112,70,196,118)+G.post(200,124,166,5),
    gf:function(J){ return G.db(J.wrB.x,J.wrB.y-2,-22)+G.db(J.wrA.x,J.wrA.y-2,-22); }
  };
  P['chest-press'] = {
    hip:[160,120], spine:-84, tl:50, shOff:13, hipOff:6,
    armB:{a:[6,-4], side:1}, armA:{a:[10,0], side:-1, off:[0,-4]},
    legB:{a:[74,92,20], side:1, len:34, sl:30}, legA:{a:[70,90,20], side:-1, off:[0,-5], len:34, sl:30},
    mu:'chest', shadow:[168,168,70,4],
    gb:G.seat(144,126,178,126)+G.post(142,74,124,9)+G.post(246,86,166,6),
    gf:function(J){ return '<rect x="'+Math.round(J.wrB.x-3)+'" y="'+Math.round(J.wrB.y-7)+'" width="6" height="14" rx="3" fill="'+G.bar?'url(#f3Eq2)':'#ccc'+'"/>'; }
  };
  P['pec-deck'] = {
    hip:[160,112], spine:-90, tl:52, shOff:14, hipOff:6.5,
    armB:{a:[178,-104], side:1, len:24, fl:20}, armA:{a:[182,-100], side:-1, off:[0,3], len:24, fl:20},
    legB:{a:[88,94,10], side:1}, legA:{a:[92,96,10], side:-1, off:[-4,0]},
    mu:'chest', shadow:[160,168,64,4],
    gb:G.bench(160,64,160,108,15)+G.seat(146,116,174,116)+G.post(110,74,98,7)+G.post(210,74,98,7)
  };
  P['cable-fly'] = {
    hip:[160,98], spine:-90, tl:52, shOff:14, hipOff:6.5,
    armB:{a:[186,-160], side:1, len:25, fl:22}, armA:{a:[174,-160], side:-1, off:[-4,0], len:25, fl:22},
    legB:{a:[88,92,10], side:1}, legA:{a:[92,96,10], side:-1, off:[-5,0]},
    mu:'chest', shadow:[160,168,72,4],
    gb:G.post(38,32,166,6)+G.post(282,32,166,6)+G.pulley(40,36)+G.pulley(280,36),
    gf:function(J){ return G.cable(40,36,J.wrA.x,J.wrA.y)+G.cable(280,36,J.wrB.x,J.wrB.y)+G.bar(J.wrA.x-4,J.wrA.y-5,J.wrA.x+4,J.wrA.y+5,3)+G.bar(J.wrB.x-4,J.wrB.y-5,J.wrB.x+4,J.wrB.y+5,3); }
  };
  P['lat-pulldown'] = {
    hip:[160,112], spine:-90, tl:52, shOff:14, hipOff:6,
    armB:{a:[-60,-108], side:1, len:24, fl:21}, armA:{a:[-120,-72], side:-1, off:[-4,0], len:24, fl:21},
    legB:{a:[86,92,10], side:1}, legA:{a:[90,96,10], side:-1, off:[-4,0]},
    mu:'back', shadow:[160,168,60,4],
    gb:G.bench(160,64,160,106,15)+G.seat(144,118,176,118)+G.post(160,6,20,4)+G.bar(96,20,224,20)+G.pulley(160,22),
    gf:function(J){ return G.bar(Math.min(J.wrA.x,J.wrB.x)-6,Math.min(J.wrA.y,J.wrB.y),Math.max(J.wrA.x,J.wrB.x)+6,Math.min(J.wrA.y,J.wrB.y),3)+G.cable(160,24,(J.wrA.x+J.wrB.x)/2,(J.wrA.y+J.wrB.y)/2); }
  };
  P['barbell-row'] = {
    hip:[188,96], spine:-155, tl:54, shOff:5, hipOff:5,
    armB:{a:[84,92], side:1}, armA:{a:[88,96], side:-1, off:[-6,-2]},
    legB:{a:[80,92,20], side:1, len:34, sl:30}, legA:{a:[84,96,20], side:-1, off:[-6,-2], len:34, sl:30},
    mu:'back', shadow:[168,168,84,5],
    gf:function(J){ var y=J.wrB.y; return G.bar(70,y,250,y)+G.plate(76,y,0,38,8)+G.plate(244,y,0,38,8); }
  };
  P['seated-row'] = {
    hip:[158,120], spine:-88, tl:50, shOff:13, hipOff:6,
    armB:{a:[170,182], side:1},
    armA:{a:[174,186], side:-1, off:[-4,-4]},
    legB:{a:[4,-6,10], side:1, len:36, sl:34}, legA:{a:[0,-10,10], side:-1, off:[-4,-2], len:36, sl:34},
    mu:'back', shadow:[160,168,74,4],
    gb:G.seat(140,126,180,126)+G.post(56,30,166,6)+G.pulley(58,96),
    gf:function(J){ return G.cable(58,96,J.wrB.x,J.wrB.y)+G.cable(58,96,J.wrA.x,J.wrA.y)+G.bar(J.wrB.x-3,J.wrB.y-6,J.wrB.x+3,J.wrB.y+6,3); }
  };
  P['seated-row-machine'] = {
    hip:[158,120], spine:-88, tl:50, shOff:13, hipOff:6,
    armB:{a:[168,180], side:1}, armA:{a:[172,184], side:-1, off:[-4,-4]},
    legB:{a:[4,-6,10], side:1, len:36, sl:34}, legA:{a:[0,-10,10], side:-1, off:[-4,-2], len:36, sl:34},
    mu:'back', shadow:[160,168,74,4],
    gb:G.seat(140,126,180,126)+G.bench(122,80,122,112,12)+G.post(96,120,166,6)
  };
  P['incline-db-row'] = {
    hip:[190,114], spine:-145, tl:50, sw:13.5, shOff:5, hipOff:5,
    armB:{a:[76,64], side:1, len:26, fl:22},
    armA:{a:[80,68], side:-1, off:[0,-6], len:26, fl:22},
    legB:{a:[58,86,10], side:1, len:34, sl:30}, legA:{a:[58,86,10], side:-1, off:[0,-6], len:34, sl:30},
    mu:'back', shadow:[172,168,86,5],
    gb:G.bench(112,70,196,118)+G.post(200,124,166,5),
    gf:function(J){ return G.db(J.wrB.x,J.wrB.y+3,86); }
  };
  P.ohp = {
    hip:[160,98], spine:-90, tl:52, shOff:14, hipOff:6.5,
    armB:{a:[-84,-92], side:1}, armA:{a:[-96,-88], side:-1, off:[-4,0]},
    legB:{a:[88,92,10], side:1}, legA:{a:[92,96,10], side:-1, off:[-5,0]},
    mu:'shoulder', shadow:[160,168,70,4],
    gf:function(J){ var y=(J.wrA.y+J.wrB.y)/2; return G.bar(84,y,236,y)+G.plate(90,y,0,34,8)+G.plate(230,y,0,34,8); }
  };
  P['db-shoulder-press'] = {
    hip:[160,112], spine:-90, tl:52, shOff:14, hipOff:6,
    armB:{a:[-76,-90], side:1}, armA:{a:[-104,-90], side:-1, off:[-4,0]},
    legB:{a:[86,92,10], side:1}, legA:{a:[90,96,10], side:-1, off:[-4,0]},
    mu:'shoulder', shadow:[160,168,62,4],
    gb:G.bench(160,64,160,106,15)+G.seat(146,118,174,118),
    gf:function(J){ return G.db(J.wrB.x,J.wrB.y,-14)+G.db(J.wrA.x,J.wrA.y,14); }
  };
  P['lateral-raise'] = {
    hip:[160,98], spine:-90, tl:52, shOff:14, hipOff:6.5,
    armB:{a:[6,2], side:1, len:26, fl:23}, armA:{a:[174,-2], side:-1, off:[-4,0], len:26, fl:23},
    legB:{a:[88,92,10], side:1}, legA:{a:[92,96,10], side:-1, off:[-5,0]},
    mu:'shoulder', shadow:[160,168,80,4],
    gf:function(J){ return G.db(J.wrB.x,J.wrB.y,90)+G.db(J.wrA.x,J.wrA.y,90); }
  };
  P['rear-delt'] = {
    hip:[182,96], spine:-160, tl:54, shOff:5, hipOff:5,
    armB:{a:[-8,-16], side:1, len:26, fl:23}, armA:{a:[172,-24], side:-1, off:[-6,-2], len:26, fl:23},
    legB:{a:[82,92,20], side:1, len:34, sl:30}, legA:{a:[86,96,20], side:-1, off:[-6,-2], len:34, sl:30},
    mu:'shoulder', shadow:[168,168,86,5],
    gf:function(J){ return G.db(J.wrB.x,J.wrB.y,66)+G.db(J.wrA.x,J.wrA.y,66); }
  };
  P['db-front-raise'] = {
    hip:[152,96], spine:-90, tl:52, shOff:5, hipOff:5,
    armB:{a:[-8,-24], side:1, len:26, fl:23}, armA:{a:[184,-30], side:-1, off:[-5,-1], len:26, fl:23},
    legB:{a:[88,92,10], side:1}, legA:{a:[92,96,10], side:-1, off:[-5,0]},
    mu:'shoulder', shadow:[158,168,64,4],
    gf:function(J){ return G.db(J.wrB.x,J.wrB.y,-24); }
  };
  P.squat = {
    hip:[152,96], spine:-96, tl:54, shOff:5, hipOff:6,
    armB:{a:[-166,-30], side:1, len:22, fl:18}, armA:{a:[166,-34], side:-1, off:[-5,-1], len:22, fl:18},
    legB:{a:[64,104,6], side:1, len:36, sl:33}, legA:{a:[60,100,6], side:-1, off:[-6,0], len:36, sl:33},
    mu:'legs', shadow:[156,168,76,5],
    gf:function(J){ var y=J.chest.y-6; return G.bar(84,y,222,y)+G.plate(90,y,0,40,9)+G.plate(216,y,0,40,9); }
  };
  P['leg-press'] = {
    hip:[178,120], spine:-152, tl:48, shOff:6, hipOff:6,
    armB:{a:[10,26], side:1, len:22, fl:18}, armA:{a:[6,22], side:-1, off:[0,-4], len:22, fl:18},
    legB:{a:[-24,-8,-40], side:1, len:38, sl:36}, legA:{a:[-30,-12,-44], side:-1, off:[0,-5], len:38, sl:36},
    mu:'legs', shadow:[176,168,76,5],
    gb:G.seat(152,126,190,126)+G.bench(136,88,158,114,14)+G.post(96,124,166,6),
    gf:function(J){
      var a=J.anB, t=J.toB;
      return '<g transform="translate('+Math.round(t.x)+' '+Math.round(t.y-26)+') rotate(-36)"><rect x="-7" y="-30" width="14" height="60" rx="6" fill="'+'url(#f3Eq2)'+'"/></g>';
    }
  };
  P.rdl = {
    hip:[178,96], spine:-152, tl:54, shOff:5, hipOff:5,
    armB:{a:[82,90], side:1}, armA:{a:[86,94], side:-1, off:[-6,-2]},
    legB:{a:[84,92,20], side:1, len:35, sl:31}, legA:{a:[88,96,20], side:-1, off:[-6,-2], len:35, sl:31},
    mu:'legs', shadow:[168,168,80,5],
    gf:function(J){ var y=J.wrB.y; return G.bar(70,y,250,y)+G.plate(76,y,0,38,8)+G.plate(244,y,0,38,8); }
  };
  P['db-curl'] = {
    hip:[152,96], spine:-88, tl:52, shOff:5, hipOff:5,
    armB:{a:[92,-34], side:1, len:26, fl:23}, armA:{a:[96,-30], side:-1, off:[-5,-1], len:26, fl:23},
    legB:{a:[88,92,10], side:1}, legA:{a:[92,96,10], side:-1, off:[-5,0]},
    mu:'arms', shadow:[158,168,62,4],
    gf:function(J){ return G.db(J.wrB.x+3,J.wrB.y,-70); }
  };
  P['hammer-curl'] = {
    hip:[152,96], spine:-88, tl:52, shOff:5, hipOff:5,
    armB:{a:[92,-24], side:1, len:26, fl:23}, armA:{a:[96,-20], side:-1, off:[-5,-1], len:26, fl:23},
    legB:{a:[88,92,10], side:1}, legA:{a:[92,96,10], side:-1, off:[-5,0]},
    mu:'arms', shadow:[158,168,62,4],
    gf:function(J){ return G.db(J.wrB.x+3,J.wrB.y,-8); }
  };
  P['ez-curl'] = {
    hip:[152,96], spine:-88, tl:52, shOff:5, hipOff:5,
    armB:{a:[92,-30], side:1, len:26, fl:23}, armA:{a:[96,-26], side:-1, off:[-5,-1], len:26, fl:23},
    legB:{a:[88,92,10], side:1}, legA:{a:[92,96,10], side:-1, off:[-5,0]},
    mu:'arms', shadow:[158,168,64,4],
    gf:function(J){ var w=J.wrB; return G.bar(w.x-8,w.y+7,w.x+22,w.y-3,3.4)+G.plate(w.x+22,w.y-3,80,15,5); }
  };
  P['arm-curl-machine'] = {
    hip:[162,118], spine:-86, tl:50, shOff:12, hipOff:6,
    armB:{a:[58,-62], side:1, len:24, fl:20}, armA:{a:[62,-58], side:-1, off:[0,-4], len:24, fl:20},
    legB:{a:[76,92,20], side:1, len:34, sl:30}, legA:{a:[72,90,20], side:-1, off:[0,-5], len:34, sl:30},
    mu:'arms', shadow:[176,168,66,4],
    gb:G.seat(148,124,182,124)+G.bench(168,104,196,112,11)+G.post(206,120,166,6),
    gf:function(J){ return G.bar(J.wrB.x-5,J.wrB.y-4,J.wrB.x+7,J.wrB.y+4,3); }
  };
  P.pushdown = {
    hip:[152,96], spine:-90, tl:52, shOff:5, hipOff:5,
    armB:{a:[84,94], side:1, len:25, fl:22}, armA:{a:[88,98], side:-1, off:[-5,-1], len:25, fl:22},
    legB:{a:[88,92,10], side:1}, legA:{a:[92,96,10], side:-1, off:[-5,0]},
    mu:'arms', shadow:[160,168,60,4],
    gb:G.post(238,18,166,6)+G.pulley(238,22),
    gf:function(J){ return G.cable(238,22,J.wrB.x,J.wrB.y)+G.bar(J.wrB.x-8,J.wrB.y-1,J.wrB.x+8,J.wrB.y+1,3); }
  };
  P['skull-crusher'] = {
    hip:[196,104], spine:187, tl:50, sw:13.5, shOff:5, hipOff:5,
    armB:{a:[-92,-158], side:1, len:25, fl:22},
    armA:{a:[-92,-158], side:-1, off:[0,-5], len:25, fl:22},
    legB:{a:[62,90,20], side:1, len:34, sl:31}, legA:{a:[62,90,20], side:-1, off:[0,-6], len:34, sl:31},
    mu:'arms', shadow:[168,168,88,5],
    gb:G.bench(112,110,206,110)+G.post(126,116,166,5)+G.post(196,116,166,5),
    gf:function(J){ var w=J.wrB; return G.bar(w.x-24,w.y,w.x+26,w.y,3.2)+G.plate(w.x-20,w.y,0,26,6)+G.plate(w.x+22,w.y,0,26,6); }
  };
  P['cable-kickback'] = {
    hip:[184,96], spine:-158, tl:54, shOff:5, hipOff:5,
    armB:{a:[92,16], side:1, len:25, fl:22},
    armA:{a:[96,20], side:-1, off:[-6,-2], len:25, fl:22},
    legB:{a:[82,92,20], side:1, len:35, sl:31}, legA:{a:[86,96,20], side:-1, off:[-6,-2], len:35, sl:31},
    mu:'arms', shadow:[172,168,84,5],
    gb:G.post(56,40,166,6)+G.pulley(56,100),
    gf:function(J){ return G.cable(56,100,J.wrB.x,J.wrB.y)+G.bar(J.wrB.x-4,J.wrB.y-6,J.wrB.x+4,J.wrB.y+6,3); }
  };
  P['assist-dips'] = {
    hip:[156,108], spine:-90, tl:52, shOff:13, hipOff:6,
    armB:{a:[96,80], side:1, len:24, fl:22}, armA:{a:[84,100], side:-1, off:[0,-4], len:24, fl:22},
    legB:{a:[70,116,60], side:1, len:34, sl:30}, legA:{a:[66,120,60], side:-1, off:[0,-5], len:34, sl:30},
    mu:'chest', shadow:[160,168,64,4],
    gb:G.bar(46,124,272,124,4)+G.post(50,124,166,5)+G.post(268,124,166,5)
  };
  P.plank = {
    hip:[190,124], spine:-172, tl:54, sw:13, shOff:5, hipOff:5,
    armB:{a:[76,92], side:1, len:25, fl:24}, armA:{a:[80,96], side:-1, off:[0,-5], len:25, fl:24},
    legB:{a:[6,2,2], side:1, len:36, sl:34}, legA:{a:[2,-2,-2], side:-1, off:[0,-5], len:36, sl:34},
    mu:'core', shadow:[168,158,86,5],
    gb:''
  };
  P['cable-crunch'] = {
    hip:[170,116], spine:-104, tl:50, shOff:12, hipOff:6,
    armB:{a:[-96,-126], side:1, len:23, fl:20}, armA:{a:[-108,-134], side:-1, off:[0,-4], len:23, fl:20},
    legB:{a:[70,88,10], side:1, len:32, sl:30}, legA:{a:[74,92,10], side:-1, off:[0,-5], len:32, sl:30},
    mu:'core', shadow:[172,166,70,5],
    gb:G.post(244,20,166,6)+G.pulley(244,24),
    gf:function(J){ return G.cable(244,24,(J.wrA.x+J.wrB.x)/2,(J.wrA.y+J.wrB.y)/2); }
  };
  P['leg-raise'] = {
    hip:[160,108], spine:-90, tl:52, shOff:13, hipOff:5.5,
    armB:{a:[-92,-96], side:1, len:22, fl:20}, armA:{a:[-88,-92], side:-1, off:[0,-4], len:22, fl:20},
    legB:{a:[-4,-14,-30], side:1, len:36, sl:33}, legA:{a:[4,-6,-26], side:-1, off:[0,-4], len:36, sl:33},
    mu:'core', shadow:[160,168,54,3],
    gb:G.bar(96,12,224,12,4)+G.post(100,12,46,4)+G.post(220,12,46,4)
  };
  return P;
})();

/* ── 적용 ─────────────────────────────────────────────── */
(function(){
  try{
    var map = { chest:'chest', back:'back', shoulder:'shoulder', arms:'arms', legs:'legs', core:'core' };
    EX.forEach(function(e){
      var pz = F3P[e.id];
      if(!pz) return;
      if(!pz.mu) pz.mu = map[e.part] || 'chest';
      e.svg = FIG3.build(pz);
    });
    if(typeof render === 'function') render();
  }catch(err){
    if(window.console) console.error('FIG3', err);
  }
})();
