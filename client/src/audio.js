export async function renderMix(tracks,onProgress=()=>{}) {
  if(!tracks.length) throw new Error('Add at least one audio track.');
  const ctx=new (window.AudioContext||window.webkitAudioContext)();
  const decoded=[];
  for(let i=0;i<tracks.length;i++){const t=tracks[i];const buf=await ctx.decodeAudioData(await t.file.arrayBuffer());decoded.push({track:t,buffer:buf});onProgress((i+1)/tracks.length*35);}
  const duration=Math.max(...decoded.map(({track,buffer})=>{
    const start=Math.max(0,Math.min(track.trimStart,buffer.duration));
    const end=track.trimEnd>0?Math.min(track.trimEnd,buffer.duration):buffer.duration;
    return Math.max(0,end-start)+track.offset;
  }));
  if(!Number.isFinite(duration)||duration<=0)throw new Error('The selected trim ranges are empty.');
  const sampleRate=44100,frames=Math.ceil(duration*sampleRate),channels=2;
  const offline=new OfflineAudioContext(channels,frames,sampleRate);
  decoded.forEach(({track,buffer})=>{
    const src=offline.createBufferSource();src.buffer=buffer;
    const gain=offline.createGain();gain.gain.value=track.muted?0:track.volume;
    src.connect(gain).connect(offline.destination);
    const start=Math.max(0,Math.min(track.trimStart,buffer.duration));
    const end=track.trimEnd>0?Math.min(track.trimEnd,buffer.duration):buffer.duration;
    if(end<=start)throw new Error(`Track “${track.name}” needs an end time after its start time.`);
    src.start(track.offset,start,end-start);
  });
  const rendered=await offline.startRendering();onProgress(80);
  const wav=audioBufferToWav(rendered);onProgress(100);await ctx.close();return new Blob([wav],{type:'audio/wav'});
}
function audioBufferToWav(buffer){
 const channels=buffer.numberOfChannels,length=buffer.length,rate=buffer.sampleRate,bits=16,block=channels*bits/8,dataSize=length*block;
 const out=new ArrayBuffer(44+dataSize),v=new DataView(out);let p=0;
 const str=s=>{for(let i=0;i<s.length;i++)v.setUint8(p++,s.charCodeAt(i));};
 str('RIFF');v.setUint32(p,36+dataSize,true);p+=4;str('WAVE');str('fmt ');v.setUint32(p,16,true);p+=4;v.setUint16(p,1,true);p+=2;v.setUint16(p,channels,true);p+=2;v.setUint32(p,rate,true);p+=4;v.setUint32(p,rate*block,true);p+=4;v.setUint16(p,block,true);p+=2;v.setUint16(p,bits,true);p+=2;str('data');v.setUint32(p,dataSize,true);p+=4;
 const data=Array.from({length:channels},(_,c)=>buffer.getChannelData(c));
 for(let i=0;i<length;i++)for(let c=0;c<channels;c++){let s=Math.max(-1,Math.min(1,data[c][i]));v.setInt16(p,s<0?s*0x8000:s*0x7fff,true);p+=2;}
 return out;
}
