import {it,expect} from 'vitest';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
it('ships no exercise media or prototype artifacts and includes security headers',()=>{
 for(const root of ['public','dist']){expect(existsSync(root+'/animations')).toBe(false);expect(existsSync(root+'/previews')).toBe(false);}
 const headers=readFileSync('dist/_headers','utf8');expect(headers).toContain("frame-ancestors 'none'");expect(headers).toContain('X-Frame-Options: DENY');expect(headers).toContain("object-src 'none'");
 expect(readdirSync('dist').some(n=>n.includes('backup'))).toBe(false);
});
