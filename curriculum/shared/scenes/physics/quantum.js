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


  const spinAddition=experiment({theta:45,phase:60,view:"coupled"},(k,W,H,s,out)=>{
    const a=s.theta*Math.PI/180,p=s.phase*Math.PI/180, singlet=(1-Math.sin(2*a)*Math.cos(p))/2;
    const coupled=s.view==="coupled", probs=coupled?[singlet,1-singlet]:[Math.cos(a)**2,Math.sin(a)**2];
    const names=coupled?["j = 0","j = 1"]:["↑↓","↓↑"];
    const B=L.box(0,2,0,1.22,46,25,W-68,H-73);
    axes(k,B,{xs:[],ys:[0,0.5,1],yl:"outcome probability"});
    probs.forEach((v,i)=>{
      k.fillStyle=i===0?C.data:C.accent;
      k.fillRect(B.X(i+0.25),B.Y(v),B.X(0.75)-B.X(0.25),Math.max(1,B.Y(0)-B.Y(v)));
      label(k,names[i],B.X(i+0.5),B.Y(0)+17,{align:"center",color:C.ink});
    });
    out.textContent="Total m = 0 · P(singlet) = "+fmt(singlet,3)+" · P(triplet) = "+fmt(1-singlet,3)+
      " · ⟨J²⟩ / ℏ² = "+fmt(2*(1-singlet),3);
  });
  L.register("physics-spin-addition",spinAddition);
  L.register("physics-spin-addition-lab",spinAddition);


  const qubitDephasing=experiment({rate:1,time:1,protocol:"markov"},(k,W,H,s,out)=>{
    const markov=s.protocol==="markov";
    const coherence=t=>markov?Math.exp(-s.rate*t):Math.cos(s.rate*t);
    const B=L.box(0,6,-0.07,1.2,46,25,W-66,H-69);
    axes(k,B,{xs:[0,2,4,6],ys:[0,0.5,1],xl:"scaled time",yl:"fringe visibility and purity"});
    const purity=t=>(1+coherence(t)**2)/2;
    path(k,B,samples(0,6,301,t=>Math.abs(coherence(t))),C.data,2.4);
    path(k,B,samples(0,6,301,purity),C.accent,1.9,[4,3]);
    dot(k,B.X(s.time),B.Y(Math.abs(coherence(s.time))),3.6,C.data);
    dot(k,B.X(s.time),B.Y(purity(s.time)),3.4,C.accent);
    out.textContent="Solid: visibility = "+fmt(Math.abs(coherence(s.time)),3)+" · dashed: purity = "+fmt(purity(s.time),3)+
      " · P(+) = "+fmt((1+coherence(s.time))/2,3)+" · z populations = ½, ½";
  });
  L.register("physics-qubit-dephasing",qubitDephasing);
  L.register("physics-qubit-dephasing-lab",qubitDephasing);


  const blochMixture=experiment({weight:0.5,angle:110},(k,W,H,s,out)=>{
    const a=s.angle*Math.PI/180, p=s.weight, v=[Math.sin(a),Math.cos(a)];
    const bx=(1-p)*v[0],bz=p+(1-p)*v[1], len=Math.min(1,Math.hypot(bx,bz));
    const radius=0.38*Math.min(W,H), cx=W/2,cy=H/2, X=x=>cx+radius*x,Y=z=>cy-radius*z;
    k.beginPath();k.arc(cx,cy,radius,0,2*Math.PI);k.strokeStyle=C.muted;k.lineWidth=1.1;k.stroke();
    function line(x0,z0,x1,z1,color,width,dash=[]) {
      k.save();k.beginPath();k.moveTo(X(x0),Y(z0));k.lineTo(X(x1),Y(z1));
      k.strokeStyle=color;k.lineWidth=width;k.setLineDash(dash);k.stroke();k.restore();
    }
    line(-1,0,1,0,C.line,1);line(0,-1,0,1,C.line,1);
    line(0,1,v[0],v[1],C.muted,1.4,[3,3]);line(0,0,bx,bz,C.data,2.6);
    dot(k,X(0),Y(1),3.5,C.ink);dot(k,X(v[0]),Y(v[1]),3.5,C.ink);dot(k,X(bx),Y(bz),4,C.accent);
    label(k,"z",X(0)+4,Y(1)-5,{color:C.ink});label(k,"x",X(1)+5,Y(0)+3,{color:C.ink});
    const plus=(1+len)/2,minus=(1-len)/2;
    const info=x=>x>0?-x*Math.log2(x):0;
    out.textContent="Eigenvalues "+fmt(plus,3)+", "+fmt(minus,3)+" · purity "+fmt((1+len*len)/2,3)+
      " · entropy "+fmt(info(plus)+info(minus),3)+" bits · dot: mixture";
  });
  L.register("physics-bloch-mixture",blochMixture);
  L.register("physics-bloch-mixture-lab",blochMixture);


  const bellCorrelations=experiment({visibility:1,angle:45},(k,W,H,s,out)=>{
    const value=deg=>2*s.visibility*(Math.cos(deg*Math.PI/180)+Math.sin(deg*Math.PI/180));
    const B=L.box(0,90,0,3.2,43,26,W-65,H-70);
    axes(k,B,{xs:[0,45,90],ys:[0,1,2,3],xl:"Bob's symmetric tilt / deg",yl:"CHSH combination S"});
    path(k,B,[[0,2],[90,2]],C.accent,1.7,[5,3]);
    path(k,B,samples(0,90,181,value),C.data,2.4);
    dot(k,B.X(s.angle),B.Y(value(s.angle)),4,C.ink);
    out.textContent="S = "+fmt(value(s.angle),3)+" · dashed: local bound 2 · local P(+) = 0.500 · Bell-state fraction in preparation = "+
      fmt(s.visibility,2);
  });
  L.register("physics-bell-correlations",bellCorrelations);
  L.register("physics-bell-correlations-lab",bellCorrelations);


  function hydrogenRadial(x,name) {
    if(name==="1s") return 2*Math.exp(-x);
    if(name==="2s") return (2-x)*Math.exp(-x/2)/(2*Math.SQRT2);
    return x*Math.exp(-x/2)/(2*Math.sqrt(6));
  }
  const hydrogenRadius=experiment({orbital:"1s",probe:2},(k,W,H,s,out)=>{
    const second=s.orbital!=="1s", high=second?0.23:0.65, extent=second?16:8;
    const P=x=>(x*hydrogenRadial(x,s.orbital))**2;
    const B=L.box(0,extent,0,high,46,26,W-67,H-70);
    axes(k,B,{xs:second?[0,4,8,12,16]:[0,2,4,6,8],ys:second?[0,0.1,0.2]:[0,0.25,0.5],xl:"radius / Bohr length",yl:"radial probability density"});
    path(k,B,samples(0,extent,321,P),C.data,2.5);
    const radius=s.probe;
    if(radius<=extent) dot(k,B.X(radius),B.Y(P(radius)),3.7,C.accent);
    let prob=0, n=240;
    for(let i=0;i<=n;i++) prob+=(i===0||i===n?1:(i%2?4:2))*P(i*radius/n);
    out.textContent=s.orbital+" · probe r/a = "+fmt(radius,2)+" · probability inside probe = "+fmt(prob*radius/(3*n),3)+
      " · radial nodes away from origin: "+(s.orbital==="2s"?1:0);
  });
  L.register("physics-hydrogen-radius",hydrogenRadius);
  L.register("physics-hydrogen-radius-lab",hydrogenRadius);

})();
