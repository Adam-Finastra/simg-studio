const MAGIC = new TextEncoder().encode('SIMGFILE');
const readU32 = (view, offset) => view.getUint32(offset, false);
export async function packSimg({imageFile,audioBlob,name='Untitled SIMG'}) {
  if(!imageFile || !audioBlob) throw new Error('Add an image and create an audio mix first.');
  const imageBytes=new Uint8Array(await imageFile.arrayBuffer());
  const audioBytes=new Uint8Array(await audioBlob.arrayBuffer());
  const manifest={format:'SIMG',version:1,name,createdAt:new Date().toISOString(),image:{fileName:imageFile.name,mimeType:imageFile.type||'application/octet-stream',byteLength:imageBytes.length},audio:{fileName:'simg-mix.wav',mimeType:'audio/wav',byteLength:audioBytes.length}};
  const json=new TextEncoder().encode(JSON.stringify(manifest));
  const header=new Uint8Array(12);header.set(MAGIC,0);new DataView(header.buffer).setUint32(8,json.length,false);
  return new Blob([header,json,imageBytes,audioBytes],{type:'application/x-simg'});
}
export async function unpackSimg(file) {
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(bytes.length<12 || new TextDecoder().decode(bytes.slice(0,8))!=='SIMGFILE') throw new Error('This file is not a supported SIMG file.');
  const manifestLength=readU32(new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),8);
  const start=12,end=start+manifestLength;
  if(end>bytes.length) throw new Error('Corrupt SIMG manifest.');
  const manifest=JSON.parse(new TextDecoder().decode(bytes.slice(start,end)));
  const imageEnd=end+manifest.image.byteLength,audioEnd=imageEnd+manifest.audio.byteLength;
  if(audioEnd!==bytes.length) throw new Error('SIMG payload lengths do not match the manifest.');
  return {manifest,image:new Blob([bytes.slice(end,imageEnd)],{type:manifest.image.mimeType}),audio:new Blob([bytes.slice(imageEnd,audioEnd)],{type:manifest.audio.mimeType})};
}
export function downloadBlob(blob,filename){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
