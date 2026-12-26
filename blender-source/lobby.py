# Standing in front of the rentals, looking east. Local -Y faces the aisle.
def lobby():
 a=-pi/2
 def xyz(u,d,h):return (24.91-d,-11.79-u,h)
 def text(t,u,d,h,size,c=ink):
  return letter(t,xyz(u,d,h),size,c,'Lobby',a)
 p=Prop();B=p.box;R=p.rod
 def button(u,d,h,r,l,c,n=18):
  R((u,-d,h),(u,-d-l,h),r,c,n)
 # Enamel backboard and brushed steel coin telephone
 navy='#14365f';black='#101219';nickel='#b9bbc2';enamel='#222831'
 B(0,-.025,1.415,.557,.054,1.175,navy)
 for i in [-1,1]:B(.272*i,-.049,1.416,.013,.034,1.175,nickel)
 B(0,-.069,1.923,.518,.048,.127,'#ebf3f4')
 text('PHONE',0,.096,1.926,.104,navy)
 B(0,-.106,1.354,.359,.14,.837,black)
 B(0,-.185,1.532,.341,.044,.418,nickel)
 B(0,-.18,1.137,.345,.055,.353,enamel)
 B(.031,-.213,1.639,.22,.018,.098,ink)
 text('25¢   LOCAL',.032,.226,1.639,.031,cream)
 for j,price in enumerate(['5','10','25']):
  x0=-.084+j*.084
  B(x0,-.215,1.71,.07,.018,.045,chrome)
  B(x0,-.226,1.71,.007,.012,.032,black)
 B(.044,-.209,1.456,.168,.022,.208,black)
 for k in range(12):
  x0=.044+.051*(k%3-1);h=1.53-.048*(k//3)
  B(x0,-.231,h,.043,.027,.039,chrome)
  text('123456789*0#'[k],x0,.247,h,.027)
 B(.002,-.211,1.245,.264,.012,.109,cream)
 text('LOCAL CALLS',0,.22,1.274,.021)
 for j in range(4):B(.001,-.22,1.25-j*.012,.196-j*.018,.002,.003,charcoal)
 B(.08,-.218,1.066,.113,.023,.108,chrome)
 B(.08,-.231,1.071,.088,.01,.064,ink)
 B(.08,-.244,1.043,.095,.028,.012,nickel)
 button(-.067,.208,1.067,.023,.014,steel)
 B(-.066,-.224,1.069,.005,.006,.026,black)
 # Receiver cups, cradle hooks and chrome armored cord
 for h in [1.35,1.61]:
  B(-.125,-.249,h,.096,.091,.019,steel)
  button(-.131,.241,h,.052,.072,black)
  button(-.131,.235,h,.059,.014,charcoal)
  button(-.131,.313,h,.042,.014,black)
 R((-.131,-.304,1.357),(-.131,-.304,1.61),.025,black,18)
 B(-.132,-.302,1.48,.055,.044,.246,black)
 last=None
 for k in range(87):
  t=k/86;v=(-.134-.111*sin(t*pi)-.012*t,-.289+.12*t,1.3-.24*t-.569*sin(t*pi))
  if last:R(last,v,.0075,nickel if k%2 else steel,8)
  last=v
 B(0,-.162,.864,.523,.317,.028,ink)
 B(0,-.315,.866,.525,.021,.029,chrome)
 p.mesh('Coin telephone','Lobby',xyz(0,0,0),a,.003)
 # Cork with a dark oak frame. Slightly uneven pins and sheets.
 p=Prop();B=p.box;R=p.rod
 u=1.342
 B(u,-.031,1.469,1.644,.058,1.054,'#b17742')
 for t in [-1,1]:
  B(u+.824*t,-.037,1.469,.052,.083,1.134,wood)
  B(u,-.037,1.469+t*.54,1.65,.083,.054,wood)
  B(u+.786*t,-.064,1.469,.007,.012,1.02,'#e9b976')
 for j in range(460):
  x0=u+rng.uniform(-.771,.771);h=rng.uniform(.96,1.975)
  B(x0,-.061,h,rng.uniform(.002,.011),.002,rng.uniform(.002,.007),rng.choice(['#91552d','#c39861','#825835']),(0,rng.uniform(-1,1),0))
 p.mesh('Cork and oak notice board','Lobby',xyz(0,0,0),a,.001)
 for name,pos,target,focal in [('Payphone',(22.96,-12.03,1.59),(24.84,-12.4,1.44),23),('Rental pairs',(21.92,-6.01,1.39),(20.35,-6.76,1.15),31)]:
  ca=bpy.data.cameras.new(name);ca.lens=focal
  o=link(bpy.data.objects.new(name,ca),'Cameras');o.location=pos;aim(o,target)
 lamp('Phone overhead','area',(24,-12.47,2.72),'#ffdda7',28,.91,(24.91,-12.47,1.29))
lobby()
