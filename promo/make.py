from PIL import Image,ImageDraw,ImageFont
import math,subprocess,functools,sys,imageio_ffmpeg
from math import sin,cos,pi
F=imageio_ffmpeg.get_ffmpeg_exe()
ink='#17151c';cream='#faf8f0';purple='#7545ed';lime='#baff50';lav='#b9a2ff';mint='#96e4d5';orange='#ff9869'
times=[0,2.35,6.65,9.6,11.85,14.75,20]
@functools.lru_cache(None)
def asset(s):return Image.open(s+'.png').convert('RGBA')
@functools.lru_cache(None)
def font(n,alt):return ImageFont.truetype(('space-grotesk' if alt else 'archivo')+'.ttf',n)
def text(s,y,n,c=ink,x=540,alt=False,limit=951):
 f=font(n,alt)
 if f.getlength(s)>limit:f=font(int(n*limit/f.getlength(s)),alt)
 d.text((x,y),s,font=f,anchor='mm',fill=c)
def ease(u):return 1-(1-min(1,max(0,u)))**3
def pic(a,x,y,w):
 if isinstance(a,str):a=asset(a)
 w=int(w);h=round(w*a.height/a.width)
 a=a.resize((w,h),Image.Resampling.BICUBIC)
 im.paste(a,(round(x-w/2),round(y-h/2)),a)
def card(x,y,w,h,color,r=36):
 for off,col in [(10,ink),(0,color)]:
  d.rounded_rectangle((x-w/2+off,y-h/2+off,x+w/2+off,y+h/2+off),r,col,ink,5)
def burst(x,y,r,c):
 d.polygon([(x+cos(k*pi/14+t*.4)*r*(1 if k%2 else .7),y+sin(k*pi/14+t*.4)*r*(1 if k%2 else .7)) for k in range(28)],c,ink,4)
def cap(a,b):
 d.rounded_rectangle((55,1092,1025,1277),36,ink)
 text(a,1145,48,cream,alt=True,limit=900);text(b,1210,48,lime,alt=True,limit=900)
def render(time):
 global t,d,im
 i=sum(time>=z for z in times)-1;t=time-times[i];u=t/(times[i+1]-times[i])
 bg=[cream,lav,lav,orange,mint,cream][i]
 im=Image.new('RGB',(1080,1350),bg);d=ImageDraw.Draw(im)
 pic('icon',91,83,70);text('Axiom Works',84,43,x=290)
 text('FBISE   /   HSSC-I',84,34,x=861,alt=True)
 d.line((60,145,1020,145),ink,4)
 rise=75*(1-ease(t*3))
 if i==0:
  text('What if you',277+rise,126)
  text('could play',418+rise+50*(1-ease((t-.25)*4)),141,purple)
  text('your textbook?',570+rise+65*(1-ease((t-.5)*4)),120)
  pic('axi',540-720*(1-ease(t*2.5))+30*sin(t*3),966+18*sin(5*t),855+42*u)
 elif i==1:
  text('Axiom Works',280+rise,135)
  card(540,708,954,672,cream)
  pic('home',540,706,876+43*u)
  if t<1.55:cap('I built','Axiom Works')
  else:cap('to turn first-year lessons into','playable missions.')
 elif i in (2,3,4):
  text(['Physics','Mathematics','Computer Science'][i-2],280+rise,124)
  card(540,706,957,670,ink)
  if i==2:
   text('VERNIER CALIPER',456,39,lav,alt=True)
   j=min(10,int(11*ease((t-.35)/2.3)))
   src=asset('v0' if j==0 else 'a'+str(j-1))
   pic(src.crop((115,68,861,293)),540,680,910)
   x=540+(407-115-373)*910/746
   d.polygon([(x,738),(x-20,775),(x+20,775)],purple)
   text('Align the scales',925,62,cream)
   cap('Explore physics','with virtual instruments.')
  if i==3:
   j=min(15,max(0,int((t-.15)*10)))
   pic(asset('m'+str(j)).crop((27,166,1173,539)),540,647,915)
   text('MATCH THE SIGNAL',455,40,orange,alt=True)
   text('Amplitude   '+format(.5+j/10,'.1f'),865,47,cream,alt=True)
   d.rounded_rectangle((155,934,925,948),7,'#504a60')
   x=155+770*j/15;d.ellipse((x-23,918,x+23,964),lime)
   cap('See math','in motion.')
  if i==4:
   j=min(12,max(0,int((t-.85)*8)))
   pic(asset('r'+str(j)).crop((302,66,898,319)),540,622,885)
   text('for i in range(4):',872,54,lav,alt=True)
   text('move()',952,58,lime,alt=True)
   cap('And write real Python','to guide a robot.')
 else:
  if t<1.95:
   if t<=.82:burst(540,592,376+20*sin(t*5),lime)
   if t<=.82:text('3',575,420)
   if t<=.82:text('subjects',1082,151)
   if t>.82:
    burst(540,592,380+14*sin(t*6),lav)
    d.rectangle((0,976,1080,1300),cream)
    text('40',575,325)
    text('missions',1082,151)
  else:
   text('Axiom Works',295+rise,133)
   pic('axi',540,675+sin(t*4)*14,826)
   card(540,1064,909,139,lime)
   text('Try Axiom Works today',1061,69,limit=860)
   text('app-neon-six-83.vercel.app',1213,53,ink,alt=True)
 d.rectangle((0,1336,1080*time/20,1350),purple)
 if i and t<.21:
  x=int(t/.21*1470)
  d.polygon([(x-390,0),(x+36,0),(x+370,1350),(x-56,1350)],ink)
  d.polygon([(x-390,0),(x,0),(x+334,1350),(x-56,1350)],lime)
 return im
if 'test' in sys.argv:
 o=Image.new('RGB',(1080,1014))
 for k,t0 in enumerate([1,3,5,8,11,13.9,15.45,16.25,18.5]):o.paste(render(t0).resize((270,338)),(k%4*270,k//4*338))
 o.save('proof.png');quit()
cmd=[F,'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1350','-r','30','-i','-']
fx=''
for i,start in enumerate(times[:-1]):
 cmd+=['-i',str(i)+'.mp3']
 fx+=f'[{i+1}:a]adelay={round(start*1000+155)}:all=1[a{i}];'
fx+=''.join(f'[a{i}]' for i in range(6))+'amix=inputs=6:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=8,apad[a]'
cmd+=['-filter_complex',fx,'-map','0:v','-map','[a]','-t','20','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart','../../Axiom-Works.mp4']
p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for k in range(600):p.stdin.write(render(k/30).tobytes())
p.stdin.close();sys.exit(p.wait())
