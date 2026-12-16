"""Original instrumental compositions, mastered in stereo. No external recordings."""
from pathlib import Path
import numpy as np
from scipy.signal import sosfilt, butter
import wave, subprocess, tempfile
SR=32000
ROOT=Path(__file__).resolve().parents[1]/'public/audio'
rng=np.random.default_rng(36036)
# original harmony and hooks; use arrangement changes across 32 bars
TRACKS=[
 ('hooghly-after-hours',86,'lofi',[(38,[53,57,60,64]),(31,[53,59,62,65]),(36,[52,55,59,62]),(33,[55,60,64,67]),(34,[53,57,60,65]),(31,[53,57,58,62]),(33,[55,58,61,64]),(38,[53,57,60,64])],
 [[(1,69,.8),(2,72,1.15),(3.5,76,.45)],[(.25,74,.5),(1.25,71,1.2),(3,67,.7)],[(.5,64,.65),(1.5,67,.55),(2.5,71,1.15)],[(.25,69,1.75),(3,64,.7)],[(.5,65,.7),(1.5,69,.6),(2.5,72,1.3)],[(1,74,.7),(2,70,1.2)],[(.25,67,.7),(1.25,70,.6),(2.25,73,1.4)],[(.25,69,1),(2,65,1.4)]]),
 ('nice-night-run',122,'house',[(41,[53,56,60,63]),(37,[53,56,60,65]),(44,[55,60,63,68]),(39,[55,58,62,65]),(41,[53,56,60,67]),(37,[53,56,60,65]),(35,[53,55,58,62]),(39,[55,58,62,65])],
 [[(.5,72,.45),(1.5,68,.45),(2.5,75,.8)],[(.5,72,.45),(1.5,70,.45),(3,68,.8)],[(.5,67,.45),(1.5,72,.45),(2.5,75,.8)],[(.5,77,.7),(2,75,.45),(3,70,.8)],[(.5,72,.45),(1.5,68,.45),(2.5,79,.8)],[(.5,77,.7),(2,75,.45),(3,72,.8)],[(.5,70,.7),(2,67,.45),(3,65,.8)],[(.5,67,.45),(1.5,70,.45),(2.5,74,.8)]]),
 ('airport-express',132,'synth',[(36,[51,55,58,62]),(32,[51,55,60,63]),(39,[55,58,62,67]),(34,[53,58,62,65]),(36,[51,55,60,67]),(32,[51,55,60,63]),(41,[53,56,60,63]),(31,[53,59,62,67])],
 [[(0,72,1.3),(1.75,75,.5),(2.5,79,1.25)],[(0,77,1.15),(1.5,75,.45),(2.25,72,1.5)],[(0,70,1),(1.25,74,.6),(2.5,77,1.3)],[(0,75,1.4),(2,70,.6),(3,67,.75)],[(0,72,1.5),(1.75,79,.6),(2.5,84,1.2)],[(0,82,.85),(1.5,79,.6),(2.5,75,1.2)],[(0,72,1.4),(2,68,.7),(3,65,.65)],[(0,67,.85),(1.25,71,.8),(2.5,74,1.25)]])
]
def freq(m):return 440*2**((m-69)/12)
def env(t,d,a=.01,r=.18):
 return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d-t)/r))
def note(m,d,k):
 t=np.arange(int(SR*d))/SR; f=freq(m); p=2*np.pi*f*t
 if k=='rhodes':
  y=np.sin(p+.8*np.exp(-t*7)*np.sin(2*p))+0.18*np.sin(2*p)+.11*np.sin(3*p)*np.exp(-t*9)
  y*=np.exp(-t*1.65)*env(t,d,.008,.13)
 elif k=='bass':
  y=(np.sin(p)+.22*np.sin(2*p)+.12*np.sin(3*p))*env(t,d,.018,.06)*np.exp(-t*.7)
 elif k=='pad':
  y=(np.sin(p)+.21*np.sin(2*p)+.11*np.sin(3*p)+.11*np.sin(p*1.0038)+.1*np.sin(p*.996))
  y*=env(t,d,.23,.3)*(1+.08*np.sin(t*2*np.pi*.9))
 elif k=='pluck':
  y=(np.sin(p)+.34*np.sin(2*p)+.15*np.sin(3*p)+.08*np.sin(4*p))*np.exp(-t*5.2)*env(t,d,.008,.1)
 elif k=='lead':
  y=(np.sin(p+.14*np.sin(2*np.pi*5*t))+.21*np.sin(2*p)+.13*np.sin(3*p)+.10*np.sin(p*.997))
  y*=env(t,d,.034,.13)*(.8+.2*np.exp(-t*2))
 return y.astype(np.float32)
