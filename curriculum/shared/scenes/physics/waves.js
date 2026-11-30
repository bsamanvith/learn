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

})();
