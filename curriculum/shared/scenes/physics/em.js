// Live experiments for the physics chapters. The tour and the standalone lab share each model.
(() => {
  const L = window.Learn;
  if (!L) return;
  const {C, fmt, knobs, wire, shape, axes, path, dot, label} = L;

  function samples(lo, hi, count, fn) {
    return Array.from({length:count}, (_,i)=>{
      const x=lo+(hi-lo)*i/(count-1);
      return [x,fn(x)];
    });
  }

  function experiment(initial, render) {
    return root => {
      const state = {...initial};
      const cv = root.querySelector("canvas");
      const out = root.querySelector("[data-role=readout]");
      knobs(root,state,2);
      wire(root,state);
      function draw() {
        const {k,W,H} = shape(cv,0.47,0.88);
        render(k,W,H,state,out);
      }
      return {el:root,tick:draw};
    };
  }


  const resistorBridge=experiment({r:2,voltage:1},(k,W,H,s,out)=>{
    const g=1/s.r, determinant=3*(2+g)-1;
    const left=s.voltage*(2+2*g)/determinant, right=s.voltage*(1+3*g)/determinant;
    const B=L.box(-1,1,-1,1,34,30,W-68,H-60);
    const top=[0,1], a=[-0.8,0], b=[0.8,0], bottom=[0,-1];
    function resistor(p,q,color) {
      // Seven alternating bends lie perpendicular to the line joining nodes.
      const x=B.X(p[0]), y=B.Y(p[1]), dx=B.X(q[0])-x, dy=B.Y(q[1])-y, len=Math.hypot(dx,dy);
      k.beginPath(); k.moveTo(x,y);
      for(let j=0;j<=8;j++) {
        const t=0.32+0.36*j/8, offset=j===0||j===8?0:(j%2?4:-4);
        k.lineTo(x+t*dx-offset*dy/len,y+t*dy+offset*dx/len);
      }
      k.lineTo(x+dx,y+dy); k.strokeStyle=color; k.lineWidth=1.8; k.stroke();
    }
    resistor(top,a,C.muted); resistor(a,bottom,C.muted);
    resistor(top,b,C.accent); resistor(b,bottom,C.muted); resistor(a,b,C.data);
    for(const p of [top,a,b,bottom]) dot(k,B.X(p[0]),B.Y(p[1]),3.5,C.ink);
    const centered={align:"center",size:12,color:C.ink};
    label(k,fmt(s.voltage,2)+" V",B.X(0),B.Y(1)-9,centered);
    label(k,"ground · 0 V",B.X(0),B.Y(-1)+17,centered);
    label(k,fmt(left,3)+" V",B.X(a[0]),B.Y(0)-10,centered);
    label(k,fmt(right,3)+" V",B.X(b[0]),B.Y(0)-10,centered);
    label(k,fmt(s.r,2)+" kΩ",B.X(0.65),B.Y(0.62),centered);
    out.textContent="Bridge current left to right = "+fmt(left-right,3)+" mA · all unmarked resistors: 1 kΩ";
  });
  L.register("physics-bridge-network",resistorBridge);
  L.register("physics-bridge-network-lab",resistorBridge);


  function pairField(x,y,half,like) {
    let ex=0, ey=0;
    for(const [source,charge] of [[-half,like?1:-1],[half,1]]) {
      const dx=x-source, r=Math.hypot(dx,y);
      if(r<1e-9) return null;
      const factor=charge/(r*r*r);
      ex+=factor*dx; ey+=factor*y;
    }
    return [ex,ey];
  }

  const chargePair=experiment({pair:"dipole",separation:1,probe:2},(k,W,H,s,out)=>{
    const scale=Math.min((W-24)/6,(H-24)/3.6);
    const X=x=>W/2+x*scale, Y=y=>H/2-y*scale, half=s.separation/2, like=s.pair==="like";
    for(let j=-4;j<=4;j++) for(let i=-7;i<=7;i++) {
      const x=i*0.4, y=j*0.4;
      if(Math.min(Math.hypot(x+half,y),Math.hypot(x-half,y))<0.22) continue;
      const [ex,ey]=pairField(x,y,half,like), strength=Math.hypot(ex,ey);
      if(strength<1e-10) continue;
      const length=0.33*scale*(0.3+0.7*strength/(strength+0.3));
      const dx=ex/strength, dy=-ey/strength, px=X(x), py=Y(y);
      const tx=px+0.52*length*dx, ty=py+0.52*length*dy;
      const head=0.3*length;
      k.beginPath(); k.moveTo(px-0.48*length*dx,py-0.48*length*dy); k.lineTo(tx,ty);
      k.lineTo(tx-head*dx+0.55*head*dy,ty-head*dy-0.55*head*dx);
      k.moveTo(tx,ty); k.lineTo(tx-head*dx-0.55*head*dy,ty-head*dy+0.55*head*dx);
      k.strokeStyle=C.muted; k.lineWidth=1.2; k.stroke();
    }
    for(const [x,sign] of [[-half,like?"+":"−"],[half,"+"]]) {
      dot(k,X(x),Y(0),8,C.panel,C.ink,1.4);
      label(k,sign,X(x),Y(0),{align:"center",base:"middle",color:C.ink,size:13});
    }
    dot(k,X(s.probe),Y(0),4.5,C.accent);
    const ex=pairField(s.probe,0,half,like)[0];
    out.textContent="Axial probe at x = "+fmt(s.probe,2)+" · Eₓ = "+fmt(ex,3)+" (k|q| = 1) · arrow lengths compressed";
  });
  L.register("physics-charge-pair",chargePair);
  L.register("physics-charge-pair-lab",chargePair);


  const steppedWire=experiment({area:0.5,drive:0.1,clamp:"current"},(k,W,H,s,out)=>{
    const r1=0.5, r2=0.5/s.area;
    const current=s.clamp==="current" ? s.drive : s.drive/(r1+r2);
    const total=current*(r1+r2), mid=current*r2;
    const B=L.box(0,1,0,total*1.18,46,30,W-65,H-76);
    axes(k,B,{xs:[0,0.5,1],ys:[0,total/2,total],fy:y=>fmt(y,3),xl:"position / m",yl:"potential / V"});
    path(k,B,[[0,total],[0.5,mid]],C.data,2.5);
    path(k,B,[[0.5,mid],[1,0]],C.accent,2.5);
    dot(k,B.X(0.5),B.Y(mid),3.5,C.ink);
    out.textContent=(s.clamp==="current"?"Current drive in A":"Voltage drive in V")+
      " · I = "+fmt(current,3)+" A · drop = "+fmt(total,3)+" V · right / left power = "+fmt(1/s.area,2);
  });
  L.register("physics-stepped-wire",steppedWire);
  L.register("physics-stepped-wire-lab",steppedWire);


  const dielectricStack=experiment({fraction:0.5,kappa:4,clamp:"charge",view:"field"},(k,W,H,s,out)=>{
    const f=s.fraction, cap=1/(1-f+f/s.kappa), d=s.clamp==="charge"?1:cap;
    const inside=d/s.kappa, voltage=d/cap, fieldView=s.view==="field";
    const hi=fieldView?d:voltage, B=L.box(0,1,0,1.26*hi,46,28,W-65,H-72);
    k.save(); k.fillStyle=C.data; k.globalAlpha=0.10;
    k.fillRect(B.X(0),B.top,B.X(f)-B.X(0),B.height); k.restore();
    axes(k,B,{xs:[0,0.5,1],ys:[0,hi/2,hi],fy:y=>fmt(y,2),xl:"position / plate spacing",yl:fieldView?"field / vacuum reference":"potential / reference voltage"});
    if(fieldView) {
      path(k,B,[[0,inside],[f,inside]],C.data,2.5);
      path(k,B,[[f,d],[1,d]],C.accent,2.5);
      path(k,B,[[f,inside],[f,d]],C.muted,1,[3,3]);
    } else {
      path(k,B,[[0,voltage],[f,d*(1-f)]],C.data,2.5);
      path(k,B,[[f,d*(1-f)],[1,0]],C.accent,2.5);
    }
    out.textContent="Shaded: dielectric · Q/Q₀ = "+fmt(d,3)+" · V/V₀ = "+fmt(voltage,3)+
      " · C/C₀ = "+fmt(cap,3)+" · positive bound interface charge / reference = "+fmt(d-inside,3);
  });
  L.register("physics-dielectric-stack",dielectricStack);
  L.register("physics-dielectric-stack-lab",dielectricStack);


  function imagePotential(x,z,h) {
    return 1/Math.hypot(x,z-h)-1/Math.hypot(x,z+h);
  }

  function planeContours(h) {
    // At each height the potential decreases monotonically with radius.
    return [0.15,0.3,0.6,1.2,2.4].map(level=>{
      const left=[],right=[];
      const lower=level*h*h/(1+Math.hypot(1,level*h));
      const upper=Math.min(3,Math.sqrt(h*h+2*h/level));
      for(let j=0;j<=160;j++) {
        const step=(1-Math.cos(Math.PI*j/160))/2;
        const z=lower+(upper-lower)*step;
        let lo=0,hi=12;
        for(let m=0;m<26;m++) {
          const mid=(lo+hi)/2;
          if(imagePotential(mid,z,h)>level) lo=mid; else hi=mid;
        }
        right.push([hi,z]); left.push([-hi,z]);
      }
      return [left,right];
    });
  }

  const groundedPlane=experiment({height:1,radius:1,view:"potential"},(k,W,H,s,out)=>{
    const h=s.height, r=s.radius;
    if(s.view==="potential") {
      const B=L.box(-3,3,0,3,41,25,W-59,H-67);
      axes(k,B,{xs:[-3,0,3],ys:[0,1,2,3],xl:"horizontal position",yl:"height"});
      if(s.previous!==h) {s.contours=planeContours(h); s.previous=h;}
      for(const branches of s.contours)
        for(const pts of branches) path(k,B,pts,C.data,1.4);
      path(k,B,[[-3,0],[3,0]],C.ink,2);
      path(k,B,[[-r,0.025],[r,0.025]],C.accent,3);
      dot(k,B.X(0),B.Y(h),4.5,C.accent);
    } else {
      const B=L.box(0,3,0,1.08,43,25,W-62,H-69);
      axes(k,B,{xs:[0,1,2,3],ys:[0,0.5,1],xl:"disk radius",yl:"induced charge fraction"});
      const fraction=x=>1-h/Math.hypot(h,x);
      path(k,B,samples(0,3,181,fraction),C.data,2.2);
      dot(k,B.X(r),B.Y(fraction(r)),4,C.accent);
    }
    out.textContent="Grounded plane · fraction of total induced charge inside disk = "+
      fmt(1-h/Math.hypot(h,r),3)+" · attractive force magnitude = "+fmt(1/(4*h*h),3)+" (k = q = 1)";
  });
  L.register("physics-grounded-plane",groundedPlane);
  L.register("physics-grounded-plane-lab",groundedPlane);

})();