def drum(k,d=.3):
 t=np.arange(int(SR*d))/SR;n=rng.uniform(-1,1,len(t));e=np.exp(-t*12)
 if k=='kick':
  p=2*np.pi*(48*t+52*(1-np.exp(-t*28))/28); y=np.sin(p)*np.exp(-t*12)+.045*n*np.exp(-t*100)
 elif k=='snare':
  noise=sosfilt(butter(2,[650,6900],btype='bandpass',fs=SR,output='sos'),n)
  y=(noise*.85+np.sin(2*np.pi*174*t)*.3*np.exp(-t*20))*np.exp(-t*17)
 elif k=='hat':
  y=sosfilt(butter(2,6500,btype='highpass',fs=SR,output='sos'),n)*np.exp(-t*35)
 elif k=='open':
  y=sosfilt(butter(2,5200,btype='highpass',fs=SR,output='sos'),n)*np.exp(-t*10)
 else:
  y=(np.sin(2*np.pi*285*t)+.12*n)*np.exp(-t*32)
 return (y*env(t,d,.001,.025)).astype(np.float32)
for name,bpm,style,chords,hooks in TRACKS:
 beat=60/bpm;bars=32;length=round(bars*4*beat*SR);mix=np.zeros((length,2),np.float32);wet=np.zeros_like(mix)
 def add(clip,when,vol,pan=0,send=0):
  a=round(when*SR)%length
  st=np.column_stack((clip*np.sqrt((1-pan)/2),clip*np.sqrt((1+pan)/2)))*vol
  n=min(len(st),length-a);mix[a:a+n]+=st[:n];wet[a:a+n]+=st[:n]*send
  if n<len(st):mix[:len(st)-n]+=st[n:];wet[:len(st)-n]+=st[n:]*send
 for b in range(bars):
  root,chord=chords[b%8];when=b*4*beat;part=b//8;breakdown=part==2 and b%8<4
  # Rich seventh/ninth voicings; second half introduces a top-line inversion.
  for i,m in enumerate(chord):
   m=m+(12 if i==3 and part==3 else 0)
   add(note(m,3.9*beat,'pad' if style!='lofi' else 'rhodes'),when+i*.017,.095 if style!='house' else .065,(i-1.5)*.33,.23)
   if style!='synth':
    for off in ([1.75,3.25] if style=='lofi' else [.42,1.42,2.42,3.42]):
     add(note(m,.46*beat,'rhodes'),when+off*beat+i*.008,.047,(i-1.5)*.28,.18)
  for k in range(4):
   if not breakdown or k==0:
    offset=k+.04*(k%2) if style=='lofi' else k
    pitches=[root,root,root+12,root+7] if style!='synth' else [root,root+12,root,root+7]
    add(note(pitches[k],beat*(.72 if style!='house' else .44),'bass'),when+(offset+(.4 if style=='house' else 0))*beat,.24,0,.025)
  if not breakdown:
   kicks=[0,1,2,3] if style=='house' else [0,1.5,2.5] if style=='lofi' else [0,1,2,3]
   for k in kicks:add(drum('kick'),when+k*beat,.47 if style!='lofi' else .36)
   for k in [1,3]:add(drum('snare'),when+(k+.035)*beat,.26,-.06,.12)
   for k in range(8):
    add(drum('hat',.13),when+(k*.5+(.045 if k%2 and style=='lofi' else 0))*beat,.07+(k%2)*.04,(-1)**k*.28,.12)
   if style!='lofi':
    for k in [0.5,1.5,2.5,3.5]:add(drum('open',.27),when+k*beat,.095,.35,.14)
  else:
   add(drum('kick'),when,.23)
   add(drum('open',.4),when+3.5*beat,.055,.4)
  if style!='lofi':
   for k in range(8):
    if part==1 or part==3 or k%2==0:add(note(chord[k%4]+12,.32*beat,'pluck'),when+k*.5*beat,.039,(-1)**k*.55,.28)
  for off,m,d in hooks[b%8]:
   if part==2 and b%2==1:continue
   lead=note(m,d*beat+.015,'rhodes' if style=='lofi' else 'lead')
   add(lead,when+off*beat,.15 if style=='lofi' else .105,.10,.35)
   if part==3:add(note(m-12,d*beat,'pluck'),when+off*beat,.044,-.40,.25)
  if b%8==7 and not breakdown:
   for k in [3.25,3.5,3.75]:add(drum('rim',.12),when+k*beat,.075+(k-3)*.045,.22,.2)
 # Stereo room, musical delays and softly saturated master. Wrap the room tail through the loop.
 for ms,vol,reverse in [(31,.22,True),(57,.14,False),(91,.12,True),(154,.10,False),(round(beat*500),.15,True),(round(beat*750),.09,False)]:
  mix+=np.roll(wet[:,::-1] if reverse else wet,round(ms*SR/1000),axis=0)*vol
 mix=sosfilt(butter(2,34,btype='highpass',fs=SR,output='sos'),mix,axis=0)
 mix=np.tanh(mix*1.36)
 peak=np.max(np.abs(mix));mix*=min(1.2,.89/max(.001,peak))
 n=round(SR*.014);mix[:n]*=np.linspace(0,1,n)[:,None];mix[-n:]*=np.linspace(1,0,n)[:,None]
 with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
  with wave.open(tmp.name,'wb') as out:
   out.setnchannels(2);out.setsampwidth(2);out.setframerate(SR);out.writeframes(np.int16(mix*32767).tobytes())
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',tmp.name,'-af','loudnorm=I=-19:TP=-1.5:LRA=9','-ar','44100','-codec:a','libmp3lame','-b:a','112k',str(ROOT/(name+'.mp3'))],check=True)
 print(name,round(length/SR,1),'seconds')
