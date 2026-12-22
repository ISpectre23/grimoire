// Extend the open fifth and falling E–C of the invitation. Two independent
// voices share the same room. The higher one leaves every other bar empty.
function nightMusic(ctx){
  const bus=ctx.createGain(),room=ctx.createConvolver(),send=ctx.createGain();
  const response=ctx.createBuffer(2,Math.floor(ctx.sampleRate*3.2),ctx.sampleRate);
  let seed=381;
  for(let ch=0;ch<2;ch++){
    const data=response.getChannelData(ch);
    let sample=0;
    for(let i=0;i<data.length;i++){
      seed=seed*16807%2147483647;
      const t=i/ctx.sampleRate;
      sample=.64*sample+.36*(seed/1073741824-1);
      data[i]=sample*Math.min(1,t*20)*Math.exp(-2.2*t);
    }
  }
  room.buffer=response;send.gain.value=.5;
  send.connect(room).connect(bus);
  const timbre=partials=>ctx.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials));
  const bow=timbre([0,1,.24,.1,.036,.012]),harp=timbre([0,1,.32,.115,.052,.025,.013]);
  function note(midi,at,span,level,pan,plucked,detune=0){
    const tone=ctx.createOscillator(),env=ctx.createGain(),place=ctx.createStereoPanner();
    tone.setPeriodicWave(plucked?harp:bow);
    tone.frequency.value=440*2**((midi-69)/12)+detune;
    place.pan.value=pan;
    env.gain.setValueAtTime(0,at);
    if(plucked){
      env.gain.linearRampToValueAtTime(level,at+.029);
      env.gain.exponentialRampToValueAtTime(level*.28,at+span*.23);
      env.gain.exponentialRampToValueAtTime(.00002,at+span-.12);
    }else{
      env.gain.linearRampToValueAtTime(level,at+span*.33);
      env.gain.linearRampToValueAtTime(level*.79,at+span*.61);
    }
    env.gain.linearRampToValueAtTime(0,at+span);
    tone.connect(env).connect(place);place.connect(bus);place.connect(send);
    tone.start(at);tone.stop(at+span+.03);
  }
  const score=[
    [[45,52,59],[0,64,1.31,60,4.52,67]], [[41,48,57],[2.5,60,3.8,64]],
    [[48,55,62],[.6,67,1.21,71,1.88,72,5.32,64]], [[43,50,59],[]],
    [[38,45,53],[1.75,62,3.66,69,4.26,64]], [[41,48,55],[3,60]],
    [[40,47,55],[.33,59,1.6,64,4.56,67]], [[45,52,60],[1.66,71,2.38,69]],
    [[41,48,57],[0,64,2,60,4,55]], [[43,50,57],[3.3,62,4,67]],
    [[40,47,55],[.26,71,1.6,67,3.66,64]], [[45,52,59],[]],
    [[38,45,53],[.5,65,3,69,4,72]], [[41,48,55],[1.7,67,2.4,64]],
    [[43,50,60],[.4,62,1.28,59,4.53,55]], [[40,47,55],[2,59,3.68,64]]
  ];
  // A single audio clock keeps the held notes and their reverb intact when
  // playback passes from the introduction to the reader.
  let cursor=0,index=0;
  function schedule(){
    const now=ctx.currentTime;
    if(cursor<now)cursor=now+.06;
    // Reserve more than a minute of notes on the audio clock before a
    // background tab starts throttling its JavaScript timers.
    const ahead=document.hidden?72:1.35;
    while(cursor<now+ahead){
      bar(index++,cursor);
      cursor+=7.25;
    }
  }
  function bar(i,at){
    const [chord,notes]=score[i%score.length];
    chord.forEach((key,n)=>{
      const volume=[.023,.014,.009][n];
      for(const side of [-1,1])note(key,at+.22*n,10.5,volume,side*.54,false,side*(.115+n*.049));
    });
    for(let j=0;j<notes.length;j+=2){
      const pan=Math.sin(i*12+j)*.39;
      note(notes[j+1],at+.81+notes[j],5.55,j===0?.049:.035,pan,true);
    }
  }
  return {bus,bar,schedule};
}
