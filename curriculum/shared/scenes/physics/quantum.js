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

})();
