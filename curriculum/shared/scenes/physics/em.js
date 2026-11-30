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

})();
