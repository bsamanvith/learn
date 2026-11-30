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


  const waveFlux=experiment({back:0.5,phase:0,view:"fields"},(k,W,H,s,out)=>{
    const angle=2*Math.PI*s.phase, b=s.back, fields=s.view==="fields";
    function amplitudes(x) {
      const a=Math.cos(2*Math.PI*x-angle), r=b*Math.cos(2*Math.PI*x+angle);
      return [a+r,a-r];
    }
    const B=L.box(0,1,fields?-2.25:-1.12,fields?2.35:2.15,43,26,W-64,H-70);
    axes(k,B,{xs:[0,0.5,1],ys:fields?[-2,0,2]:[-1,0,1,2],xl:"position / wavelength",yl:fields?"normalized fields":"normalized energy and flux"});
    path(k,B,samples(0,1,251,x=>{const [e,bm]=amplitudes(x);return fields?e:(e*e+bm*bm)/2;}),C.data,2.5);
    path(k,B,samples(0,1,251,x=>{const [e,bm]=amplitudes(x);return fields?bm:e*bm;}),C.accent,2,[4,3]);
    out.textContent=(fields?"Solid: E · dashed: cB":"Solid: energy density · dashed: signed flux")+
      " · period-mean flux = "+fmt((1-b*b)/2,3)+" · period-mean energy = "+fmt((1+b*b)/2,3);
  });
  L.register("physics-wave-flux",waveFlux);
  L.register("physics-wave-flux-lab",waveFlux);


  function gaussianNormal(mu,d) {
    return (1-d*mu)/Math.pow(1+d*d-2*d*mu,1.5);
  }
  const gaussianSphere=experiment({where:"inside",offset:0.5},(k,W,H,s,out)=>{
    const d=s.where==="inside"?s.offset:2-s.offset;
    const cx=W*0.45, cy=H/2, rad=Math.min(W/4.65,H*0.38);
    const n=128;
    for(let i=0;i<n;i++) {
      const a=2*Math.PI*i/n, b=2*Math.PI*(i+1)/n;
      const value=gaussianNormal(Math.cos((a+b)/2),d);
      k.beginPath(); k.arc(cx,cy,rad,a,b+0.006);
      k.strokeStyle=value>=0?C.data:C.accent;
      k.lineWidth=1.3+6*Math.abs(value)/(1+Math.abs(value)); k.stroke();
    }
    dot(k,cx,cy,2.5,C.muted);
    dot(k,cx+d*rad,cy,6,C.accent);
    label(k,"+q",cx+d*rad,cy-12,{align:"center",color:C.ink});
    const steps=300;
    let flux=0;
    for(let i=0;i<=steps;i++) {
      const angle=Math.PI*i/steps;
      const weight=i===0||i===steps?1:(i%2?4:2);
      flux+=weight*Math.sin(angle)*gaussianNormal(Math.cos(angle),d);
    }
    flux*=Math.PI/(6*steps);
    out.textContent="Charge offset / radius = "+fmt(d,2)+" · integrated flux / (q/ε₀) = "+fmt(Math.abs(flux)<0.0005?0:flux,3)+
      " · thicker rim: larger |normal field| · orange rim: inward";
  });
  L.register("physics-gaussian-sphere",gaussianSphere);
  L.register("physics-gaussian-sphere-lab",gaussianSphere);


  const gaugeCancellation=experiment({strength:1,phase:0.25,view:"terms"},(k,W,H,s,out)=>{
    const angle=2*Math.PI*s.phase, a=s.strength, terms=s.view==="terms";
    const B=L.box(-Math.PI,Math.PI,terms?-1.8:-4.8,terms?2.8:5,47,26,W-68,H-70);
    axes(k,B,{xs:[-Math.PI,0,Math.PI],fx:x=>x===0?"0":x<0?"−π":"π",ys:terms?[-1,0,1,2]:[-4,0,4],xl:"position x",yl:terms?"electric field terms":"potential components (scaled)"});
    if(terms) {
      const contribution=x=>a*Math.cos(x)*Math.sin(angle);
      path(k,B,samples(-Math.PI,Math.PI,201,x=>1-contribution(x)),C.data,2);
      path(k,B,samples(-Math.PI,Math.PI,201,contribution),C.accent,2,[5,3]);
      path(k,B,[[-Math.PI,1],[Math.PI,1]],C.ink,1.6,[2,3]);
      out.textContent="Solid: −∂ₓφ · dashed: −∂ₜAₓ · dotted: sum Eₓ = 1 · Bᶻ = 0.6";
    } else {
      path(k,B,samples(-Math.PI,Math.PI,201,x=>-x+a*Math.sin(x)*Math.sin(angle)),C.data,2);
      path(k,B,samples(-Math.PI,Math.PI,201,x=>a*Math.cos(x)*Math.cos(angle)),C.accent,2,[5,3]);
      out.textContent="Solid: scalar φ · dashed: Aₓ · unchanged Aᵧ = 0.6x · Eₓ = 1";
    }
  });
  L.register("physics-gauge-cancellation",gaugeCancellation);
  L.register("physics-gauge-cancellation-lab",gaugeCancellation);


  const rotatingCoil=experiment({phase:45,rate:2},(k,W,H,s,out)=>{
    const a=s.phase*Math.PI/180, x=W/2, y=H/2, r=Math.min(W,H)*0.31;
    for(let j=-2;j<=2;j++) {
      const lineY=y+j*r*0.43, left=x-r*1.46, right=x+r*1.46;
      k.beginPath(); k.moveTo(left,lineY); k.lineTo(right,lineY);
      k.lineTo(right-5,lineY-3); k.moveTo(right,lineY); k.lineTo(right-5,lineY+3);
      k.strokeStyle=C.line; k.lineWidth=1.6; k.stroke();
    }
    const nx=Math.cos(a), ny=-Math.sin(a), tx=-ny, ty=nx;
    k.beginPath(); k.moveTo(x-r*tx,y-r*ty); k.lineTo(x+r*tx,y+r*ty);
    k.strokeStyle=C.data; k.lineWidth=5; k.stroke();
    const endX=x+r*0.78*nx, endY=y+r*0.78*ny;
    k.beginPath(); k.moveTo(x,y); k.lineTo(endX,endY);
    k.lineTo(endX-8*nx+4*tx,endY-8*ny+4*ty);
    k.moveTo(endX,endY); k.lineTo(endX-8*nx-4*tx,endY-8*ny-4*ty);
    k.strokeStyle=C.accent; k.lineWidth=2.1; k.stroke();
    dot(k,x,y,3,C.ink);
    label(k,"B →",x+r*1.44,y-r*0.95,{align:"right",color:C.ink});
    const linkage=2*Math.cos(a), emf=2*2*Math.PI*s.rate*Math.sin(a);
    out.textContent="Coil seen edge-on · arrow: positive normal · flux linkage = "+fmt(linkage,2)+
      " mWb turn · emf = "+fmt(emf,2)+" mV";
  });
  L.register("physics-rotating-coil",rotatingCoil);
  L.register("physics-rotating-coil-lab",rotatingCoil);


  const polarizationEllipse=experiment({mix:45,delay:60,analyser:20},(k,W,H,s,out)=>{
    const rad=Math.PI/180, a=s.mix*rad, d=s.delay*rad, theta=s.analyser*rad;
    const ax=Math.cos(a), ay=Math.sin(a), cx=W/2, cy=H/2, scale=0.37*Math.min(W,H);
    const X=x=>cx+scale*x, Y=y=>cy-scale*y;
    function segment(x0,y0,x1,y1,col,dash=[]) {
      k.save(); k.beginPath(); k.moveTo(X(x0),Y(y0)); k.lineTo(X(x1),Y(y1));
      k.strokeStyle=col; k.setLineDash(dash); k.lineWidth=1.5; k.stroke(); k.restore();
    }
    segment(-1.08,0,1.08,0,C.line); segment(0,-1.08,0,1.08,C.line);
    const nx=Math.cos(theta), ny=Math.sin(theta);
    segment(-nx,-ny,nx,ny,C.accent,[5,3]);
    k.beginPath();
    for(let j=0;j<=180;j++) {
      const t=2*Math.PI*j/180, x=X(ax*Math.cos(t)), y=Y(ay*Math.cos(t-d));
      if(j===0) k.moveTo(x,y); else k.lineTo(x,y);
    }
    k.strokeStyle=C.data; k.lineWidth=2.5; k.stroke();
    label(k,"Eₓ",X(1.11),Y(0)+3,{color:C.ink});
    label(k,"Eᵧ",X(0)+4,Y(1.08)-4,{color:C.ink});
    const power=(ax*nx+ay*ny*Math.cos(d))**2+(ay*ny*Math.sin(d))**2;
    out.textContent="Solid: electric field over one cycle · dashed: analyser axis · transmitted intensity = "+fmt(power,3)+" of incident";
  });
  L.register("physics-polarization-ellipse",polarizationEllipse);
  L.register("physics-polarization-ellipse-lab",polarizationEllipse);


  const wireField=experiment({hole:0,radius:0.75},(k,W,H,s,out)=>{
    const a=s.hole, b=r=>r<=a?0:Math.min(1,(r*r-a*a)/(1-a*a))/r;
    const B=L.box(0,3,0,1.23,45,26,W-67,H-70);
    k.save(); k.fillStyle=C.data; k.globalAlpha=0.10;
    k.fillRect(B.X(a),B.top,B.X(1)-B.X(a),B.height); k.restore();
    axes(k,B,{xs:[0,1,2,3],ys:[0,0.5,1],xl:"radius / outer radius",yl:"azimuthal field / surface field"});
    path(k,B,samples(0,3,301,b),C.data,2.4);
    dot(k,B.X(s.radius),B.Y(b(s.radius)),4,C.accent);
    out.textContent="Shaded region carries uniform current density · B/B(surface) = "+fmt(b(s.radius),3)+
      " · enclosed current fraction = "+fmt(s.radius*b(s.radius),3);
  });
  L.register("physics-wire-field",wireField);
  L.register("physics-wire-field-lab",wireField);


  function momentBranch(h,scale,rising) {
    let sum=0;
    for(let i=0;i<=100;i++) {
      const threshold=scale*(0.15+0.7*i/100);
      sum+=rising?(h>=threshold?1:-1):(h<=-threshold?-1:1);
    }
    return sum/101;
  }

  const momentLoop=experiment({material:"domains",scale:1,probe:0},(k,W,H,s,out)=>{
    const domains=s.material==="domains", B=L.box(-1.5,1.5,-1.12,1.28,45,25,W-66,H-68);
    axes(k,B,{xs:[-1,0,1],ys:[-1,0,1],xl:"scaled applied field",yl:"scaled magnetization"});
    if(domains) {
      if(s.lastScale!==s.scale) {
        s.curves=[true,false].map(rising=>samples(-1.5,1.5,301,h=>momentBranch(h,s.scale,rising)));
        s.lastScale=s.scale;
      }
      for(const rising of [true,false]) {
        const value=h=>momentBranch(h,s.scale,rising);
        path(k,B,s.curves[rising?0:1],rising?C.data:C.accent,2,rising?[]:[4,3]);
        dot(k,B.X(s.probe),B.Y(value(s.probe)),3.5,rising?C.data:C.accent);
      }
      out.textContent="Major loop · solid: increasing H · dashed: decreasing H · probe M↑ = "+
        fmt(momentBranch(s.probe,s.scale,true),2)+" · M↓ = "+fmt(momentBranch(s.probe,s.scale,false),2);
    } else {
      const value=h=>Math.tanh(h/s.scale);
      path(k,B,samples(-1.5,1.5,201,value),C.data,2.4);
      dot(k,B.X(s.probe),B.Y(value(s.probe)),4,C.accent);
      out.textContent="Independent equilibrium moments · scale is temperature · M = "+fmt(value(s.probe),3)+
        " · zero-field slope = "+fmt(1/s.scale,3);
    }
  });
  L.register("physics-moment-loop",momentLoop);
  L.register("physics-moment-loop-lab",momentLoop);


  const capacitorFlux=experiment({surface:"gap",time:0.8,process:"charge"},(k,W,H,s,out)=>{
    const charging=s.process==="charge", gap=s.surface==="gap";
    const q=charging?1-Math.exp(-s.time):Math.exp(-s.time);
    const current=(charging?1:-1)*Math.exp(-s.time);
    const wire=gap?0:current, displacement=gap?current:0;
    const B=L.box(0,3,-1.1,1.2,43,26,W-67,H-72);
    axes(k,B,{xs:[],ys:[-1,0,1],yl:"signed current / initial magnitude"});
    path(k,B,[[0,0],[3,0]],C.muted,1);
    const entries=[[0.5,wire,"wire",C.data],[1.5,displacement,"field",C.accent],[2.5,current,"total",C.ink]];
    for(const [x,i,name,color] of entries) {
      const left=B.X(x-0.22), right=B.X(x+0.22);
      k.fillStyle=color; k.fillRect(left,Math.min(B.Y(i),B.Y(0)),right-left,Math.max(1.5,Math.abs(B.Y(i)-B.Y(0))));
      label(k,name,B.X(x),B.top+B.height+18,{align:"center",color:C.ink});
    }
    out.textContent=(gap?"Surface through vacuum gap":"Surface across feed wire")+" · total current = "+fmt(current,3)+
      " · charge = "+fmt(q,3)+" · inward rim power = "+fmt(q*current,3)+" (normalized)";
  });
  L.register("physics-capacitor-flux",capacitorFlux);
  L.register("physics-capacitor-flux-lab",capacitorFlux);


  const coaxEnergy=experiment({outer:4,probe:0.5,view:"potential"},(k,W,H,s,out)=>{
    const b=s.outer, r=1+s.probe*(b-1), log=Math.log(b), potential=s.view==="potential";
    const value=x=>potential?Math.log(b/x)/log:Math.log(x)/log;
    const B=L.box(1,b,0,1.21,46,26,W-68,H-70);
    axes(k,B,{xs:[1,(1+b)/2,b],fx:x=>fmt(x,1),ys:[0,0.5,1],xl:"radius / inner radius",yl:potential?"potential / applied voltage":"enclosed energy fraction"});
    path(k,B,samples(1,b,241,value),C.data,2.5);
    dot(k,B.X(r),B.Y(value(r)),4,C.accent);
    out.textContent="r/a = "+fmt(r,2)+" · V/V₀ = "+fmt(Math.log(b/r)/log,3)+
      " · energy inside probe / total = "+fmt(Math.log(r)/log,3)+" · C/(2πεℓ) = "+fmt(1/log,3);
  });
  L.register("physics-coax-energy",coaxEnergy);
  L.register("physics-coax-energy-lab",coaxEnergy);


  const dipolePattern=experiment({source:"dipole",angle:60,wavelength:550},(k,W,H,s,out)=>{
    const dip=s.source==="dipole", factor=t=>dip?Math.sin(t)**2:(1+Math.cos(t)**2)/2;
    const cx=W/2,cy=H/2,rad=0.38*Math.min(W,H);
    const X=(a,f)=>cx+rad*f*Math.sin(a), Y=(a,f)=>cy-rad*f*Math.cos(a);
    k.beginPath(); k.moveTo(cx,cy-rad*1.08); k.lineTo(cx,cy+rad*1.08);
    k.strokeStyle=C.muted; k.setLineDash([3,4]); k.lineWidth=1; k.stroke(); k.setLineDash([]);
    k.beginPath();
    for(let i=0;i<=240;i++){
      const t=2*Math.PI*i/240, f=factor(t);
      if(i===0)k.moveTo(X(t,f),Y(t,f));else k.lineTo(X(t,f),Y(t,f));
    }
    k.strokeStyle=C.data; k.lineWidth=2.5; k.stroke();
    const ang=s.angle*Math.PI/180, value=factor(ang);
    k.beginPath(); k.moveTo(cx,cy); k.lineTo(X(ang,value),Y(ang,value)); k.strokeStyle=C.accent; k.stroke();
    dot(k,X(ang,value),Y(ang,value),4,C.accent);
    label(k,dip?"dipole axis":"incident axis",cx+5,cy-rad*1.04,{size:11,color:C.ink});
    out.textContent="Radius: normalized angular intensity · angle factor = "+fmt(value,3)+
      " · intensity / peak at 550 nm = "+fmt(value*(550/s.wavelength)**4,3);
  });
  L.register("physics-dipole-pattern",dipolePattern);
  L.register("physics-dipole-pattern-lab",dipolePattern);


  const fieldBoost=experiment({kind:"electric",beta:0.3},(k,W,H,s,out)=>{
    const magnetic=s.kind==="magnetic", nullWave=s.kind==="wave", tilted=s.kind==="tilted";
    const ey=magnetic?0.5:1, by=tilted?0.4:0, bz=magnetic||nullWave?1:0.5;
    const g=1/Math.sqrt(1-s.beta*s.beta);
    const e=[g*(ey-s.beta*bz),g*s.beta*by], b=[g*by,g*(bz-s.beta*ey)];
    const cx=W/2, cy=H/2, reach=0.36*Math.min(W,H), scale=reach/Math.max(1,Math.hypot(...e),Math.hypot(...b));
    k.strokeStyle=C.line; k.lineWidth=1.3; k.beginPath();
    k.moveTo(cx-reach,cy); k.lineTo(cx+reach,cy); k.moveTo(cx,cy-reach); k.lineTo(cx,cy+reach); k.stroke();
    label(k,"y",cx+reach+4,cy+3,{color:C.ink}); label(k,"z",cx+3,cy-reach-4,{color:C.ink});
    function arrow(vector,color) {
      const dx=scale*vector[0],dy=-scale*vector[1],len=Math.hypot(dx,dy);
      if(len<2) {dot(k,cx,cy,3.5,color);return;}
      const x=cx+dx,y=cy+dy,nx=dx/len,ny=dy/len,h=Math.min(9,len/3);
      k.strokeStyle=color;k.lineWidth=2.6;k.beginPath();k.moveTo(cx,cy);k.lineTo(x,y);
      k.lineTo(x-h*nx+0.5*h*ny,y-h*ny-0.5*h*nx);k.moveTo(x,y);k.lineTo(x-h*nx-0.5*h*ny,y-h*ny+0.5*h*nx);k.stroke();
    }
    arrow(e,C.data);arrow(b,C.accent);
    out.textContent="E′ (blue) magnitude "+fmt(Math.hypot(...e),3)+" · cB′ (orange) magnitude "+fmt(Math.hypot(...b),3)+
      " · E′² − (cB′)² = "+fmt(e[0]**2+e[1]**2-b[0]**2-b[1]**2,3)+" · E′·cB′ = "+fmt(e[0]*b[0]+e[1]*b[1],3);
  });
  L.register("physics-field-boost",fieldBoost);
  L.register("physics-field-boost-lab",fieldBoost);


  const rectangularModes={TE10:[1,0],TE20:[2,0],TE01:[0,1],TM11:[1,1]};
  const guideCutoff=experiment({mode:"TE10",freq:1.25},(k,W,H,s,out)=>{
    const [m,n]=rectangularModes[s.mode], cutoff=Math.hypot(m,n/0.6), diff=s.freq*s.freq-cutoff*cutoff;
    const wave=Math.PI*Math.sqrt(Math.abs(diff)), B=L.box(0,3,-1.12,1.28,43,26,W-62,H-70);
    axes(k,B,{xs:[0,1,2,3],ys:[-1,0,1],xl:"axial distance / wide side",yl:"normalized modal field"});
    const value=diff>=0?z=>Math.cos(wave*z):z=>Math.exp(-wave*z);
    path(k,B,samples(0,3,361,value),C.data,2.4);
    const regime=Math.abs(diff)<1e-10?"cutoff · axial wave number zero":diff>0?
      "propagating · group speed / c = "+fmt(Math.sqrt(diff)/s.freq,3):
      "evanescent · attenuation × wide side = "+fmt(wave,3);
    out.textContent=s.mode+" · cutoff / TE10 cutoff = "+fmt(cutoff,3)+" · "+regime;
  });
  L.register("physics-guide-cutoff",guideCutoff);
  L.register("physics-guide-cutoff-lab",guideCutoff);

})();
