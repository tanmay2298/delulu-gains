"""Generate the original Delulu Gains dumbbell/lightning mark as SVG and PNG."""
import math, pathlib, struct, zlib
blue=(130,170,255); red=(255,101,120); white=(240,244,255); bg=(9,9,11)
def rotate(points):
 a=math.radians(-25)
 return [(96+(x-96)*math.cos(a)-(y-104)*math.sin(a),104+(x-96)*math.sin(a)+(y-104)*math.cos(a)) for x,y in points]
def rect(x,y,w,h):return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
shapes=[(rotate(rect(62,98,68,12)),blue),(rotate(rect(46,78,16,52)),blue),(rotate(rect(34,88,9,32)),blue),(rotate(rect(130,78,16,52)),blue),(rotate(rect(149,88,9,32)),blue), ([(105,55),(79,103),(96,103),(86,150),(119,94),(101,94)],red), ([(141,35),(145,46),(156,50),(145,54),(141,65),(137,54),(126,50),(137,46)],white)]
def inside(x,y,points):
 hit=False
 for i,(a,b) in enumerate(points):
  c,d=points[i-1]
  if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a:hit=not hit
 return hit
def chunk(t,b):return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b)&0xffffffff)
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="42" fill="#09090b"/>'
for points,color in shapes:svg+='<polygon points="'+' '.join(f'{x:.2f},{y:.2f}' for x,y in points)+'" fill="#'+''.join(f'{c:02x}' for c in color)+'"/>'
pathlib.Path('public/icon.svg').write_text(svg+'</svg>')
for size in (192,512):
 rows=[]
 for y in range(size):
  row=bytearray(b'\0')
  for x in range(size):
   samples=[]
   for dx,dy in ((.25,.25),(.75,.25),(.25,.75),(.75,.75)):
    color=bg
    for points,fill in shapes:
     if inside((x+dx)*192/size,(y+dy)*192/size,points):color=fill
    samples.append(color)
   row.extend(sum(c[i] for c in samples)//4 for i in range(3))
  rows.append(row)
 png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows)))+chunk(b'IEND',b'')
 pathlib.Path(f'public/icon-{size}.png').write_bytes(png)

for suffix in (".svg", "-192.png", "-512.png"):
 pathlib.Path("public/delulu-icon"+suffix).write_bytes(pathlib.Path("public/icon"+suffix).read_bytes())
