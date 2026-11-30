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



  const pulseSpectrum = experiment({width:1, chirp:0, view:"time"}, (k,W,H,s,out)=>{
    const timeView = s.view==="time";
    const bandwidth = Math.hypot(1,s.chirp)/(2*s.width);
    const sigma = timeView?s.width:bandwidth;
    const extent = Math.max(4,3*sigma);
    const B = L.box(-extent,extent,0,1.22,47,26,W-67,H-70);
    axes(k,B,{xs:[-2,0,2],ys:[0,0.5,1],xl:timeView?"time":"angular frequency offset",yl:"relative intensity"});
    path(k,B,samples(-extent,extent,301,x=>Math.exp(-0.5*(x/sigma)**2)),C.data,2.5);
    for (const x of [-sigma,sigma]) {
      path(k,B,[[x,0],[x,Math.exp(-0.5)]],C.accent,1.5,[4,3]);
      dot(k,B.X(x),B.Y(Math.exp(-0.5)),3.5,C.accent);
    }
    out.textContent = "RMS duration "+fmt(s.width,3)+" · RMS bandwidth "+fmt(bandwidth,3)+
      " · product "+fmt(s.width*bandwidth,3)+" · dashed lines mark one RMS width";
  });
  L.register("physics-pulse-spectrum",pulseSpectrum);
  L.register("physics-pulse-spectrum-lab",pulseSpectrum);



  const groupPacket = experiment({time:3, curvature:0.5}, (k,W,H,s,out)=>{
    const u = s.curvature*s.time/2;
    const width = Math.hypot(1,u);
    const B = L.box(-8,16,-1.22,1.33,48,26,W-68,H-70);
    axes(k,B,{xs:[-8,0,8,16],ys:[-1,0,1],xl:"position",yl:"wave amplitude"});
    const magnitude = x=>Math.exp(-((x-s.time)**2)/(4*width**2))/Math.sqrt(width);
    const phase = x=>3*x-4*s.time - Math.atan(u)/2 + u*(x-s.time)**2/(4*width**2);
    path(k,B,samples(-8,16,701,x=>magnitude(x)*Math.cos(phase(x))),C.data,1.9);
    for(const sign of [-1,1]){
      path(k,B,samples(-8,16,251,x=>sign*magnitude(x)),C.accent,1.6,[5,3]);
    }
    dot(k,B.X(s.time),B.Y(magnitude(s.time)),4,C.accent);
    out.textContent = "Envelope centre "+fmt(s.time,2)+" · intensity RMS width "+fmt(width,3)+
      " · group speed 1 · phase speed at central wave number 4/3";
  });
  L.register("physics-group-packet",groupPacket);
  L.register("physics-group-packet-lab",groupPacket);



  const fringeVisibility = experiment({delay:1,ratio:1}, (k,W,H,s,out)=>{
    const coherence = Math.exp(-(s.delay**2)/2);
    const contrast = 2*Math.sqrt(s.ratio)*coherence/(1+s.ratio);
    const B = L.box(0,3,0,2.32,49,26,W-70,H-70);
    axes(k,B,{xs:[0,1,2,3],ys:[0,1,2],xl:"phase scan (turns)",yl:"relative intensity"});
    path(k,B,[[0,1],[3,1]],C.muted,1.2,[4,4]);
    path(k,B,samples(0,3,361,x=>1+contrast*Math.cos(2*Math.PI*x)),C.data,2.5);
    dot(k,B.X(1),B.Y(1+contrast),4,C.accent);
    dot(k,B.X(1.5),B.Y(1-contrast),4,C.accent);
    out.textContent = "Degree of coherence "+fmt(coherence,3)+" · fringe visibility "+fmt(contrast,3)+
      " · minimum "+fmt(1-contrast,3)+" · maximum "+fmt(1+contrast,3);
  });
  L.register("physics-fringe-visibility",fringeVisibility);
  L.register("physics-fringe-visibility-lab",fringeVisibility);



  const wavefrontTrain = experiment({mach:0.4, age:5}, (k,W,H,s,out)=>{
    const cx = W*0.72, cy = H*0.48;
    const unit = Math.min((W-24)/24,(H-60)/13);
    k.save();
    k.beginPath(); k.rect(8,20,W-16,H-45); k.clip();
    for(let age=s.age;age>=1;age--){
      k.beginPath(); k.strokeStyle=C.data; k.lineWidth=1.7;
      k.arc(cx-s.mach*age*unit,cy,age*unit,0,2*Math.PI); k.stroke();
      dot(k,cx-s.mach*age*unit,cy,2.5,C.muted);
    }
    if(s.mach>1){
      const x = s.age*(-s.mach+1/s.mach);
      const y = s.age*Math.sqrt(1-1/s.mach**2);
      k.strokeStyle=C.accent; k.lineWidth=2; k.setLineDash([5,3]);
      for (const sign of [-1,1]){
        k.beginPath(); k.moveTo(cx,cy); k.lineTo(cx+x*unit,cy+sign*y*unit); k.stroke();
      }
    }
    k.restore();
    dot(k,cx,cy,5,C.accent);
    label(k,"source now",cx+6,cy-8,{size:11});
    label(k,"Old pulses expand from their emission points",W/2,H-8,{align:"center",size:W<360?9:11});
    const observation = s.mach < 1 ? "forward f/f₀ "+fmt(1/(1-s.mach),3)+" · rear f/f₀ "+fmt(1/(1+s.mach),3) :
      (s.mach===1 ? "forward fronts coincide in this ideal geometry" : "cone half-angle "+fmt(Math.asin(1/s.mach)*180/Math.PI,2)+"°");
    out.textContent = "Source speed / wave speed "+fmt(s.mach,2)+" · "+observation;
  });
  L.register("physics-wavefront-train",wavefrontTrain);
  L.register("physics-wavefront-train-lab",wavefrontTrain);



  const opticalTransfer = experiment({cutoff:1, freq:1.5, view:"chart"}, (k,W,H,s,out)=>{
    const response = f=>Math.max(0,1-Math.abs(f)/(2*s.cutoff));
    const mtf = response(s.freq);
    if(s.view==="chart"){
      const B=L.box(-1,1,0,2.15,47,26,W-68,H-70);
      axes(k,B,{xs:[-1,0,1],ys:[0,1,2],xl:"image position",yl:"relative intensity"});
      const chart=x=>Math.cos(2*Math.PI*s.freq*x);
      path(k,B,samples(-1,1,361,x=>1+0.8*chart(x)),C.muted,1.5,[5,3]);
      path(k,B,samples(-1,1,361,x=>1+0.8*mtf*chart(x)),C.data,2.4);
    } else {
      const hi=Math.max(3.4,2.3*s.cutoff);
      const B=L.box(0,hi,0,1.15,47,26,W-68,H-70);
      axes(k,B,{xs:[0,s.cutoff,2*s.cutoff],ys:[0,0.5,1],fx:v=>fmt(v,1),xl:"spatial frequency",yl:"contrast transfer"});
      path(k,B,[[0,1],[2*s.cutoff,0],[hi,0]],C.data,2.4);
      dot(k,B.X(s.freq),B.Y(mtf),5,C.accent);
    }
    out.textContent="Dashed: object · solid: image (chart view) · transfer "+fmt(mtf,3)+
      " · input contrast 0.800 · output contrast "+fmt(0.8*mtf,3);
  });
  L.register("physics-optical-transfer",opticalTransfer);
  L.register("physics-optical-transfer-lab",opticalTransfer);



  const thinLens = experiment({u:2}, (k,W,H,s,out)=>{
    const {u}=s, h=0.5;
    const B=L.box(-3.7,4.2,-2,2,34,20,W-54,H-59);
    axes(k,B,{xs:[-3,-1,0,1,3],ys:[],xl:"distance / focal length",yl:"ray height"});
    k.save();
    k.beginPath(); k.rect(B.left,B.top,B.width,B.height); k.clip();
    path(k,B,[[-3.7,0],[4.2,0]],C.muted,1);
    path(k,B,[[0,-1.7],[0,1.7]],C.ink,2.2);
    path(k,B,[[-u,0],[-u,h]],C.accent,3);
    dot(k,B.X(-u),B.Y(h),4,C.accent);
    const parallel = Math.abs(u-1)<1e-8;
    const v=parallel?Infinity:u/(u-1);
    for (const [atLens,slope] of [[h,-h],[0,-h/u]]){
      path(k,B,[[-u,h],[0,atLens],[4.2,atLens+slope*4.2]],C.data,1.8);
      if(v<0) path(k,B,[[0,atLens],[-3.7,atLens-3.7*slope]],C.muted,1.4,[4,3]);
    }
    if(Number.isFinite(v) && v>=-3.7 && v<=4.2){
      path(k,B,[[v,0],[v,-v*h/u]],C.accent,2.1);
      dot(k,B.X(v),B.Y(-v*h/u),4,C.accent);
    }
    k.restore();
    out.textContent=parallel?"Object at the front focal plane · emerging rays parallel · image at infinity":
      (v>0?"Real":"Virtual")+" image at v/f = "+fmt(v,3)+" · magnification "+fmt(-v/u,3)+
      ((v< -3.7 || v>4.2)?" · image lies beyond plot":"");
  });
  L.register("physics-thin-lens",thinLens);
  L.register("physics-thin-lens-lab",thinLens);



  const slitArray = experiment({count:4, fraction:0.5}, (k,W,H,s,out)=>{
    const sinc=x=>Math.abs(x)<1e-8?1:Math.sin(Math.PI*x)/(Math.PI*x);
    const envelope=q=>sinc(s.fraction*q)**2;
    const intensity=q=>{
      let real=0,imag=0;
      for(let j=0;j<s.count;j++){
        const phase=2*Math.PI*q*j;
        real+=Math.cos(phase); imag+=Math.sin(phase);
      }
      return envelope(q)*(real*real+imag*imag)/(s.count*s.count);
    };
    const B=L.box(-2.5,2.5,0,1.20,46,26,W-66,H-70);
    axes(k,B,{xs:[-2,-1,0,1,2],ys:[0,0.5,1],xl:"d sin θ / λ",yl:"relative intensity"});
    path(k,B,samples(-2.5,2.5,701,envelope),C.muted,1.6,[5,3]);
    path(k,B,samples(-2.5,2.5,701,intensity),C.data,2.2);
    out.textContent="Slits "+s.count+" · first array null at q = "+fmt(1/s.count,3)+
      " · first envelope zero at |q| = "+fmt(1/s.fraction,3)+" · solid: array · dashed: one slit";
  });
  L.register("physics-slit-array",slitArray);
  L.register("physics-slit-array-lab",slitArray);



  const layerMedium = experiment({fraction:0.5}, (k,W,H,s,out)=>{
    const parallel=f=>2+6*f;
    const normal=f=>1/(f/8+(1-f)/2);
    const B=L.box(0,1,1,9,48,26,W-68,H-70);
    axes(k,B,{xs:[0,0.5,1],ys:[2,5,8],xl:"fraction of dielectric A",yl:"relative permittivity"});
    path(k,B,samples(0,1,151,parallel),C.data,2.4);
    path(k,B,samples(0,1,151,normal),C.accent,2.3,[5,3]);
    for(const [fn,color] of [[parallel,C.data],[normal,C.accent]]){
      dot(k,B.X(s.fraction),B.Y(fn(s.fraction)),4.7,color);
    }
    out.textContent="A fraction "+fmt(s.fraction,2)+" · parallel (solid) "+fmt(parallel(s.fraction),3)+
      " · normal (dashed) "+fmt(normal(s.fraction),3);
  });
  L.register("physics-layer-medium",layerMedium);
  L.register("physics-layer-medium-lab",layerMedium);



  const photonOverlap = experiment({delay:0, overlap:0.9}, (k,W,H,s,out)=>{
    const probability=x=>0.5*(1-s.overlap*Math.exp(-x*x/4));
    const B=L.box(-5,5,-0.03,0.64,50,26,W-70,H-70);
    axes(k,B,{xs:[-4,-2,0,2,4],ys:[0,0.25,0.5],xl:"delay / photon duration",yl:"coincidence probability"});
    path(k,B,[[-5,0.5],[5,0.5]],C.muted,1.3,[4,3]);
    path(k,B,samples(-5,5,301,probability),C.data,2.4);
    dot(k,B.X(s.delay),B.Y(probability(s.delay)),5,C.accent);
    out.textContent="Selected delay "+fmt(s.delay,2)+" · internal overlap² "+fmt(s.overlap,2)+
      " · coincidence probability "+fmt(probability(s.delay),4)+" · distinguishable baseline 0.5";
  });
  L.register("physics-photon-overlap",photonOverlap);
  L.register("physics-photon-overlap-lab",photonOverlap);



  function starPair(root) {
    const state={sep:1.22, aperture:1};
    const cv=root.querySelector("canvas");
    const out=root.querySelector("[data-role=readout]");
    knobs(root,state,2);
    // The circular-pupil amplitude is 2 J1(z)/z; use its convergent power series.
    function airy(z) {
      let sum=1,term=1;
      for(let j=1;j<=36;j++){
        term*=-z*z/(4*j*(j+1));
        sum+=term;
        if(Math.abs(term)<1e-15) break;
      }
      return sum*sum;
    }
    let oldKey, points, peak, centre;
    function draw(){
      const key=state.sep+"/"+state.aperture;
      if(key!==oldKey){
        const signal=x=>airy(Math.PI*state.aperture*(x-state.sep/2))+airy(Math.PI*state.aperture*(x+state.sep/2));
        points=samples(-3,3,481,signal);
        peak=Math.max(...points.map(p=>p[1]));
        centre=signal(0);
        oldKey=key;
      }
      const {k,W,H}=shape(cv,0.44,0.83);
      const B=L.box(-3,3,0,2.28,47,26,W-68,H-70);
      axes(k,B,{xs:[-2,0,2],ys:[0,1,2],xl:"angle in λ/D₀",yl:"relative intensity"});
      path(k,B,points,C.data,2.4);
      for(const sign of [-1,1]){
        const x=sign*state.sep/2;
        path(k,B,[[x,0],[x,0.15]],C.accent,2.2);
      }
      out.textContent="Separation "+fmt(state.sep,2)+" λ/D₀ · Rayleigh spacing "+fmt(1.21967/state.aperture,3)+
        " λ/D₀ · centre / peak "+fmt(centre/peak,3)+" · ticks mark star positions";
    }
    return {el:root,tick:draw};
  }
  L.register("physics-star-pair",starPair);
  L.register("physics-star-pair-lab",starPair);



  const filmReflection = experiment({index:1.5, thickness:0.25}, (k,W,H,s,out)=>{
    const a=(1-s.index)/(1+s.index), b=(s.index-2.25)/(s.index+2.25);
    function reflect(q) {
      const cross=2*a*b*Math.cos(4*Math.PI*q);
      return Math.max(0,(a*a+b*b+cross)/(1+a*a*b*b+cross));
    }
    const B=L.box(0,0.5,-0.012,0.22,50,26,W-70,H-70);
    axes(k,B,{xs:[0,0.25,0.5],ys:[0,0.1,0.2],xl:"film optical thickness / λ",yl:"reflected power fraction"});
    path(k,B,samples(0,0.5,251,reflect),C.data,2.4);
    const value=reflect(s.thickness);
    dot(k,B.X(s.thickness),B.Y(value),5,C.accent);
    out.textContent="Film index "+fmt(s.index,2)+" · nd/λ "+fmt(s.thickness,3)+
      " · reflected fraction "+fmt(value,4)+" · transmitted fraction "+fmt(1-value,4);
  });
  L.register("physics-film-reflection",filmReflection);
  L.register("physics-film-reflection-lab",filmReflection);



  const solitonCollision = experiment({time:0}, (k,W,H,s,out)=>{
    const k1=0.85,k2=0.5;
    const rates=[0,2*k1,2*k2,2*(k1+k2)];
    const coupling=2*Math.log((k1-k2)/(k1+k2));
    function field(x){
      const e1=2*k1*(x-4*k1*k1*s.time), e2=2*k2*(x-4*k2*k2*s.time);
      const logs=[0,e1,e2,e1+e2+coupling];
      const max=Math.max(...logs), weights=logs.map(y=>Math.exp(y-max));
      const total=weights.reduce((a,b)=>a+b,0);
      const avg=rates.reduce((a,v,i)=>a+v*weights[i]/total,0);
      return 2*rates.reduce((a,v,i)=>a+(v-avg)**2*weights[i]/total,0);
    }
    const B=L.box(-17,21,0,1.78,46,26,W-66,H-70);
    axes(k,B,{xs:[-15,0,15],ys:[0,0.5,1,1.5],xl:"dimensionless position",yl:"KdV field u"});
    const line=samples(-17,21,481,field);
    path(k,B,line,C.data,2.4);
    out.textContent="Time "+fmt(s.time,2)+" · peak in window "+fmt(Math.max(...line.map(p=>p[1])),3)+
      " · isolated speeds 2.89 and 1.00 · conserved total area 5.40";
  });
  L.register("physics-soliton-collision",solitonCollision);
  L.register("physics-soliton-collision-lab",solitonCollision);



  const pipeModes=experiment({mode:1, length:1, ends:"open"},(k,W,H,s,out)=>{
    const rigid=s.ends==="rigid";
    const kL=rigid?(s.mode-0.5)*Math.PI:s.mode*Math.PI;
    const pressure=x=>rigid?Math.cos(kL*x):Math.sin(kL*x);
    const velocity=x=>rigid?Math.sin(kL*x):-Math.cos(kL*x);
    const B=L.box(0,1,-1.23,1.35,46,26,W-66,H-70);
    axes(k,B,{xs:[0,0.5,1],ys:[-1,0,1],xl:"position / pipe length",yl:"signed mode shape"});
    path(k,B,samples(0,1,301,pressure),C.data,2.4);
    path(k,B,samples(0,1,301,velocity),C.accent,1.8,[5,3]);
    const c=Math.sqrt(1.4*287.05*293.15);
    out.textContent="Mode "+s.mode+" · f = "+fmt(c*kL/(2*Math.PI*s.length),2)+
      " Hz · solid: pressure · dashed: particle velocity (quarter-period offset)";
  });
  L.register("physics-pipe-modes",pipeModes);
  L.register("physics-pipe-modes-lab",pipeModes);


  const drumModes = {
    "m01":[0,1,2.40482556], "m11":[1,1,3.83170597],
    "m21":[2,1,5.13562230], "m02":[0,2,5.52007811]
  };

  function drumBessel(m,z) {
    let term = m === 0 ? 1 : (m === 1 ? z/2 : z*z/8);
    let value = term;
    for (let j=1;j<=16;j++) {
      term *= -z*z/(4*j*(m+j));
      value += term;
    }
    return value;
  }

  const drumShapes=experiment({mode:"m11",phase:0},(k,W,H,s,out)=>{
    const [m,n,root]=drumModes[s.mode];
    const key=[s.mode,s.phase,C.data,C.accent].join("/");
    if (key !== s.lastKey) {
      const raster=document.createElement("canvas");
      const size=110;
      raster.width=size; raster.height=size;
      const g=raster.getContext("2d");
      const phaseFactor=Math.cos(s.phase*Math.PI/180);
      for(let j=0;j<size;j++) {
        for(let i=0;i<size;i++) {
          const x=(2*i+1)/size-1, y=1-(2*j+1)/size;
          const r=Math.hypot(x,y);
          if(r>1) continue;
          const u=drumBessel(m,root*r)*Math.cos(m*Math.atan2(y,x))*phaseFactor;
          g.globalAlpha=Math.min(1,Math.abs(u)/(m===0?1:m===1?0.582:0.487));
          g.fillStyle=u>=0 ? C.data : C.accent;
          g.fillRect(i,j,1,1);
        }
      }
      s.lastKey=key; s.raster=raster;
    }
    const centerX=W/2, centerY=H/2, radius=Math.min(H,W)*0.44;
    k.drawImage(s.raster,centerX-radius,centerY-radius,2*radius,2*radius);
    k.beginPath(); k.arc(centerX,centerY,radius,0,2*Math.PI);
    k.strokeStyle=C.ink; k.lineWidth=1.3; k.stroke();
    out.textContent="Mode ("+m+", "+n+") · frequency / fundamental = "+fmt(root/drumModes["m01"][2],3)+
      " · "+m+" nodal diameter"+(m===1?"":"s")+" · "+(n-1)+" internal nodal ring"+(n===2?"":"s");
  });
  L.register("physics-drum-shapes",drumShapes);
  L.register("physics-drum-shapes-lab",drumShapes);


  function speckleEnsemble(exposures,seed) {
    // An exponential sample is the intensity of a circular Gaussian field
    // with unit mean intensity. Each column is a different independent exposure.
    const bins=Array(35).fill(0), count=4096, width=0.14;
    let state=seed, sum=0, squares=0;
    for(let i=0;i<count;i++) {
      let intensity=0;
      for(let j=0;j<exposures;j++) {
        state=(Math.imul(1664525,state)+1013904223)>>>0;
        intensity -= Math.log((state+0.5)/4294967296)/exposures;
      }
      sum += intensity;
      squares += intensity*intensity;
      const bin=Math.floor(intensity/width);
      if(bin<bins.length) bins[bin]++;
    }
    const mean=sum/count;
    return {bins:bins.map(n=>n/(count*width)), width, contrast:Math.sqrt(squares/count-mean*mean)/mean};
  }

  const speckleContrast=experiment({exposures:1,seed:1},(k,W,H,s,out)=>{
    const m=s.exposures, key=m+"/"+s.seed;
    if(key!==s.previous) {
      s.ensemble=speckleEnsemble(m,s.seed);
      s.previous=key;
    }
    const {bins,width,contrast}=s.ensemble;
    const B=L.box(0,4.9,0,1.5,46,28,W-62,H-72);
    axes(k,B,{xs:[0,1,2,3,4],ys:[0,0.5,1,1.5],xl:"intensity / ensemble mean",yl:"probability density"});
    k.fillStyle=C.data; k.globalAlpha=0.5;
    bins.forEach((height,i)=>k.fillRect(B.X(i*width),B.Y(height),B.X(width)-B.X(0)-0.6,B.Y(0)-B.Y(height)));
    k.globalAlpha=1;
    let factorial=1;
    for(let j=2;j<m;j++) factorial*=j;
    const density=x=>Math.pow(m,m)*Math.pow(x,m-1)*Math.exp(-m*x)/factorial;
    path(k,B,samples(0,4.9,241,density),C.accent,2.1);
    out.textContent="Independent exposures: "+m+" · measured contrast "+fmt(contrast,3)+
      " · predicted "+fmt(1/Math.sqrt(m),3)+" · bars: samples · curve: theory";
  });
  L.register("physics-speckle-contrast",speckleContrast);
  L.register("physics-speckle-contrast-lab",speckleContrast);


  function pluckExtension(x,a) {
    const wrapped=((x%2)+2)%2, folded=Math.min(wrapped,2-wrapped);
    return (wrapped<=1?1:-1)*Math.min(folded/a,(1-folded)/(1-a));
  }

  const pluckedString=experiment({pluck:0.33,time:0,view:"motion"},(k,W,H,s,out)=>{
    const a=s.pluck, t=s.time;
    if(s.view==="motion") {
      const B=L.box(0,1,-1.12,1.15,43,26,W-63,H-70);
      axes(k,B,{xs:[0,0.5,1],ys:[-1,0,1],xl:"position / length",yl:"displacement / initial height"});
      path(k,B,samples(0,1,301,x=>pluckExtension(x,a)),C.muted,1,[4,3]);
      path(k,B,samples(0,1,501,x=>(pluckExtension(x-t,a)+pluckExtension(x+t,a))/2),C.data,2.4);
      dot(k,B.X(0),B.Y(0),3.4,C.ink); dot(k,B.X(1),B.Y(0),3.4,C.ink);
      out.textContent="Time = "+fmt(t,2)+" length / wave speed · solid: current string · dashed: initial pluck";
    } else {
      const B=L.box(0,9,-1,1,43,26,W-63,H-70);
      axes(k,B,{xs:[2,4,6,8],ys:[-1,0,1],xl:"harmonic number",yl:"signed modal displacement"});
      for(let n=1;n<=8;n++) {
        const initial=2*Math.sin(n*Math.PI*a)/(a*(1-a)*(n*Math.PI)**2);
        const value=initial*Math.cos(n*Math.PI*t);
        path(k,B,[[n,0],[n,value]],C.data,2.5);
        dot(k,B.X(n),B.Y(value),3.4,C.accent);
      }
      out.textContent="Eight mode coordinates at time "+fmt(t,2)+" · pluck position = "+fmt(a,2)+" of the length";
    }
  });
  L.register("physics-plucked-string",pluckedString);
  L.register("physics-plucked-string-lab",pluckedString);

})();
