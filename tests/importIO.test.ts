import {it,expect} from 'vitest';
import {readBoundedJson} from '../src/importIO';
it('rejects advertised and streamed oversized responses',async()=>{
 await expect(readBoundedJson(new Response('{}',{headers:{'content-length':'100'}}),10)).rejects.toThrow('size limit');
 await expect(readBoundedJson(new Response('x'.repeat(20)),10)).rejects.toThrow('size limit');
});
it('parses bounded JSON and rejects malformed JSON',async()=>{
 expect(await readBoundedJson(new Response('{"ok":true}'))).toEqual({ok:true});
 await expect(readBoundedJson(new Response('not json'))).rejects.toThrow();
});
