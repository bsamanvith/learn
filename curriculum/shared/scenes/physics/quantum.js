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


  const exchangeHole=experiment({kind:"antisymmetric",mode:2,probe:0.35},(k,W,H,s,out)=>{
    const orbital=(n,x)=>Math.SQRT2*Math.sin(n*Math.PI*x);
    const a=orbital(1,s.probe), b=orbital(s.mode,s.probe), marginal=(a*a+b*b)/2;
    const density=x=>{
      const ab=a*orbital(s.mode,x), ba=b*orbital(1,x);
      if(s.kind==="incoherent") return (ab*ab+ba*ba)/(2*marginal);
      return (ab+(s.kind==="symmetric"?ba:-ba))**2/(2*marginal);
    };
    const B=L.box(0,1,0,4.45,43,25,W-63,H-70);
    axes(k,B,{xs:[0,0.5,1],ys:[0,1,2,3,4],xl:"second detection position",yl:"conditional density"});
    path(k,B,samples(0,1,251,density),C.data,2.5);
    path(k,B,[[s.probe,0],[s.probe,4]],C.accent,1.3,[4,3]);
    dot(k,B.X(s.probe),B.Y(density(s.probe)),3.6,C.accent);
    out.textContent="Mode pair 1 and "+s.mode+" · first detection at "+fmt(s.probe,2)+
      " · conditional density there = "+fmt(density(s.probe),3);
  });
  L.register("physics-exchange-hole",exchangeHole);
  L.register("physics-exchange-hole-lab",exchangeHole);


  const measurementRecord=experiment({weight:0.5,phase:0,observable:"joint"},(k,W,H,s,out)=>{
    const p=s.weight, joint=s.observable==="joint", a=s.phase*Math.PI/180;
    const coherent=joint?0.5+Math.sqrt(p*(1-p))*Math.cos(a):p;
    const mixed=joint?0.5:p;
    const B=L.box(0,2,0,1.2,44,25,W-64,H-72);
    axes(k,B,{xs:[],ys:[0,0.5,1],yl:joint?"probability of even X parity":"probability of pointer zero"});
    for(const [i,v,name,color] of [[0,coherent,"unitary record",C.data],[1,mixed,"dephased record",C.accent]]) {
      k.fillStyle=color;k.fillRect(B.X(i+0.22),B.Y(v),B.X(0.78)-B.X(0.22),Math.max(1,B.Y(0)-B.Y(v)));
      label(k,name,B.X(i+0.5),B.Y(0)+17,{align:"center",color:C.ink,size:11});
    }
    out.textContent=(joint?"Joint X parity":"Pointer Z")+" · coherent "+fmt(coherent,3)+" · dephased "+fmt(mixed,3)+
      " · initial branch weight p = "+fmt(p,2);
  });
  L.register("physics-measurement-record",measurementRecord);
  L.register("physics-measurement-record-lab",measurementRecord);


  const degenerateFilter = experiment({weight:0.6,phase:0},(k,W,H,s,out)=>{
    const p=s.weight, keep=(1+Math.cos(s.phase*Math.PI/180))/2;
    const B=L.box(0,3,0,1.16,38,24,W-56,H-72);
    axes(k,B,{xs:[],ys:[0,0.5,1],yl:"probability"});
    for(const [i,v,name,color] of [[0,p,"first +",C.ink],[1,keep,"coarse → bright",C.data],[2,0.5,"refined → bright",C.accent]]){
      const x=i+0.5;
      k.fillStyle=color;
      k.fillRect(B.X(x-0.26),B.Y(v),B.X(0.52)-B.X(0),Math.max(1,B.Y(0)-B.Y(v)));
      label(k,name,B.X(x),B.Y(0)+16,{align:"center",size:10,color:C.ink});
    }
    out.textContent="P(first +) = "+fmt(p,2)+" · conditional bright probabilities: coarse "+fmt(keep,3)+" · refined "+fmt(0.5,3);
  });
  L.register("physics-degenerate-filter",degenerateFilter);
  L.register("physics-degenerate-filter-lab",degenerateFilter);


  const pathSum=experiment({angle:1.57,steps:6,end:"return"},(k,W,H,s,out)=>{
    const n=Math.round(s.steps),odd=s.end==="switch",c=Math.cos(s.angle/n),b=Math.sin(s.angle/n);
    let binomial=1;
    const a=[];
    for(let j=0;j<=n;j++){
      if(j%2===Number(odd)) a.push([j,binomial*c**(n-j)*b**j*(odd?-1:1)*(-1)**Math.floor(j/2)]);
      binomial*= (n-j)/(j+1);
    }
    const bound=Math.max(1,...a.map(pair=>Math.abs(pair[1])))*1.12;
    const B=L.box(-0.65,n+0.65,-bound,bound,48,26,W-67,H-72);
    axes(k,B,{xs:a.map(pair=>pair[0]),ys:[0],xl:"number of flips",yl:odd?"imaginary amplitude":"real amplitude"});
    for(const [j,v] of a){
      k.fillStyle=v>=0?C.data:C.accent;
      k.fillRect(B.X(j-0.26),Math.min(B.Y(0),B.Y(v)),B.X(0.52)-B.X(0),Math.max(1,Math.abs(B.Y(v)-B.Y(0))));
    }
    const total=a.reduce((v,pair)=>v+pair[1],0);
    out.textContent="Amplitude "+fmt(total,4)+(odd?" i":"")+" · endpoint probability "+fmt(total*total,4)+" · "+n+" time slices";
  });
  L.register("physics-path-sum",pathSum);
  L.register("physics-path-sum-lab",pathSum);


  const levelShifts=experiment({gap:1,coupling:0.2},(k,W,H,s,out)=>{
    const d=s.gap,g=s.coupling, limit=1.15+0.5*d;
    const B=L.box(-1,1,-limit,limit,44,22,W-65,H-70);
    axes(k,B,{xs:[-1,0,1],ys:[-1,0,1],xl:"coupling g",yl:"energy"});
    for(const sign of [-1,1]){
      path(k,B,samples(-1,1,140,x=>sign*Math.hypot(d/2,x)),C.data,2.6);
      if(d>0){
        const extent=Math.min(1,Math.sqrt(d*(limit-d/2)));
        path(k,B,samples(-extent,extent,100,x=>sign*(d/2+x*x/d)),C.accent,1.6);
      }
      dot(k,B.X(g),B.Y(sign*Math.hypot(d/2,g)),4,C.ink);
    }
    out.textContent="Exact upper "+fmt(Math.hypot(d/2,g),4)+(d>0?" · second order "+fmt(d/2+g*g/d,4)+" · |g|/gap "+fmt(Math.abs(g)/d,2):" · degenerate subspace splitting = "+fmt(2*Math.abs(g),4));
  });
  L.register("physics-level-shifts",levelShifts);
  L.register("physics-level-shifts-lab",levelShifts);


  const searchRotation=experiment({qubits:4,marked:1,steps:2},(k,W,H,s,out)=>{
    const N=2**s.qubits,M=s.marked,a=Math.asin(Math.sqrt(M/N)),r=s.steps;
    const prob=j=>Math.sin((2*j+1)*a)**2;
    const B=L.box(-0.45,8.45,0,1.15,43,24,W-62,H-72);
    axes(k,B,{xs:[0,2,4,6,8],ys:[0,0.5,1],xl:"oracle calls",yl:"success probability"});
    for(let j=0;j<=8;j++){
      k.fillStyle=j===r?C.accent:C.data;
      k.fillRect(B.X(j-0.25),B.Y(prob(j)),B.X(0.5)-B.X(0),Math.max(1,B.Y(0)-B.Y(prob(j))));
    }
    out.textContent="N = "+N+" · marked = "+M+" · calls = "+r+" · success = "+fmt(prob(r),4);
  });
  L.register("physics-search-rotation",searchRotation);
  L.register("physics-search-rotation-lab",searchRotation);

  const paritySyndrome=experiment({mask:2,rate:0.1},(k,W,H,s,out)=>{
    const m=s.mask,p=s.rate,a=(m>>2)&1,b=(m>>1)&1,c=m&1;
    const par=[a^b,b^c],fix=[0,1,4,2][2*par[0]+par[1]];
    const B=L.box(0,3,0,1,22,26,W-44,H-60);
    for(let j=0;j<3;j++){
      const bit=1<<(2-j),x=B.X(j+0.5);
      dot(k,x,B.Y(0.63),14,(m&bit)?C.accent:C.data);
      label(k,"q"+(j+1),x,B.Y(0.63)+30,{color:C.ink,align:"center"});
      label(k,fix===bit?"apply X":"leave",x,B.Y(0.20),{color:C.ink,align:"center"});
    }
    out.textContent="Syndrome "+par.join("")+" · "+((m^fix)?"logical X":"recovered")+" · ensemble P(logical X) = "+fmt(3*p*p-2*p*p*p,4);
  });
  L.register("physics-parity-syndrome",paritySyndrome);
  L.register("physics-parity-syndrome-lab",paritySyndrome);

  const coherentPacket=experiment({radius:1,angle:0,view:"position"},(k,W,H,s,out)=>{
    const r=s.radius,t=s.angle*Math.PI/180,q=Math.sqrt(2)*r*Math.cos(t),p=-Math.sqrt(2)*r*Math.sin(t);
    if(s.view==="position"){
      const B=L.box(-6,6,0,0.66,44,26,W-63,H-74);
      axes(k,B,{xs:[-4,0,4],ys:[0,0.5],xl:"q",yl:"position density"});
      path(k,B,samples(-6,6,181,x=>Math.exp(-((x-q)**2))/Math.sqrt(Math.PI)),C.data,2.5);
      dot(k,B.X(q),B.Y(1/Math.sqrt(Math.PI)),4,C.accent);
    }else{
      const B=L.box(-0.6,14.6,0,1.08,44,26,W-63,H-74);
      axes(k,B,{xs:[0,4,8,12],ys:[0,0.5,1],xl:"occupation n",yl:"number probability"});
      let prob=Math.exp(-r*r);
      for(let n=0;n<15;n++){
        k.fillStyle=C.data;k.fillRect(B.X(n-0.3),B.Y(prob),B.X(0.6)-B.X(0),Math.max(1,B.Y(0)-B.Y(prob)));prob*=r*r/(n+1);
      }
    }
    out.textContent="Mean q "+fmt(q,3)+" · mean p "+fmt(p,3)+" · Var(q) = 0.500 · mean energy / ℏω "+fmt(r*r+0.5,3);
  });
  L.register("physics-coherent-packet",coherentPacket);
  L.register("physics-coherent-packet-lab",coherentPacket);

  const erasureRegister=experiment({erasure:0.25,weight:0.5},(k,W,H,s,out)=>{
    const h=p=>p>0&&p<1?-p*Math.log2(p)-(1-p)*Math.log2(1-p):0;
    const e=s.erasure,info=h(s.weight),bob=h(e)+(1-e)*info,env=h(e)+e*info;
    const B=L.box(0,2,0,1.76,43,25,W-65,H-74);
    axes(k,B,{xs:[],ys:[0,0.5,1,1.5],yl:"entropy / bits"});
    for(const [j,v,n,col] of [[0,bob,"receiver",C.data],[1,env,"environment",C.accent]]){
      k.fillStyle=col;k.fillRect(B.X(j+0.2),B.Y(v),B.X(0.6)-B.X(0),Math.max(1,B.Y(0)-B.Y(v)));
      label(k,n,B.X(j+0.5),B.Y(0)+17,{color:C.ink,align:"center"});
    }
    out.textContent="S(B) "+fmt(bob,3)+" · S(E) "+fmt(env,3)+" · coherent information "+fmt(bob-env,3)+" bits";
  });
  L.register("physics-erasure-register",erasureRegister);
  L.register("physics-erasure-register-lab",erasureRegister);

  const rotationKernel=experiment({angle:45,view:"kernel"},(k,W,H,s,out)=>{
    const t=s.angle*Math.PI/180, kernel=s.view==="kernel", fn=x=>kernel?(1+Math.cos(x-t))/2:Math.cos(x+t);
    const B=L.box(-Math.PI,Math.PI,kernel?-0.08:-1.2,1.2,43,24,W-62,H-74);
    axes(k,B,{xs:[-3,0,3],ys:kernel?[0,0.5,1]:[-1,0,1],xl:"input angle x / rad",yl:kernel?"squared overlap":"readout and derivative"});
    path(k,B,samples(-Math.PI,Math.PI,181,fn),C.data,2.4);
    if(!kernel) path(k,B,samples(-Math.PI,Math.PI,181,x=>-Math.sin(x+t)),C.accent,1.8,[4,3]);
    out.textContent=kernel?"Kernel at x = 0: "+fmt(fn(0),3)+" · classical feature dimension 3":"At x = 0: mean Z "+fmt(fn(0),3)+" · shift-rule gradient "+fmt(-Math.sin(t),3);
  });
  L.register("physics-rotation-kernel",rotationKernel);
  L.register("physics-rotation-kernel-lab",rotationKernel);

  const photoelectricLine=experiment({work:2,frequency:600,intensity:1},(k,W,H,s,out)=>{
    const h=0.004135667696923859,f0=s.work/h,v=h*s.frequency-s.work;
    const B=L.box(0,1100,0,3.35,44,24,W-64,H-72);
    axes(k,B,{xs:[0,500,1000],ys:[0,1,2,3],xl:"frequency / THz",yl:"stopping voltage / V"});
    path(k,B,[[f0,0],[1100,1100*h-s.work]],C.data,2.4);
    dot(k,B.X(f0),B.Y(0),4,C.data);
    if(v>=0) dot(k,B.X(s.frequency),B.Y(v),4.5,C.accent);
    out.textContent="Threshold "+fmt(f0,1)+" THz · "+(v>0?"stopping voltage "+fmt(v,3)+" V · relative electron rate "+fmt(s.intensity*600/s.frequency,2):"no positive-energy emission");
  });
  L.register("physics-photoelectric-line",photoelectricLine);
  L.register("physics-photoelectric-line-lab",photoelectricLine);

  const diracBranches=experiment({p:1,view:"energy"},(k,W,H,s,out)=>{
    const a=s.p,e=Math.hypot(1,a),energy=s.view==="energy";
    const B=L.box(-3,3,energy?-3.45:-1.16,energy?3.45:1.16,45,24,W-66,H-74);
    axes(k,B,{xs:[-3,0,3],ys:energy?[-3,0,3]:[-1,0,1],xl:"p / mc",yl:energy?"E / mc²":"group velocity / c"});
    for(const sign of [-1,1]){
      const y=x=>sign*(energy?Math.hypot(1,x):x/Math.hypot(1,x));
      path(k,B,samples(-3,3,161,y),sign>0?C.data:C.accent,2.2);
      dot(k,B.X(a),B.Y(y(a)),3.6,sign>0?C.data:C.accent);
    }
    out.textContent="Positive branch E / mc² "+fmt(e,4)+" · v / c "+fmt(a/e,4)+" · lower-component weight "+fmt((1-1/e)/2,4);
  });
  L.register("physics-dirac-branches",diracBranches);
  L.register("physics-dirac-branches-lab",diracBranches);

  const partialWaveFan=experiment({ds:45,dp:25},(k,W,H,s,out)=>{
    const d=s.ds*Math.PI/180,f=s.dp*Math.PI/180;
    const a=Math.sin(d)*Math.cos(d),b=Math.sin(d)**2,c=3*Math.sin(f)*Math.cos(f),e=3*Math.sin(f)**2;
    const intensity=mu=>(a+c*mu)**2+(b+e*mu)**2;
    const B=L.box(-1,1,0,Math.max(1,intensity(-1),intensity(1))*1.17,46,24,W-68,H-74);
    axes(k,B,{xs:[-1,0,1],ys:[0],xl:"cos θ",yl:"k² dσ/dΩ"});
    path(k,B,samples(-1,1,151,intensity),C.data,2.5);
    dot(k,B.X(1),B.Y(intensity(1)),4,C.accent);
    out.textContent="k² σ = "+fmt(4*Math.PI*(b+e),3)+" · forward "+fmt(intensity(1),3)+" · backward "+fmt(intensity(-1),3);
  });
  L.register("physics-partial-wave-fan",partialWaveFan);
  L.register("physics-partial-wave-fan-lab",partialWaveFan);

  const boxBeats=experiment({weight:0.5,phase:0,mode:"density"},(k,W,H,s,out)=>{
    const p=s.weight,b=Math.sqrt(p*(1-p)),t=s.phase*Math.PI/180,density=s.mode==="density";
    const basis=(n,x)=>Math.SQRT2*Math.sin(n*Math.PI*x);
    const F=x=>{
      const u=basis(1,x),v=basis(2,x);
      if(density) return p*u*u+(1-p)*v*v+2*b*u*v*Math.cos(t);
      return b*Math.sin(t)*(v*Math.SQRT2*Math.PI*Math.cos(Math.PI*x)-u*Math.SQRT2*2*Math.PI*Math.cos(2*Math.PI*x));
    };
    const B=L.box(0,1,density?-0.1:-7, density?4.2:7,43,24,W-65,H-72);
    axes(k,B,{xs:[0,0.5,1],ys:density?[0,2,4]:[-6,0,6],xl:"position / L",yl:density?"L × density":"current × mL²/ℏ"});
    path(k,B,samples(0,1,181,F),C.data,2.5);
    const mean=0.5-32*b*Math.cos(t)/(9*Math.PI**2);
    out.textContent="Mean x / L "+fmt(mean,4)+" · P(E₁) "+fmt(p,2)+" · P(E₂) "+fmt(1-p,2)+" · beat phase "+fmt(s.phase,0)+"°";
  });
  L.register("physics-box-beats",boxBeats);
  L.register("physics-box-beats-lab",boxBeats);
})();
