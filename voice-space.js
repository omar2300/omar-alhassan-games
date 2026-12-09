// Minimap X runs to the right and map depth runs down. The listener faces
// north (-Z), with +Y reserved for height in Web Audio's coordinate system.
export const fullDistance=20, silentDistance=120;

export function createVoiceSpace(context) {
  const listener=context.listener;
  if(listener.forwardZ){
    listener.forwardX.value=0;listener.forwardY.value=0;listener.forwardZ.value=-1;
    listener.upX.value=0;listener.upY.value=1;listener.upZ.value=0;
  }else if(listener.setOrientation){
    listener.setOrientation(0,0,-1,0,1,0);
  }
  const panner=context.createPanner();
  panner.panningModel='HRTF';
  panner.distanceModel='linear';
  panner.refDistance=fullDistance;panner.maxDistance=silentDistance;panner.rolloffFactor=1;
  return {
    input:panner,
    move(right,depth){
      if(panner.positionX){
        panner.positionX.value=right;panner.positionY.value=0;panner.positionZ.value=depth;
      }else panner.setPosition(right,0,depth);
    }
  };
}

export function radioCheck(context) {
  const frames=Math.ceil(context.sampleRate*.32);
  const buffer=context.createBuffer(1,frames,context.sampleRate),channel=buffer.getChannelData(0);
  let seed=3391,low=0;
  for(let i=0;i<frames;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    low=.65*low+.35*(seed/2147483648-1);
    const t=i/context.sampleRate,attack=t<.13?t:t-.13;
    const tone=Math.sin(2*Math.PI*(t<.13?660:900)*attack);
    channel[i]=(.63*low+.18*tone)*Math.min(1,attack/.004)*Math.exp(-attack*26);
  }
  return buffer;
}
