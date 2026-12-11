export const MAX_IMPORT_BYTES=50*1024*1024;
export async function readImportFile(file:File){
 if(file.size>MAX_IMPORT_BYTES)throw Error('This file exceeds the 50 MB import limit.');
 return JSON.parse(await file.text()) as unknown;
}
export async function readBoundedJson(response:Response,maxBytes=MAX_IMPORT_BYTES):Promise<unknown>{
 const length=response.headers.get('content-length');
 if(length&&Number(length)>maxBytes){await response.body?.cancel();throw Error('Backup exceeds the import size limit.');}
 if(!response.body)throw Error('Backup response is empty.');
 const reader=response.body.getReader(),chunks:Uint8Array[]=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBytes){await reader.cancel();throw Error('Backup exceeds the import size limit.');}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
}
