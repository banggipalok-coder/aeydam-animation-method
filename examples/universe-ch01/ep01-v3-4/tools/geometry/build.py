'''EP01 v3: build mesh files from real 07A/07B geometry and new scene assets. No video frames baked.''' 
import math,hashlib,struct,json
from pathlib import Path
import numpy as np
from geometry import Mesh
from world import window,tree,house_mesh,table,bedroom,car,lamp,_blob
ROOT=Path(__file__).resolve().parents[2]; OUT=ROOT/'public/meshes'; OUT.mkdir(exist_ok=True)

def box(m,x,y,z,w,h,d,c,g='detail'):m.box(x,y,z,w,h,d,c,g)
def bevel(m,x,y,z,w,h,d,r,c,g='detail'):m.bevel(x,y,z,w,h,d,r,c,g)
def cyl(m,x,y,z,r,h,c,g='detail',n=16):m.cylinder(x,y,z,r,h,c,g,n)
def plant(m,x,z,s=1):
    # Tapered planter with rim, feet and soil -- proportional street
    # furniture, never a tall brown cube.  Foliage is several small
    # offset clusters so it cannot merge with a tree canopy behind it.
    def frustum(y0,y1,w0,w1,c,g):
        b=[(x-w0/2,y0,z-w0/2),(x+w0/2,y0,z-w0/2),(x+w0/2,y0,z+w0/2),(x-w0/2,y0,z+w0/2)]
        t=[(x-w1/2,y1,z-w1/2),(x+w1/2,y1,z-w1/2),(x+w1/2,y1,z+w1/2),(x-w1/2,y1,z+w1/2)]
        for i in range(4):
            j=(i+1)%4;m.quad(b[i],b[j],t[j],t[i],c,g)
        m.quad(t[0],t[1],t[2],t[3],c,g)
    for dx in [-.13,.13]:
        for dz in [-.13,.13]:box(m,x+dx*s,0,z+dz*s,.07*s,.055*s,.07*s,'#6d5942','pot_foot')
    frustum(.045*s,.34*s,.34*s,.44*s,'#9a6b52','pot')
    frustum(.34*s,.405*s,.46*s,.50*s,'#a87a5c','pot_rim')
    box(m,x,.385*s,z,.40*s,.035*s,.40*s,'#5e4738','soil')
    for dx in [-.16,0,.16]:box(m,x+dx*s,.10*s,z+.225*s,.035*s,.22*s,.012*s,'#7d5741','pot_rib')
    cyl(m,x,.40*s,z,.035*s,.20*s,'#6d5942','plant_stem',7)
    for i,(dx,dz,yy,r,col) in enumerate([(0,0,.72,.20,'#6d8f5e'),(.17,.06,.62,.155,'#5f8558'),
            (-.16,.05,.60,.15,'#74966a'),(.03,-.16,.66,.15,'#678a5e'),(-.05,.17,.64,.14,'#83a472'),
            (.13,-.10,.78,.13,'#7b9c6c'),(-.12,-.08,.80,.12,'#6b8f60')]):
        _blob(m,x+dx*s,yy*s,z+dz*s,r*s,col,'plant',.92,6,3,phase=i*1.37)
def doorway_house(m,x,z,g='adam_house'):
    # Front wall has a real opening (door and jamb are actual geometry).
    w,d,h=10.4,8.2,3.1; front=z+d/2; wall='#e2c9a1'
    box(m,x,0,z-d/2,w,h,.19,wall,g);box(m,x-w/2,0,z,.2,h,d,wall,g);box(m,x+w/2,0,z,.2,h,d,wall,g)
    door=x+2.65; lo=door-.64; hi=door+.64
    box(m,(x-w/2+lo)/2,0,front,lo-(x-w/2),h,.20,wall,g);box(m,(hi+x+w/2)/2,0,front,x+w/2-hi,h,.20,wall,g);box(m,door,2.37,front,1.28,h-2.37,.20,wall,g)
    box(m,door,0,front-.25,1.22,.10,.8,'#8f826f',g);box(m,door,.1,front-.63,1.2,2.25,.09,'#393a36','dark_doorway')
    # open door swings into porch side, real leaf
    box(m,lo,.14,front+.63,.10,2.18,1.15,'#816247','door');box(m,lo+.07,1.14,front+1.0,.08,.10,.10,'#c6a16c','door')
    m.gable(x,h,z,11,8.8,1.45,'#895a47',g);box(m,x,h-.06,z,11,.15,8.8,'#a37556',g)
    for xx in [-3.3,-.65]:window(m,x+xx,1.13,front+.10,1.7,1.22,'front',g,'#4c7884','#f0e4c9')
    for xx in [-3.3,-.65]:box(m,x+xx,1.02,front+.30,1.95,.10,.35,'#b09673','sill')
    box(m,x+2.4,0,front+.92,3.65,.22,2.2,'#c8b69b','porch');box(m,x+2.4,2.51,front+.93,3.85,.18,2.4,'#a87552','porch')
    for xx in [x+.85,x+4.0]:box(m,xx,.20,front+1.87,.20,2.31,.20,'#e7d8b9','post');box(m,xx,.18,front+1.87,.32,.16,.32,'#a28c73','post')
    for j in range(3):box(m,x+2.4,.03+j*.06,front+2.15-j*.18,3.2,.07,.25,'#b9aa90','steps')
    box(m,x+2.4,2.43,front+.55,.36,.08,.25,'#fff0c2','emit:porch');plant(m,x+.45,front+1.24,1.2);plant(m,x+4.45,front+1.5,.9)
    # v3.3 facade dressing: siding lines, shutters, dormer, chimney, mailbox.
    for i in range(6):
        yy=.62+i*.44;m.quad((x-5.21,yy,front+.115),(x+5.21,yy,front+.115),(x+5.21,yy+.035,front+.115),(x-5.21,yy+.035,front+.115),'#c3ab87','siding')
    for sx in [-5.14,5.14]:box(m,x+sx,.30,front-.04,.20,2.8,.20,'#f0e4c9','corner_board')
    for xx in [-3.3,-.65]:
        for sx in [-1.08,1.08]:
            box(m,x+xx+sx,1.10,front+.16,.40,1.28,.06,'#5f7a6d','shutter')
            for i in range(3):
                yy=1.28+i*.36;m.quad((x+xx+sx-.16,yy,front+.20),(x+xx+sx+.16,yy,front+.20),(x+xx+sx+.16,yy+.04,front+.20),(x+xx+sx-.16,yy+.04,front+.20),'#4c5a52','shutter_slat')
        box(m,x+xx,.84,front+.32,1.80,.20,.34,'#8a6f52','flower_box')
        for dx in [-.5,.05,.58]:_blob(m,x+xx+dx,1.04,front+.34,.18,'#6d8f5e','flowers',.9,6,3)
    box(m,x-1.9,3.28,front-1.05,1.35,1.05,1.15,wall,g);m.gable(x-1.9,4.30,front-1.05,1.55,1.35,.45,'#895a47',g)
    window(m,x-1.9,3.48,front-.47,.78,.68,'front',g)
    box(m,x+3.9,3.1,z-1.6,.66,1.55,.66,'#a08b76','chimney');box(m,x+3.9,4.62,z-1.6,.82,.13,.82,'#7e6956','chimney_cap')
    cyl(m,x+3.9,4.72,z-1.6,.16,.22,'#5d5044','flue',8)
    for sgn in [1,-1]:
        for i in range(5):
            zz=z+sgn*(4.05-i*.82);yy=3.22+i*.285
            m.quad((x-5.45,yy,zz),(x+5.45,yy,zz),(x+5.45,yy+.05,zz-sgn*.30),(x-5.45,yy+.05,zz-sgn*.30),'#7d5040' if i%2 else '#8a5a46','shingles')
    box(m,x-4.6,0,front+2.05,.09,.95,.09,'#6d5b47','mailbox_post')
    bevel(m,x-4.6,.92,front+2.05,.34,.30,.55,.08,'#54686e','mailbox')
    box(m,x-4.41,1.02,front+2.05,.03,.20,.05,'#b65b47','mailbox_flag')
    for i in range(3):box(m,x+2.65,.015,front+2.35+i*.62,1.05,.05,.48,'#c4bba6','path_slab')
    box(m,x+1.72,1.95,front+.20,.30,.42,.04,'#4c5a5e','house_number')
    for xx in [-5.2,-2.7,-.2,5.2]:
        box(m,x+xx,0,front+1.92,.19,.85,.24,'#cfc3a6','fence')
    for a,b in [(-5.2,-.2),(4.5,5.2)]:
        box(m,x+(a+b)/2,.48,front+1.92,b-a,.10,.10,'#7c8a7b','fence');box(m,x+(a+b)/2,.18,front+1.92,b-a,.10,.10,'#7c8a7b','fence')
        for i in range(1,int((b-a)/.35)+1):box(m,x+a+i*.35,.17,front+1.92,.045,.55,.06,'#7c8a7b','fence')

def rotate_new(m,counts,x,z,angle):
    co,si=math.cos(angle),math.sin(angle)
    def rot(a):
        dx,dz=a[0]-x,a[2]-z;return (x+co*dx+si*dz,a[1],z-si*dx+co*dz)
    for name,ts in m.groups.items():
        start=counts.get(name,0)
        for j in range(start,len(ts)):
            a,b,c,col=ts[j];ts[j]=(rot(a),rot(b),rot(c),col)

def beam(m,p1,p2,w,d,c,g):
    # Oriented box between two points (pillars, column, wipers, belts...).
    import numpy as _np
    a=_np.array(p2,float)-_np.array(p1,float); ln=_np.linalg.norm(a)
    if ln<1e-9: return
    a=a/ln; ref=_np.array([0,1,0],float) if abs(a[1])<.9 else _np.array([1,0,0],float)
    u=_np.cross(a,ref); u/=max(_np.linalg.norm(u),1e-9); v=_np.cross(a,u)
    P=[_np.array(p1,float),_np.array(p2,float)]; cor=[]
    for p in P:
        cor.append([tuple(p+u*(w/2)*su+v*(d/2)*sv) for su,sv in [(1,1),(1,-1),(-1,-1),(-1,1)]])
    for i in range(4):
        j=(i+1)%4; m.quad(cor[0][i],cor[0][j],cor[1][j],cor[1][i],c,g)
    m.quad(cor[0][3],cor[0][2],cor[0][1],cor[0][0],c,g)
    m.quad(cor[1][0],cor[1][1],cor[1][2],cor[1][3],c,g)
def disc(m,cx,cy,cz,r,col,g,axis='z',n=14):
    for i in range(n):
        a0,a1=i*2*math.pi/n,(i+1)*2*math.pi/n
        def p(a):
            if axis=='z': return (cx+r*math.cos(a),cy+r*math.sin(a),cz)
            if axis=='x': return (cx,cy+r*math.sin(a),cz+r*math.cos(a))
            return (cx+r*math.cos(a),cy,cz+r*math.sin(a))
        m.tri((cx,cy,cz),p(a0),p(a1),col,g)
def annulus(m,cx,cy,cz,r0,r1,col,g,axis='x',n=18,a_lo=0,a_hi=2*math.pi):
    for i in range(n):
        a0=a_lo+(a_hi-a_lo)*i/n; a1=a_lo+(a_hi-a_lo)*(i+1)/n
        def p(a,r):
            if axis=='x': return (cx,cy+r*math.sin(a),cz+r*math.cos(a))
            if axis=='z': return (cx+r*math.cos(a),cy+r*math.sin(a),cz)
            return (cx+r*math.cos(a),cy,cz+r*math.sin(a))
        m.quad(p(a0,r0),p(a1,r0),p(a1,r1),p(a0,r1),col,g)

def vehicle(m,x,z,col='#b84839',g='car'):
    counts={k:len(v) for k,v in m.groups.items()}
    # v3.3 sedan: 10-station lofted body (hood/trunk decks, shoulder crease,
    # rocker), framed greenhouse with split side glass, arched wheels.
    # Local axes: +z = nose, x = width. Rotated to world at the end.
    paint='paint:'+g; glass='glass:'+g; dark='#222b31'; trim='#39464e'
    stations=[ # z, halfwidth, bottom, shoulder, deck(top centre)
        (-2.04,.76,.36,.70,.83),(-1.92,.90,.26,.83,.90),(-1.45,.95,.24,.90,.94),
        (-.80,.96,.23,.94,.96),(0,.96,.23,.95,.97),(.80,.96,.23,.94,.96),
        (1.25,.95,.24,.89,.92),(1.62,.93,.25,.82,.87),(1.92,.88,.28,.72,.79),
        (2.05,.74,.35,.62,.71)]
    def section(zz,w,bot,sh,top):
        pts=[(-.78*w,bot),(-.96*w,bot+.12),(-w,.44),(-.99*w,sh-.20),(-.955*w,sh),
             (-.80*w,top),(.80*w,top),(.955*w,sh),(.99*w,sh-.20),(w,.44),
             (.96*w,bot+.12),(.78*w,bot)]
        return [(x+dx,y,z+zz) for dx,y in pts]
    rings=[section(*s) for s in stations]
    for j in range(len(rings)-1):
        for k in range(12):
            m.quad(rings[j][k],rings[j][(k+1)%12],rings[j+1][(k+1)%12],rings[j+1][k],col,paint)
    for end,zz in [(rings[0],-2.04),(rings[-1],2.05)]:              # end caps
        cy=sum(p[1] for p in end)/12
        for k in range(12): m.tri((x,cy,z+zz),end[k],end[(k+1)%12],col,paint)
    box(m,x,.10,z,1.52,.17,3.72,'#1d252b','underbody')
    # Hood / trunk shut-lines and centre creases following the deck slope.
    for sx in [-1,1]:
        beam(m,(x+sx*.60,.965,z+1.02),(x+sx*.53,.795,z+1.90),.018,.012,dark,'hood_seam')
        beam(m,(x+sx*.62,.945,z-1.30),(x+sx*.55,.845,z-1.96),.018,.012,dark,'trunk_seam')
        beam(m,(x+sx*.20,.975,z+1.05),(x+sx*.17,.815,z+1.88),.03,.01,trim,'hood_crease')
    # ---- Greenhouse: dark core, glass insets, painted pillars/roof ----
    # Profile A(cowl) B(roof front) C(roof rear) D(trunk): (z,y,halfwidth)
    A,B,C,D=(1.04,.95,.80),(.40,1.45,.67),(-.74,1.45,.67),(-1.30,.95,.79)
    def side_x(y,off=0): return .80-(y-.95)*.26+off
    for sgn in [-1,1]:
        def sp(zy,off=0): return (x+sgn*side_x(zy[1],off),zy[1],z+zy[0])
        prof=[(A[0],A[1]),(B[0],B[1]),(C[0],C[1]),(D[0],D[1])]
        m.quad(sp(prof[0]),sp(prof[1]),sp(prof[2]),sp(prof[3]),'#2e3a42','cabin_frame')
        # C-pillar (painted, wide) under the quarter glass edge
        m.quad(sp((-1.28,.96),.004),sp((-.80,1.43),.004),sp((-.68,1.43),.004),sp((-.68,.96),.004),col,paint)
        wins=[[(0.94,1.01),(0.50,1.375),(0.07,1.375),(0.07,1.01)],          # front door glass
              [(-0.03,1.01),(-0.03,1.375),(-0.62,1.375),(-0.62,1.01)],      # rear door glass
              [(-0.72,1.01),(-0.72,1.345),(-1.06,1.09),(-1.12,1.01)]]       # quarter glass
        for wpts in wins:
            m.quad(*[sp(p,.009) for p in wpts],'#6d8f9c',glass)
        m.quad(sp((.07,.99),.013),sp((.07,1.40),.013),sp((-.03,1.40),.013),sp((-.03,.99),.013),dark,'b_pillar')
        m.quad(sp((1.04,.95),.013),sp((.40,1.45),.013),sp((.50,1.45),.013),sp((.96,1.00),.013),col,paint)  # A-pillar
        beam(m,sp((.98,.985),.012),sp((-1.22,.985),.012),.035,.03,'#9fb2b5','metal:window_trim')
        beam(m,sp((.42,1.435),.012),sp((-.72,1.435),.012),.038,.026,col,paint)  # roof rail, slim
    # Windshield + rear glass with dark frit border behind the pane.
    m.quad((x-.80,.95,z+1.045),(x+.80,.95,z+1.045),(x+.67,1.455,z+.40),(x-.67,1.455,z+.40),dark,'frit')
    m.quad((x-.74,.99,z+1.055),(x+.74,.99,z+1.055),(x+.62,1.42,z+.43),(x-.62,1.42,z+.43),'#7496a5',glass)
    m.quad((x+.79,.95,z-1.305),(x-.79,.95,z-1.305),(x-.67,1.455,z-.74),(x+.67,1.455,z-.74),dark,'frit')
    m.quad((x+.72,.99,z-1.315),(x-.72,.99,z-1.315),(x-.61,1.42,z-.77),(x+.61,1.42,z-.77),'#6d8f9c',glass)
    for i in range(3):                                              # rear defroster: faint, sparse
        t=.28+i*.24; yy=.99+t*.43; zz=-1.315+t*.545
        box(m,x,yy,z+zz,1.08-t*.14,.005,.005,'#5d7a86','defroster')
    box(m,x,1.40,z-.80,.52,.035,.03,'#c25a4a','emit:brake')
    for sx in [-1,1]:                                               # wipers parked at cowl
        beam(m,(x+sx*.10,1.005,z+1.07),(x+sx*.58,1.03,z+1.045),.035,.018,dark,'wiper')
        beam(m,(x+sx*.10,1.00,z+1.065),(x+sx*.30,1.015,z+1.055),.02,.014,trim,'wiper_arm')
    # Crowned roof panel, sunroof, shark-fin antenna.
    xs=[-.67,-.45,-.20,0,.20,.45,.67]
    for i in range(len(xs)-1):
        def ry(xx): return 1.452+.034*(1-(xx/.67)**2)
        m.quad((x+xs[i],ry(xs[i]),z+.42),(x+xs[i+1],ry(xs[i+1]),z+.42),
               (x+xs[i+1],ry(xs[i+1]),z-.76),(x+xs[i],ry(xs[i]),z-.76),col,paint)
    box(m,x,1.478,z-.15,.70,.014,.54,dark,'sunroof_frame')
    box(m,x,1.486,z-.15,.62,.012,.46,'#4a6572',glass)
    m.tri((x,1.47,z-.70),(x,1.47,z-.52),(x,1.58,z-.64),col,paint)
    box(m,x,1.47,z-.61,.035,.10,.20,col,paint)
    # ---- Sides: seams, handles, crease, skirt, mirrors, fuel flap ----
    for sgn in [-1,1]:
        xx=x+sgn*.958
        for zz in [.90,-.01,-.92]: box(m,xx,.37,z+zz,.014,.56,.020,dark,'door_seam')
        box(m,xx,.365,z-.01,.014,.03,1.56,dark,'door_seam')
        for zz in [.20,-.70]: box(m,x+sgn*.965,.845,z+zz,.03,.045,.24,'#c3cdcb','metal:handle')
        box(m,x+sgn*.962,.665,z-.02,.014,.016,1.70,'#6e443c','character_line')
        box(m,x+sgn*.94,.19,z,0.06,.13,1.72,dark,'side_skirt')
        box(m,x+sgn*.965,.78,z+.98,.025,.05,.13,'#e8d9a8','emit:repeater')
        beam(m,(x+sgn*.82,1.00,z+.92),(x+sgn*.97,1.035,z+.90),.032,.045,dark,'mirror_stalk')
        bevel(m,x+sgn*1.00,1.005,z+.90,.11,.10,.19,.035,col,paint)
        box(m,x+sgn*1.00,.985,z+.90,.105,.025,.17,dark,'mirror_cap')
        box(m,x+sgn*1.00,1.02,z+.80,.085,.075,.018,'#a9c6cd',glass)
        box(m,x+sgn*1.058,1.015,z+.90,.016,.022,.13,'#f0dfae','emit:mirror_indicator')
    disc(m,x-.962,.80,z-1.52,.072,'#8a5546','fuel_flap',axis='x',n=12)
    # ---- Wheels in arches ----
    for sgn in [-1,1]:
        for zz in [-1.22,1.22]:
            cz=z+zz
            annulus(m,x+sgn*.952,.335,cz,.335,.425,'#1c242a','wheel_arch',axis='x',n=16,a_lo=-.35,a_hi=math.pi+.35)
            annulus(m,x+sgn*.962,.335,cz,.415,.45,col,paint,axis='x',n=14,a_lo=-.15,a_hi=math.pi+.15)
            for i in range(20):
                a0,a1=i*2*math.pi/20,(i+1)*2*math.pi/20
                p=lambda a,ax,r:(x+sgn*ax,.335+r*math.sin(a),cz+r*math.cos(a))
                m.quad(p(a0,.79,.335),p(a1,.79,.335),p(a1,.955,.335),p(a0,.955,.335),'#242e34','tire')
                m.quad(p(a0,.955,.335),p(a1,.955,.335),p(a1,.968,.238),p(a0,.968,.238),'#313d44','tire')
            # Dark inner barrel OUTBOARD of the body loft (x~.95) so spoke
            # gaps read as shadow/brake, never red bodywork behind the wheel.
            disc(m,x+sgn*.960,.335,cz,.238,'#1e262c','wheel_barrel',axis='x',n=20)
            disc(m,x+sgn*.963,.335,cz,.165,'#78858a','metal:brake',axis='x',n=18)
            annulus(m,x+sgn*.964,.335,cz,.165,.182,'#4c585e','brake_edge',axis='x',n=18)
            box(m,x+sgn*.965,.42,cz-.10,.018,.13,.07,'#8c4a3e','brake_caliper')
            annulus(m,x+sgn*.970,.335,cz,.205,.24,'#b6c2c4','metal:rim',axis='x',n=20)
            for j in range(5):                                      # five spokes
                a=j*2*math.pi/5+.3
                p=lambda aa,r:(x+sgn*.967,.335+r*math.sin(aa),cz+r*math.cos(aa))
                m.quad(p(a-.17,.055),p(a+.17,.055),p(a+.13,.215),p(a-.13,.215),'#8fa2a6','metal:spoke')
            disc(m,x+sgn*.974,.335,cz,.068,'#c7d2d2','metal:hub',axis='x',n=12)
            disc(m,x+sgn*.980,.335,cz,.030,dark,'hub_cap',axis='x',n=10)
    # ---- Front face ----
    bevel(m,x,.50,z+1.99,.86,.24,.13,.04,dark,'grille')
    for i in range(3): box(m,x,.545+i*.065,z+2.06,.76,.022,.02,'#b9c6c8','metal:grille_slat')
    disc(m,x,.625,z+2.07,.062,'#d3dcda','metal:emblem',axis='z',n=14)
    disc(m,x,.625,z+2.075,.040,trim,'emblem_core',axis='z',n=12)
    for sgn in [-1,1]:
        bevel(m,x+sgn*.60,.535,z+1.97,.47,.17,.15,.04,dark,'headlamp_housing')
        bevel(m,x+sgn*.60,.56,z+2.035,.42,.12,.05,.02,'#f6e6bd','emit:head')
        box(m,x+sgn*.60,.655,z+2.05,.40,.028,.03,'#fff3cf','emit:drl')
        disc(m,x+sgn*.50,.575,z+2.065,.052,'#cfe0e2','metal:projector',axis='z',n=12)
        disc(m,x+sgn*.71,.575,z+2.065,.038,'#b9ced2','metal:projector',axis='z',n=10)
        disc(m,x+sgn*.66,.335,z+2.02,.055,'#e9dcb4','emit:fog',axis='z',n=12)
        box(m,x+sgn*.82,.42,z+1.99,.10,.16,.08,dark,'bumper_vent')
    bevel(m,x,.285,z+1.96,1.58,.17,.16,.05,dark,'lower_intake')
    for i in range(7): box(m,x-.60+i*.20,.30,z+2.045,.035,.13,.02,trim,'intake_fin')
    box(m,x,.425,z+2.045,.44,.125,.02,'#e3dfd0','plate')
    # ---- Rear face ----
    for sgn in [-1,1]:
        bevel(m,x+sgn*.57,.645,z-1.99,.52,.15,.11,.035,'#3a2321','tail_housing')
        bevel(m,x+sgn*.57,.67,z-2.04,.46,.085,.04,.018,'#a83e34','emit:tail')
        box(m,x+sgn*.57,.735,z-2.05,.42,.020,.025,'#cf6a55','emit:tail_strip')
        box(m,x+sgn*.57,.645,z-2.055,.42,.014,.02,'#5e2f2c','tail_divider')
        box(m,x+sgn*.63,.385,z-2.02,.26,.035,.025,'#96403a','reflector')
        annulus(m,x+sgn*.58,.215,z-2.045,.034,.048,'#9fb2b4','metal:exhaust',axis='z',n=12)
        disc(m,x+sgn*.58,.215,z-2.05,.034,'#141a1e','exhaust_bore',axis='z',n=12)
    box(m,x,.685,z-2.04,.60,.028,.022,trim,'trunk_trim')
    box(m,x,.475,z-2.025,.56,.185,.035,'#2c343a','plate_recess')
    box(m,x,.50,z-2.05,.43,.115,.018,'#e3dfd0','plate')
    disc(m,x,.785,z-2.015,.042,'#d3dcda','metal:emblem',axis='z',n=12)
    bevel(m,x,.862,z-1.97,1.30,.045,.18,.02,col,paint)              # spoiler lip
    bevel(m,x,.30,z-1.97,1.62,.16,.15,.05,col,paint)               # painted rear bumper
    bevel(m,x,.20,z-1.96,1.44,.13,.14,.04,dark,'diffuser')         # recessed valance
    for i in range(5): box(m,x-.40+i*.20,.165,z-2.01,.032,.095,.04,trim,'diffuser_fin')
    rotate_new(m,counts,x,z,math.pi/2)

def neighborhood():
    m=Mesh();box(m,0,-.24,8,106,.2,65,'#8ca37c','ground');box(m,0,-.045,10.6,105,.045,7.0,'#606e71','road')
    for z in [6.55,14.65]:
        box(m,0,0,z,105,.12,1.1,'#c1baaa','sidewalk');box(m,0,.04,z+(.55 if z<10 else -.55),105,.14,.16,'#e5dac3','curb')
        for i in range(-48,49,2):box(m,i,.121,z,.018,.008,1.1,'#a69d8d','joints')
    for i in range(-48,50,4):box(m,i,.006,10.6,2,.012,.105,'#e0d8be','marking')
    doorway_house(m,0,0)
    for i,x in enumerate([-39,-26,-13,13,26,39]):
        house_mesh(m,x,0,'neighbor_'+str(i),['#cbd3be','#dfc2a6','#d7d0bc','#c2cbbb'][i%4])
        for xx in [x-4.5,x+4.5]:tree(m,xx,5.55,.85)
    for i,x in enumerate([-34,-20,-6.5,7,20,34]):
        counts={k:len(v) for k,v in m.groups.items()};house_mesh(m,x,23.5,'opposite_'+str(i),['#bbc6b7','#d5c1a1','#c8cdd0'][i%3]);rotate_new(m,counts,x,23.5,math.pi);tree(m,x+4.5,16.3,.78)
    for x in range(-40,45,9):
        lamp(m,8.0 if x==5 else x,7.2,1);box(m,x,0,5.9,1.5,.07,.7,'#a3a59a','driveway')
    for x,ps in [(-8.2,1.15),(9.45,.92),(24,1.1),(-20,1.0)]:plant(m,x,5.8,ps)
    # city silhouette adds real depth, not a pasted background.
    for i,x in enumerate(range(-54,60,9)):
        h=7+(i*7%11);zz=-17-(i%2)*5
        facade=['#7e97a0','#a79b88','#8ba3a8','#9aa894','#74899b','#b0a08e'][i%6]
        trimc=['#546e7a','#7a6a58','#5f7d84','#687a68'][i%4]
        box(m,x,0,-20-(i%2)*5,6,h,6,facade,'distant')
        box(m,x,h-.08,-20-(i%2)*5,6.25,.22,6.25,trimc,'distant_parapet')
        box(m,x+1.1,h+.14,-20-(i%2)*5,2.2,.55,2.6,'#71858b','distant_roofplant')
        cyl(m,x-1.7,h+.14,-21-(i%2)*5,.42,.8,'#93a1a3','distant_tank',10)
        # vertical accent panel + ground-floor band break the plain slab
        m.quad((x-2.97,0,zz+.03),(x-2.52,0,zz+.03),(x-2.52,h-.2,zz+.03),(x-2.97,h-.2,zz+.03),trimc,'distant_panel')
        box(m,x,0,zz+.10,6.05,.95,.14,trimc,'distant_groundband')
        for fl,y in enumerate(np.arange(1.35,h-1.15,2.15)):
            yy=float(y)
            m.quad((x-3.02,yy-.28,zz+.02),(x+3.02,yy-.28,zz+.02),(x+3.02,yy-.16,zz+.02),(x-3.02,yy-.16,zz+.02),trimc,'distant_floorband')
            for j,xx in enumerate([-1.85,0,1.85]):
                lit=(i*3+j+fl)%23==0
                glass='#d9bd8a' if lit else ['#486b7a','#5d7f8a','#75929b','#3f5f6e'][(i+j+fl)%4]
                m.quad((x+xx-.52,yy,zz+.03),(x+xx+.52,yy,zz+.03),(x+xx+.52,yy+1.22,zz+.03),(x+xx-.52,yy+1.22,zz+.03),'#c8cbc0','distant_frame')
                m.quad((x+xx-.44,yy+.07,zz+.05),(x+xx+.44,yy+.07,zz+.05),(x+xx+.44,yy+1.15,zz+.05),(x+xx-.44,yy+1.15,zz+.05),glass,'emit:distant_window' if lit else 'far_glass')
                m.quad((x+xx-.025,yy+.07,zz+.07),(x+xx+.025,yy+.07,zz+.07),(x+xx+.025,yy+1.15,zz+.07),(x+xx-.025,yy+1.15,zz+.07),'#c8cbc0','distant_frame')
                m.quad((x+xx-.58,yy-.09,zz+.10),(x+xx+.58,yy-.09,zz+.10),(x+xx+.58,yy,zz+.10),(x+xx-.58,yy,zz+.10),'#b7bcb0','distant_sill')
                if (i+j+fl)%4==1:box(m,x+xx+.72,yy+.18,zz+.16,.42,.38,.30,'#a9b2ae','distant_ac')
                if fl%2==1 and j==1:
                    box(m,x+xx,yy-.20,zz+.42,1.55,.09,.80,'#aeb6ac','distant_balcony')
                    m.quad((x+xx-.78,yy+.30,zz+.80),(x+xx+.78,yy+.30,zz+.80),(x+xx+.78,yy+.38,zz+.80),(x+xx-.78,yy+.38,zz+.80),trimc,'distant_rail')
            for j,dz in enumerate([-1.6,.2,1.9]):               # east side windows
                m.quad((x+3.03,yy,zz-3+dz-.45),(x+3.03,yy,zz-3+dz+.45),(x+3.03,yy+1.15,zz-3+dz+.45),(x+3.03,yy+1.15,zz-3+dz-.45),
                       ['#527380','#6b909a','#80969b'][(i+j+fl)%3],'far_glass')
                m.quad((x+3.045,yy-.08,zz-3+dz-.54),(x+3.045,yy-.08,zz-3+dz+.54),(x+3.045,yy,zz-3+dz+.54),(x+3.045,yy,zz-3+dz-.54),'#b7bcb0','distant_sill')
        # --- Anti-slab articulation (anchors/footprints unchanged) ---
        # Stepped parapet bays + cornice shadow band break the flat roofline.
        for j,(dx,ww,ph) in enumerate([(-2.0,2.05,.30),(0,2.0,.52),(2.0,2.05,.38)]):
            box(m,x+dx,h+.10,zz-.12,ww,ph,.24,trimc,'distant_parapet_step')
            box(m,x+dx,h+.10+ph,zz-.12,ww+.08,.07,.32,'#c8cbc0','distant_coping')
        box(m,x,h-.42,zz+.06,6.18,.16,.14,trimc,'distant_cornice')
        box(m,x,h-.58,zz+.035,6.06,.07,.07,'#46545a','distant_shadow_gap')
        box(m,x+3.06,h-.42,zz-3,.14,.16,6.18,trimc,'distant_cornice')
        # Full-height pilasters/fins and recessed spandrel panels.
        for dx in [-2.88,-.95,.95,2.88]:
            box(m,x+dx,.0,zz+.07,.17,h-.55,.15,trimc,'distant_pilaster')
            box(m,x+dx,h-.62,zz+.10,.25,.14,.20,'#c8cbc0','distant_pilaster_cap')
        for fl,y in enumerate(np.arange(1.35,h-1.15,2.15)):
            yy=float(y)
            for j,xx in enumerate([-1.85,0,1.85]):
                panel=['#6d858c','#97876f','#7d968a','#8696a2'][(i+j+fl)%4]
                m.quad((x+xx-.62,yy+1.30,zz+.025),(x+xx+.62,yy+1.30,zz+.025),
                       (x+xx+.62,yy+1.62,zz+.025),(x+xx-.62,yy+1.62,zz+.025),panel,'distant_spandrel')
                if (i+j)%3==0:  # louver vent beside selected windows
                    for k in range(3):
                        m.quad((x+xx+.66,yy+.25+k*.22,zz+.04),(x+xx+.88,yy+.25+k*.22,zz+.04),
                               (x+xx+.88,yy+.33+k*.22,zz+.04),(x+xx+.66,yy+.33+k*.22,zz+.04),'#54666c','distant_louver')
        # Roofline variety by block: penthouse+sign / mansard cap / terrace.
        accent=['#38616e','#8c5a44','#497179','#6d7a52','#5a6e8c'][i%5]
        if i%3==0:
            box(m,x-.9,h+.12,zz-2.7,3.1,1.05,3.2,facade,'distant_penthouse')
            box(m,x-.9,h+1.17,zz-2.7,3.35,.16,3.45,trimc,'distant_penthouse_roof')
            for dx in [-1.75,-.9,-.05]:
                m.quad((x+dx-.34,h+.38,zz-1.08),(x+dx+.34,h+.38,zz-1.08),
                       (x+dx+.34,h+1.02,zz-1.08),(x+dx-.34,h+1.02,zz-1.08),'#527380','far_glass')
            box(m,x+1.85,h+.55,zz-.55,1.55,.78,.12,accent,'distant_sign')
            for k in range(3):box(m,x+1.85,h+.72+k*.20,zz-.47,1.25,.07,.03,'#e6ddc0','sign_stripe')
        elif i%3==1:
            m.gable(x,h+.18,zz-3,5.7,5.2,.85,trimc,'distant_mansard')
            for dx in [-1.7,0,1.7]:
                box(m,x+dx,h+.30,zz-.62,.72,.62,.55,facade,'distant_dormer')
                m.quad((x+dx-.24,h+.42,zz-.33),(x+dx+.24,h+.42,zz-.33),
                       (x+dx+.24,h+.82,zz-.33),(x+dx-.24,h+.82,zz-.33),'#5d7f8a','far_glass')
                box(m,x+dx,h+.92,zz-.62,.86,.09,.68,accent,'distant_dormer_cap')
        else:
            for dx in np.arange(-2.7,2.75,.9):                  # terrace railing
                box(m,x+float(dx),h+.14,zz-.55,.055,.62,.055,trimc,'distant_rail_post')
            box(m,x,h+.72,zz-.55,5.6,.06,.06,trimc,'distant_rail')
            box(m,x,h+.45,zz-.55,5.6,.04,.04,trimc,'distant_rail')
            for dx in [-1.9,1.9]:                               # pergola posts+beams
                box(m,x+dx,h+.14,zz-2.2,.09,1.05,.09,trimc,'distant_pergola')
            for k in range(5):box(m,x-2.1+k*1.05,h+1.19,zz-2.2,.10,.07,1.5,accent,'distant_pergola')
            box(m,x+2.55,h-1.9,zz+.10,.52,2.6,.10,accent,'distant_vertical_sign')
            for k in range(4):box(m,x+2.55,h-1.55+k*.55,zz+.17,.34,.09,.03,'#e6ddc0','sign_stripe')
        # Rooftop clutter with structure: tank legs, vent stack, antenna.
        for dx in [-.32,.32]:
            for dz in [-.32,.32]:box(m,x-1.7+dx,h+.14,zz-4+dz,.07,.30,.07,trimc,'distant_tank_leg')
        cyl(m,x+2.35,h+.14,zz-4.4,.16,.85,'#93a1a3','distant_vent',9)
        cyl(m,x+2.35,h+.99,zz-4.4,.24,.12,trimc,'distant_vent_cap',9)
        if i%2==0:
            cyl(m,x-2.55,h+.14,zz-4.6,.035,1.9,'#72868c','distant_antenna',6)
            box(m,x-2.55,h+1.72,zz-4.6,.72,.045,.045,trimc,'distant_antenna')
    # Distant blocks at street end give an urban horizon with actual depth.
    for i in range(6):
        x=48+(i%3)*7; z=-5+(i//3)*31; h=9+(i*3)%8
        box(m,x,0,z,5.5,h,7.0,['#87a0a6','#a89c8a','#7d97a2','#98a894'][i%4],'distant_east')
        box(m,x,h-.08,z,5.75,.22,7.25,['#546e7a','#7a6a58','#5f7d84'][i%3],'distant_parapet')
        for fl,y in enumerate(np.arange(1.2,h-1.2,2.2)):
            yy=float(y)
            m.quad((x-2.78,yy-.26,z-3.52),(x-2.78,yy-.26,z+3.52),(x-2.78,yy-.15,z+3.52),(x-2.78,yy-.15,z-3.52),
                   ['#546e7a','#7a6a58','#5f7d84'][i%3],'distant_floorband')
            for j,zz in enumerate([-2.2,0,2.2]):
                m.quad((x-2.76,yy,z+zz-.55),(x-2.76,yy,z+zz+.55),(x-2.76,yy+1.25,z+zz+.55),(x-2.76,yy+1.25,z+zz-.55),'#c0c7bf','distant_frame')
                m.quad((x-2.79,yy+.08,z+zz-.46),(x-2.79,yy+.08,z+zz+.46),(x-2.79,yy+1.17,z+zz+.46),(x-2.79,yy+1.17,z+zz-.46),
                       ['#486b7a','#5d7f8a','#75929b'][(i+j+fl)%3],'far_glass')
                m.quad((x-2.82,yy+1.32,z+zz-.62),(x-2.82,yy+1.32,z+zz+.62),
                       (x-2.82,yy+1.58,z+zz+.62),(x-2.82,yy+1.58,z+zz-.62),
                       ['#6d858c','#97876f','#7d968a'][(i+j+fl)%3],'distant_spandrel')
        trim_e=['#546e7a','#7a6a58','#5f7d84'][i%3]
        accent_e=['#38616e','#8c5a44','#497179','#6d7a52'][i%4]
        for dz in [-3.35,-1.12,1.12,3.35]:                      # west-face pilasters
            box(m,x-2.80,0,z+dz,.15,h-.5,.18,trim_e,'distant_pilaster')
        box(m,x-2.82,h-.45,z,.16,.17,7.2,trim_e,'distant_cornice')
        for dz,ph in [(-2.35,.34),(0,.56),(2.35,.42)]:          # stepped parapet
            box(m,x-2.72,h+.12,z+dz,.24,ph,2.3,trim_e,'distant_parapet_step')
            box(m,x-2.72,h+.12+ph,z+dz,.32,.07,2.38,'#c8cbc0','distant_coping')
        if i%2==0:                                              # penthouse + sign
            box(m,x+.5,h+.14,z,3.4,1.0,4.2,['#87a0a6','#a89c8a','#7d97a2','#98a894'][i%4],'distant_penthouse')
            box(m,x+.5,h+1.14,z,3.65,.15,4.45,trim_e,'distant_penthouse_roof')
            box(m,x-2.88,h-2.1,z+2.55,.10,2.5,.55,accent_e,'distant_vertical_sign')
            for k in range(4):box(m,x-2.94,h-1.75+k*.55,z+2.55,.03,.09,.36,'#e6ddc0','sign_stripe')
        else:                                                   # mansard cap + dormers
            m.gable(x,h+.16,z,5.2,6.7,.8,trim_e,'distant_mansard')
            for dz in [-2.0,0,2.0]:
                box(m,x-2.55,h+.28,z+dz,.55,.60,.74,['#87a0a6','#a89c8a','#7d97a2','#98a894'][i%4],'distant_dormer')
                m.quad((x-2.84,h+.40,z+dz-.25),(x-2.84,h+.40,z+dz+.25),
                       (x-2.84,h+.78,z+dz+.25),(x-2.84,h+.78,z+dz-.25),'#5d7f8a','far_glass')
        cyl(m,x+1.8,h+.14,z-2.4,.38,.8,'#98a4a6','distant_tank',10)
        cyl(m,x-1.6,h+.14,z+2.6,.15,.8,'#93a1a3','distant_vent',9)
    # roadside drains, hedges, curb details, rooftop accents, and crossing at far end
    for x in range(-45,47,3):
        box(m,x,.016,7.13,1.0,.012,.19,'#45585b','drain');
        for j in range(5):box(m,x-.4+j*.20,.031,7.13,.045,.01,.20,'#939b95','drain_grate')
    for x in [-34,-21,-8,8,21,34]:
        # Low, separated hedge puffs in a shallow bed -- they must not
        # fuse with the street-tree canopy into one green column.
        box(m,x+.85,0,5.22,2.35,.07,.58,'#a89a81','planterborder')
        box(m,x+.85,.065,5.22,2.18,.035,.44,'#5e4c38','hedge_soil')
        for j in range(6):
            _blob(m,x+j*.36,.30+(j%2)*.045,5.18,.215,
                  ['#708d61','#678a5e','#7b9c6c'][j%3],'hedge',.82,7,3,phase=j*1.21+x)
    for x in [-42,42]:
        for z in np.arange(7.8,13.5,.7):box(m,x,.008,float(z),1.65,.012,.34,'#ded8c5','crosswalk')
    vehicle(m,11.4,8.65,'#b54e3d','red_car');vehicle(m,-16,12.2,'#7c9a9c','parked_car')
    # Extended physical city beyond the former abrupt road end.
    box(m,74,-.23,10.6,48,.18,64,'#809681','east_ground')
    box(m,69,-.05,10.6,34,.055,7.0,'#4e6167','east_road')
    for z in [6.55,14.65]:
        box(m,69,0,z,34,.12,1.1,'#b8b7a7','east_walk');box(m,69,.04,z+(.55 if z<10 else -.55),34,.14,.16,'#d7ceba','east_curb')
    for x in range(52,86,4):box(m,x,.009,10.6,2,.01,.11,'#d7d4be','east_marking')
    box(m,88,-.04,10.6,6,.05,62,'#53646a','cross_street')
    box(m,94,0,10.6,5,.18,16,'#a5ad94','plaza');box(m,94,.18,10.6,3.8,.22,13,'#a5a793','plaza_border')
    for z in [5,10.6,16]:tree(m,94,z,1.15,'plaza_trees')
    def tower(x,z,w,d,h,i):
        color=['#6f8b94','#a89a86','#7d95a0','#98a89b','#687f92','#b09a84'][i%6];trim=['#435e6a','#6b5a48','#4f6e78','#5a6e5e'][i%4]
        accent=['#38616e','#8c5a44','#497179','#6d7a52','#5a6e8c'][i%5]
        bevel(m,x,0,z,w,h,d,.19,color,'east_tower');box(m,x,h-.12,z,w+.18,.22,d+.18,trim,'roofline');box(m,x,h+.1,z,w*.48,.54,d*.55,'#71858b','roofplant')
        if i%3==0:box(m,x,h+.64,z,.09,2.4,.09,'#72868c','antenna')
        # parapet, water tank, pipes, rooftop sign, entrance canopy
        box(m,x-w/2+.08,h+.10,z,.16,.55,d,'#7d8f94','parapet');box(m,x+w/2-.08,h+.10,z,.16,.55,d,'#7d8f94','parapet')
        cyl(m,x+w*.26,h+.10,z-d*.24,.55,.95,'#93a1a3','water_tank',12);box(m,x+w*.26,h+1.05,z-d*.24,1.2,.10,1.2,trim,'tank_lid')
        cyl(m,x-w*.30,h+.10,z+d*.26,.09,1.15,'#7b8a8e','roof_pipe',8)
        box(m,x-w/2-.10,h-1.15,z,.14,1.05,d*.52,accent,'tower_sign')
        for k in range(3):box(m,x-w/2-.18,h-.85+k*.30,z,.03,.09,d*.38,'#e6ddc0','sign_stripe')
        # vertical accent panel + drain/utility pipes on the street facade
        m.quad((x-w/2-.03,0,z-d/2+.35),(x-w/2-.03,0,z-d/2+1.25),(x-w/2-.03,h-.25,z-d/2+1.25),(x-w/2-.03,h-.25,z-d/2+.35),accent,'tower_panel')
        m.quad((x-w/2-.03,0,z+d/2-1.05),(x-w/2-.03,0,z+d/2-.35),(x-w/2-.03,h-.25,z+d/2-.35),(x-w/2-.03,h-.25,z+d/2-1.05),trim,'tower_panel')
        for dz in [-d/2+.62,d/2-.62]:
            cyl(m,x-w/2-.16,0,z+dz,.055,h-.3,'#7b8a8e','tower_pipe',8)
            for yy in np.arange(1.6,h-.6,2.4):box(m,x-w/2-.16,float(yy),z+dz,.16,.07,.16,trim,'pipe_bracket')
        # ground-floor storefront band beside the lobby (near towers)
        if x<90:
            box(m,x-w/2-.07,.12,z+d*.30,.10,2.15,d*.30,'#3d545e','glass:storefront')
            box(m,x-w/2-.13,2.32,z+d*.30,.06,.34,d*.32,accent,'storefront_sign')
            for k in range(3):box(m,x-w/2-.17,2.42,z+d*.30-d*.10+k*d*.10,.025,.10,d*.07,'#e6ddc0','sign_stripe')
            box(m,x-w/2-.45,2.72,z+d*.30,.85,.09,d*.36,trim,'storefront_awning')
        box(m,x-w/2-.65,2.62,z,1.35,.14,3.1,trim,'canopy')
        for dz in [-1.35,1.35]:box(m,x-w/2-1.22,0,z+dz,.13,2.62,.13,'#67787e','canopy_post')
        box(m,x-w/2-.06,0,z,.12,2.5,2.2,'#3d545e','glass:tower_lobby')
        box(m,x-w/2-.13,2.28,z,.05,.16,2.2,'#e8dcae','emit:lobby')
        for fl,y in enumerate(np.arange(1.0,h-.5,2.4)):
            yy=float(y);box(m,x-w/2-.016,yy-.14,z,.034,.10,d+.06,trim,'floorband')
            for j in range(max(2,int(d/2.0))):
                zz=z-d/2+(j+.5)*d/max(2,int(d/2.0));glass=['#3f5f6e','#527380','#6b909a','#80969b'][(i+j+int(y))%4]
                lit=(i*2+j+fl)%29==0
                m.quad((x-w/2-.035,yy,zz-.57),(x-w/2-.035,yy,zz+.57),(x-w/2-.035,yy+1.38,zz+.57),(x-w/2-.035,yy+1.38,zz-.57),
                       '#d9bd8a' if lit else glass,'emit:tower_window' if lit else 'far_glass')
                # inset frame + mullion + sill on the street-facing facade
                m.quad((x-w/2-.045,yy,zz-.025),(x-w/2-.045,yy,zz+.025),(x-w/2-.045,yy+1.38,zz+.025),(x-w/2-.045,yy+1.38,zz-.025),'#c8cbc0','window_frame')
                m.quad((x-w/2-.09,yy-.07,zz-.64),(x-w/2-.09,yy-.07,zz+.64),(x-w/2-.09,yy,zz+.64),(x-w/2-.09,yy,zz-.64),'#b7bcb0','window_sill')
                if x<90 and fl%2==1:  # balconies + AC on nearer towers only
                    box(m,x-w/2-.42,yy-.18,zz,.85,.09,1.55,'#aeb6ac','balcony')
                    m.quad((x-w/2-.82,yy+.36,zz-.78),(x-w/2-.82,yy+.36,zz+.78),(x-w/2-.82,yy+.44,zz+.78),(x-w/2-.82,yy+.44,zz-.78),trim,'balcony_rail')
                    for dz in [-.72,0,.72]:
                        m.quad((x-w/2-.82,yy-.12,zz+dz-.02),(x-w/2-.82,yy-.12,zz+dz+.02),(x-w/2-.82,yy+.38,zz+dz+.02),(x-w/2-.82,yy+.38,zz+dz-.02),trim,'balcony_post')
                    for dz in [-.78,.78]:
                        m.quad((x-w/2-.82,yy+.36,zz+dz),(x-w/2-.05,yy+.36,zz+dz),(x-w/2-.05,yy+.44,zz+dz),(x-w/2-.82,yy+.44,zz+dz),trim,'balcony_rail')
                    if (i+j+fl)%3==0:
                        box(m,x-w/2-.70,yy+.02,zz,.24,.20,1.15,'#8a6f52','balcony_planter')
                        for dz in [-.38,0,.38]:_blob(m,x-w/2-.70,yy+.30,zz+dz,.20,'#6d8f5e','balcony_green',.85,6,3)
                    box(m,x-w/2-.22,yy+.55,zz+.92,.34,.44,.55,'#a9b2ae','ac_unit')
                    box(m,x-w/2-.40,yy+.62,zz+.92,.03,.30,.42,'#77827e','ac_grille')
            for side in [-1,1]:
                zz=z+side*(d/2+.025)
                for j in range(max(2,int(w/2.2))):
                    xx=x-w/2+(j+.5)*w/max(2,int(w/2.2));glass=['#527380','#6b909a','#80969b'][(i+j+int(y))%3]
                    m.quad((xx-.59,yy,zz),(xx+.59,yy,zz),(xx+.59,yy+1.4,zz),(xx-.59,yy+1.4,zz),glass,'far_glass')
    for i,(x,z,w,d,h) in enumerate([(57,-1,8,9,12),(66,-1,7,9,17),(77,-2,9,10,13),(57,23,8,9,16),(69,24,8,10,12),(80,24,9,9,19),(100,-8,9,11,20),(101,5,8,9,25),(104,17,10,11,16),(102,31,9,10,23),(116,-2,11,12,31),(119,13,10,12,27),(115,29,12,11,21)]):tower(x,z,w,d,h,i)
    for i,x in enumerate(range(48,88,7)):
        for z in [5.4,15.9]:tree(m,x,z,.8+(i%3)*.13,'east_trees');lamp(m,x+.9,z,1)
    for x in range(-42,48,13):
        for z in [5.8,15.5]:
            box(m,x,.0,z,.42,.75,.40,'#687d78','bin');box(m,x,.73,z,.45,.07,.43,'#435c5b','binlid')
    for x in [-39,-26,-13,0,13,26,39]:
        box(m,x,4.54,0,11.15,.11,.16,'#755242','roofridge');box(m,x,.08,4.23,10.35,.18,.10,'#a89b85','plinth')
        for dx in [-3.4,-.7]:box(m,x+dx,2.49,4.31,2.0,.14,.52,'#aa795d','windowawning')
    for x in [-17,0,17,34,51,68]:
        cyl(m,x,0,15.2,.075,5.1,'#59676b','utility',8);box(m,x,4.86,15.2,.80,.075,.12,'#63777b','crossarm')
    for a in [-17,0,17,34,51]:
        for z in [14.98,15.41]:
            for j in range(12):
                x=a+j*17/12;xx=a+(j+1)*17/12;y=4.98-.39*math.sin(math.pi*j/12);yy=4.98-.39*math.sin(math.pi*(j+1)/12)
                m.quad((x,y,z),(xx,yy,z),(xx,yy+.026,z),(x,y+.026,z),'#53656b','cables')
    # Street-scale articulation: roof tiles, eaves, recessed wall panels,
    # side windows, front landscaping and a few different roof accents.
    for i,x in enumerate([-39,-26,-13,0,13,26,39]):
        for z,sign in [(4.38,1),(-4.38,-1)]:
            box(m,x,3.03,z,10.94,.15,.17,'#70564a','gutter')
            for dx in [-4.8,4.8]:box(m,x+dx,.26,z,.085,2.78,.09,'#82776b','downpipe')
        for xx in [-3.5,-.65]:
            box(m,x+xx,1.05,4.25,2.02,.12,.26,'#a68a6f','window_sill');box(m,x+xx,2.44,4.26,2.10,.13,.18,'#b9aa90','lintel')
        for side in [-1,1]:
            for zz in [-2,1.15]:window(m,x+side*5.2,1.15,zz,1.30,1.20,'right' if side>0 else 'left','sidewall','#72939a','#e0d3ba')
        for k in range(-5,6):
            for z in [-1.0,1.0]:
                # modest raised roof seams follow the gable slope
                y=4.60-abs(z)*1.50/4.4
                box(m,x+k*.93,y-.025,z,.034,.05,.12,'#785345','roof_seam')
        if i%3==1:box(m,x-3.75,3.15,-1.7,.62,1.20,.61,'#a19584','chimney');box(m,x-3.75,4.34,-1.7,.76,.12,.75,'#7e6956','chimney_cap')
        for xx in [-3.8,3.8]:box(m,x+xx,0,5.48,.85,.12,.50,'#a89a81','garden_edge')
    for x in [-30,-10,20,40,62,78]:
        for z in [7.0,14.2]:
            box(m,x,.12,z,.14,.56,.14,'#758385','bollard');box(m,x,.56,z,.15,.08,.15,'#c9b579','bollard_cap')
    for x,z in [(61,16.9),(76,4.6),(34,16.2)]:
        box(m,x,.0,z,.11,2.45,.11,'#647980','signpost');box(m,x,1.98,z,.85,.40,.095,'#497179','wayfinding');box(m,x,2.12,z+.05,.59,.042,.012,'#e0d8bd','signstripe')
    # ---- v3.3 street dressing (kept clear of actor paths x2..11,z5..11) ----
    def hydrant(x,z):
        cyl(m,x,0,z,.17,.16,'#8c4a3e','hydrant',10);cyl(m,x,.14,z,.125,.52,'#b65b47','hydrant',10)
        m.sphere(x,.72,z,.14,'#c46a52','hydrant',.8)
        for dx,dz in [(.16,0),(-.16,0),(0,.16)]:
            cyl(m,x+dx,.42,z+dz,.055,.14,'#d8c9a3','metal:hydrant_cap',8)
        box(m,x,.80,z,.07,.10,.07,'#7e4a3c','hydrant')
    for x,z in [(-3.4,14.15),(19.5,6.95),(44,14.15),(63,6.95)]:hydrant(x,z)
    def planter(x,z):
        bevel(m,x,0,z,1.15,.42,.55,.06,'#9a8a74','planter');box(m,x,.40,z,1.02,.07,.44,'#5e4c38','soil')
        for dx in [-.36,0,.36]:_blob(m,x+dx,.62,z,.30,'#6d8f5e','planter_green',.85,7,3)
    for x,z in [(-11,6.55),(23,14.65),(-24,14.65),(38,6.55),(56,14.65)]:planter(x,z)
    # Bus shelter on the north sidewalk, east of the action.
    bx,bz=30,6.35
    for dx in [-1.7,1.7]:box(m,bx+dx,0,bz-.55,.11,2.45,.11,'#5d6e72','bus_stop')
    box(m,bx,2.42,bz-.15,3.9,.12,1.25,'#497179','bus_roof');box(m,bx,2.30,bz+.42,3.9,.16,.07,'#e0d8bd','bus_fascia')
    box(m,bx,.55,bz-.58,3.5,1.55,.05,'#7d9aa2','glass:bus_stop')
    box(m,bx,.48,bz-.25,3.2,.08,.42,'#8a7358','bus_bench')
    for dx in [-1.4,0,1.4]:box(m,bx+dx,0,bz-.25,.09,.48,.36,'#5d6e72','bus_bench_leg')
    box(m,bx+2.25,0,bz+.25,.09,2.9,.09,'#647980','bus_sign_post')
    box(m,bx+2.25,2.35,bz+.25,.62,.62,.06,'#38616e','bus_sign');box(m,bx+2.25,2.58,bz+.29,.44,.10,.02,'#e8e2c8','sign_stripe')
    # Small warung kiosk on the south side, crates and striped awning.
    kx,kz=24,16.6
    box(m,kx,0,kz,3.4,2.35,2.0,'#c9b490','kiosk')
    box(m,kx,.95,kz-1.06,3.0,.10,.55,'#8a7358','kiosk_counter')
    box(m,kx,1.35,kz-1.02,2.9,1.0,.06,'#4c3f31','kiosk_opening')
    for i in range(6):box(m,kx-1.55+i*.62,2.42,kz-.75,.62,.07,1.7,'#b65b47' if i%2 else '#e4d8bd','kiosk_awning')
    box(m,kx,2.62,kz-.2,2.7,.5,.08,'#38616e','kiosk_sign')
    for i in range(3):box(m,kx-.85+i*.8,2.78,kz-.25,.55,.09,.02,'#e8e2c8','sign_stripe')
    for i,(dx,dz) in enumerate([(-2.1,-.6),(-2.1,-.05),(2.05,-.5)]):
        box(m,kx+dx,0,kz+dz,.55,.42,.55,['#7a9a8c','#b28a5e','#8c9aa6'][i],'crate')
    for i in range(5):box(m,kx-1.1+i*.55,1.06,kz-1.06,.34,.30,.30,['#c4a35e','#9a6b52','#7d9a72'][i%3],'kiosk_goods')
    # Traffic light + gantry sign at the east crossing.
    box(m,46.5,0,6.6,.14,5.4,.14,'#55666c','traffic_pole');box(m,46.5,5.25,9.2,.12,.12,5.4,'#55666c','traffic_arm')
    for zz in [8.6,11.4]:
        box(m,46.5,4.55,zz,.34,.95,.30,'#2e3a40','traffic_head')
        for i,col in enumerate(['#8c4a42','#c9a85e','#5e8c66']):
            disc(m,46.31,5.28-i*.30,zz,.095,col,'emit:traffic' if i==2 else 'traffic_lens',axis='x',n=12)
    box(m,52,0,14.7,.13,4.6,.13,'#5d6e72','gantry_post');box(m,52,3.9,11.8,.10,.10,5.9,'#5d6e72','gantry_arm')
    box(m,52,3.15,10.6,.07,1.05,3.4,'#38616e','gantry_sign')
    for i in range(3):box(m,51.95,3.75-i*.32,10.6,.02,.10,2.7,'#e8e2c8','sign_stripe')
    # Wet-morning road surface: puddles (road material = reflection pass),
    # manholes, patches, curb ramps, edge lines.
    # Puddle clusters hug the kerbs, elongated along the street, built
    # from six small smooth lobes in road-close tones -- never a pale
    # shard clipped by the frame edge (frame-115 defect).
    def puddle(cx,cz,rx,rz,seed):
        lobes=[(0,0,1),(.78,.22,.52),(-.74,-.18,.46),(.30,-.42,.38),(-.28,.40,.34),(.08,.08,.62)]
        for lobe,(ox,oz,s) in enumerate(lobes):
            px,pz=cx+ox*rx,cz+oz*rz; yy=.011+lobe*.0006
            col=['#677f88','#6f8a91','#607982','#6a858e'][(seed+lobe)%4]
            pts=[]
            for i in range(16):
                a=i*2*math.pi/16
                wob=1+.085*math.sin(a*3+seed*1.7+lobe)+.04*math.sin(a*5-seed)
                pts.append((px+rx*s*wob*math.cos(a),yy,pz+rz*s*wob*math.sin(a)))
            for i in range(16):m.tri((px,yy,pz),pts[i],pts[(i+1)%16],col,'road')
    for k,(x,z,w,d) in enumerate([(-6,8.35,1.7,.62),(18.5,8.25,1.8,.68),(33,8.45,1.9,.72),
                                  (-19,12.95,1.6,.62),(58,12.9,2.0,.72),(72,8.5,1.8,.68),
                                  (3.8,13.05,1.35,.52),(-2.5,8.3,1.4,.58),(27.5,12.95,1.5,.58),
                                  (44,8.35,1.7,.62),(-11,13.0,1.45,.55),(64,8.4,1.6,.6)]):
        puddle(x,z,w/2,d/2,k+1)
    def road_patch(cx,cz,rx,rz,seed,col='#5a686c'):
        # Irregular flat asphalt patch with a soft tar border; replaces
        # rectangular slabs that read as grey polygons at frame edges.
        pts=[]
        for i in range(14):
            a=i*2*math.pi/14
            wob=1+.10*math.sin(a*2+seed)+.05*math.sin(a*4-seed*2)
            pts.append((cx+rx*wob*math.cos(a),.007,cz+rz*wob*math.sin(a)))
        for i in range(14):
            p,q=pts[i],pts[(i+1)%14]
            m.tri((cx,.007,cz),p,q,col,'road_patch')
            pi=(cx+(p[0]-cx)*1.045,.006,cz+(p[2]-cz)*1.07)
            qi=(cx+(q[0]-cx)*1.045,.006,cz+(q[2]-cz)*1.07)
            m.quad(pi,qi,q,p,'#49565c','patch_seam')
    for x,z in [(-13,10.4),(21.5,9.55),(41,11.75),(66,10.35)]:
        cyl(m,x,.006,z,.325,.016,'#46545a','manhole',18);cyl(m,x,.024,z,.225,.007,'#57666c','manhole_rim',18)
        annulus(m,x,.027,z,.225,.275,'#3f4c52','manhole_ring',axis='y',n=18)
    for k,(x,z,rx,rz) in enumerate([(-28,8.75,1.9,.62),(5.5,12.35,1.45,.52),(27,9.15,2.0,.66),(49,12.25,1.7,.58)]):
        road_patch(x,z,rx,rz,k+3)
    for z in [7.25,13.95]:box(m,0,.008,z,104,.012,.13,'#ddd6c2','edge_line')
    for x in [-42,42]:
        box(m,x,.0,7.05,2.2,.10,.75,'#b8b2a0','curb_ramp');box(m,x,.0,14.15,2.2,.10,.75,'#b8b2a0','curb_ramp')
    # Foreground road surface (south lane, z>11.4: flat detail that enters
    # the low frames without ever covering the actor on the north sidewalk).
    for x0,z0,ln,ang in [(-3,12.45,4.6,.05),(3.0,13.25,5.2,-.03),(15.5,8.65,4.4,.04),
                         (21,12.9,5.0,-.05),(-10,13.15,4.6,.02),(30,12.3,4.8,.03)]:
        for j in range(7):                                          # tar crack polyline
            xa=x0+ln*j/7; xb=x0+ln*(j+1)/7
            za=z0+ang*(xa-x0)+.07*math.sin(j*1.9+x0); zb=z0+ang*(xb-x0)+.07*math.sin((j+1)*1.9+x0)
            m.quad((xa,.009,za-.022),(xb,.009,zb-.022),(xb,.009,zb+.022),(xa,.009,za+.022),'#4c5a60','tar_crack')
    # Foreground patches are smaller, irregular and pulled away from the
    # south-east frame edge where the old 4 m slab clipped into a shard.
    for k,(x,z,rx,rz) in enumerate([(0.5,12.0,1.15,.42),(-8,12.75,1.05,.40),
                                    (24.5,12.15,1.20,.45),(16.5,8.55,1.10,.40),(36,12.6,1.15,.42)]):
        road_patch(x,z,rx,rz,k+11,'#59676b')
    for x,z in [(8.9,11.72),(-5.2,13.25),(22.5,11.65),(38,12.9)]:
        cyl(m,x,.006,z,.29,.015,'#46545a','manhole_fg',18);cyl(m,x,.023,z,.20,.007,'#57666c','manhole_rim_fg',18)
        annulus(m,x,.026,z,.20,.245,'#3f4c52','manhole_ring_fg',axis='y',n=18)
        for j in range(4):box(m,x-.135+j*.09,.028,z,.038,.005,.25,'#3a464c','manhole_slot')
    for i in range(40):                                             # fallen leaves / grit, deterministic
        lx=-12+((i*37)%340)/10; lz=11.75+((i*53)%175)/100
        s=.05+((i*29)%5)*.014; a=i*2.399
        col=['#7d7052','#647452','#8f7d5c','#6f6248'][i%4]
        m.quad((lx,.010,lz),(lx+s*math.cos(a),.010,lz+s*math.sin(a)),
               (lx+s*math.cos(a)-s*.4*math.sin(a),.010,lz+s*math.sin(a)+s*.4*math.cos(a)),
               (lx-s*.4*math.sin(a),.010,lz+s*.4*math.cos(a)),col,'leaf_litter')
    for x in range(-14,30,4):                                       # south curb drain grates
        box(m,x,.014,13.82,.86,.010,.17,'#45585b','drain_fg')
        for j in range(5):box(m,x-.32+j*.16,.026,13.82,.04,.008,.18,'#7e8a86','drain_grate_fg')
    # Foreground props south sidewalk (camera side, off the actor route).
    for x in [-16,-2,18,36]:
        box(m,x,0,14.35,.5,.82,.46,'#5d7268','bin');box(m,x,.80,14.35,.54,.08,.50,'#3f554c','bin_lid')
        box(m,x,0,14.02,.5,.06,.06,'#c9b579','bin_stripe')
    for x,z in [(-9,14.3),(14,14.3),(26.5,7.0)]:
        box(m,x,0,z,.42,1.05,.30,'#7d8a8e','news_box');box(m,x,.78,z-.17,.34,.30,.03,'#d8d2ba','news_window')
    # Utility transformer + insulators on existing poles.
    for x in [-17,17,51]:
        cyl(m,x+.34,3.95,15.2,.30,.85,'#6d7d80','transformer',12)
        for dx in [-.32,0,.32]:cyl(m,x+dx,4.92,15.2,.045,.14,'#d8d2ba','insulator',8)
    return m

def bedset():
    m=bedroom();# approved 07A bedroom, extend practical detail
    table(m,-.18,-1.34,.55,.48,.76,'#b09170','nightstand')
    box(m,-.18,.77,-1.34,.17,.033,.30,'#263e48','phone');box(m,-.18,.804,-1.34,.145,.006,.25,'#c4e6e9','emit:phone')
    for i in range(5):box(m,1.22+i*.12,1.55,-2.19,.085,.25,.15,['#bd8b6c','#71918a','#a4a66f'][i%3],'book')
    box(m,1.48,1.48,-2.19,1.1,.055,.26,'#a58865','shelf');plant(m,2.05,-1.12,.85)
    # striped rug and blanket seam
    for i in range(6):box(m,-.68+i*.22,.035,.95,.042,.005,1.16,'#c0b6a0','rugstripe')
    box(m,-1.43,.785,.12,1.32,.012,.045,'#98b5aa','duvet_seam')
    for x in [-1.88,.08]:
        for j in range(5):box(m,x-.085+j*.043,1.04,-2.135,.016,1.41,.045,['#6d8c88','#a0b5ab'][j%2],'curtainfold')
    bevel(m,-1.43,.79,.44,1.35,.075,.32,.025,'#527b77','foldedblanket')
    for x in [1.0,1.16,1.32]:box(m,x,.80,-1.63,.045,.017,.20,'#bfb09a','deskdetail')
    box(m,1.37,1.09,-2.29,.76,.045,.035,'#a28a6e','deskframe')
    return m

def room(m,w,d,h):
    box(m,0,-.15,0,w,.15,d,'#c8bba7','floor');box(m,0,0,-d/2,w,h,.16,'#e7daca','wall');box(m,-w/2,0,0,.18,h,d,'#dfd1bb','wall');box(m,w/2,0,0,.18,h,d,'#d7c9b6','wall');box(m,0,h,0,w,.12,d,'#f3e9d9','ceiling')
    for x in np.arange(-w/2,w/2,.65):box(m,float(x),.002,0,.010,.005,d,'#afa697','grout')
    for z in np.arange(-d/2,d/2,.65):box(m,0,.002,float(z),w,.005,.010,'#afa697','grout')
    box(m,0,.01,-d/2+.1,w,.11,.06,'#b8a891','baseboard')
def living():
    m=Mesh();room(m,8.7,6.4,3.2)
    window(m,-2.55,1.25,-3.06,2.3,1.38,'front','living_window','#8ab7be','#f1e7d4')
    for x in [-3.78,-1.32]:box(m,x,.8,-2.94,.22,1.95,.12,'#8ca29b','curtain')
    box(m,-2.55,2.73,-2.95,2.75,.05,.08,'#8d7d66','rail')
    # sofa cushion components
    bevel(m,-2.52,.13,-1.81,2.8,.38,.95,.09,'#667f79','sofa');bevel(m,-2.52,.5,-2.17,2.8,.76,.22,.10,'#7d9790','sofa');
    for x in [-3.35,-2.52,-1.69]:bevel(m,x,.52,-1.75,.78,.18,.78,.07,'#93a9a0','cushion')
    for x in [-3.88,-1.16]:bevel(m,x,.40,-1.79,.23,.48,.95,.07,'#718b83','sofa_arm')
    bevel(m,-3.26,.72,-1.99,.45,.39,.16,.06,'#c58e5b','pillow');bevel(m,-1.72,.72,-1.99,.45,.39,.16,.06,'#d3c6ad','pillow')
    box(m,-2.6,.01,-.25,3.15,.018,2.1,'#a5ada1','rug')
    for x in np.arange(-3.98,-1.0,.28):box(m,float(x),.032,-.25,.028,.005,1.95,'#c6c6b2','rugstripe')
    table(m,-2.55,-.55,1.45,.66,.49,'#aa8965','coffee_table');cyl(m,-2.1,.49,-.58,.09,.13,'#ece0cf','cup');box(m,-2.8,.50,-.48,.38,.035,.26,'#647e83','book')
    # TV cabinet and television with illuminated screen
    bevel(m,.45,.08,-2.78,1.95,.49,.51,.06,'#ad8d6b','cabinet');box(m,.45,.59,-2.78,.17,.14,.22,'#37454a','stand');bevel(m,.45,.72,-2.80,1.70,1.01,.10,.04,'#283944','tv');box(m,.45,.80,-2.737,1.56,.84,.012,'#548d9f','emit:tv')
    for x in [-.18,1.08]:box(m,x,.18,-2.51,.83,.34,.025,'#c3a989','drawer');box(m,x,.36,-2.48,.30,.035,.03,'#706350','handle')
    # dining table, food objects and kitchen
    table(m,2.27,-.47,1.53,1.04,.84,'#aa8965','dining');
    for x,z in [(1.4,-.45),(3.15,-.45),(2.27,.28)]:
        table(m,x,z,.44,.43,.48,'#a48c70','chair');box(m,x,.48,z+.18,.43,.48,.07,'#9d8467','chair_back')
    for x,z in [(1.96,-.62),(2.58,-.36)]:
        cyl(m,x,.84,z,.25,.032,'#f1e8d7','plate',24);cyl(m,x,.875,z,.18,.045,'#eee6c8','rice',20);m.sphere(x+.08,.94,z,.09,'#bd8857','food',.5);m.sphere(x-.10,.925,z+.06,.065,'#6f935e','food',.5)
    cyl(m,2.61,.84,-.81,.09,.19,'#afc7c2','cup');box(m,1.70,.848,-.22,.028,.018,.28,'#c4c9c4','cutlery')
    for x in [2.0,2.72,3.44]:
        box(m,x,.02,-2.78,.68,.87,.66,'#b3a28b','kitchen');box(m,x,.14,-2.43,.59,.62,.03,'#cfbea4','door');box(m,x,.68,-2.40,.24,.03,.04,'#7e7362','handle')
    box(m,2.72,.89,-2.78,2.2,.09,.74,'#d7d1bd','counter');box(m,3.48,.98,-2.77,.54,.035,.48,'#58686c','stove');
    for x in [3.34,3.61]:cyl(m,x,1.02,-2.76,.11,.015,'#33454b','burner')
    box(m,2.1,1.83,-2.91,.91,.59,.40,'#b6ad96','uppercab');box(m,3.1,1.83,-2.91,.91,.59,.40,'#b6ad96','uppercab')
    bevel(m,3.75,.02,1.55,.74,1.89,.71,.07,'#b9c6c2','fridge');box(m,3.75,.14,1.18,.66,1.68,.045,'#cdd6d1','fridge');box(m,3.5,1.07,1.14,.06,.35,.055,'#6b7d7d','handle')
    plant(m,-3.9,-2.8,1.1);plant(m,.95,-2.95,.55)
    # wall art, no readable passive clock in EP01
    for x in [-.52,.55]:box(m,x,2.16,-3.08,.63,.62,.045,'#9b7d5f','frame');box(m,x,2.21,-3.045,.53,.52,.03,'#e7d7b8','picture');box(m,x,2.33,-3.02,.3,.24,.025,'#93a79f','picture')
    for x in [-3.78,-1.32]:
        for j in range(5):box(m,x-.082+j*.043,.82,-2.86,.014,1.89,.033,['#708f88','#a6b9ad'][j%2],'curtainfold')
    for j in range(8):box(m,1.71+j*.29,1.02,-3.055,.27,.34,.018,['#b3c3bd','#d3d1bd'][j%2],'backsplash')
    box(m,-2.6,1.95,-3.03,1.3,.06,.20,'#a48c6d','shelf')
    for j in range(4):box(m,-3.08+j*.18,2.01,-2.99,.12,.23,.12,['#a46f57','#75928c','#c0a775'][j%3],'shelfbooks')
    cyl(m,2.20,.98,-2.79,.10,.22,'#d3c6a4','jar',12);cyl(m,2.20,1.20,-2.79,.11,.035,'#8c785a','jarcap',12)
    return m

def car_inside():
    m=Mesh();# open front-right door aperture; complete roof/pillars/dash.
    # Driver seat (x=+.44) stays empty and unobstructed from the shot camera.
    paint='paint:body'; body='#9f493b'; trim='#3c4a53'; dark='#26313a'
    # Floor, carpet, tunnel, firewall, kick panels.
    box(m,0,.09,0,1.84,.07,3.55,'#2c343a','chassis')
    box(m,0,.16,0,1.80,.10,3.52,'#454f56','floor')
    box(m,0,.20,-1.60,1.80,.78,.16,'#323d45','firewall')
    for sx in [-1,1]:
        box(m,sx*.845,.24,-1.08,.09,.38,.88,'#46525a','kick_panel')
        box(m,sx*.845,.60,-1.08,.07,.045,.80,'#59666e','kick_trim')
        box(m,sx*.44,.215,-.42,.62,.018,.95,'#39434b','floor_mat')
        box(m,sx*.44,.228,-.42,.54,.006,.86,'#4b565e','mat_inset')
        box(m,sx*.44,.215,.95,.62,.018,.62,'#39434b','rear_mat')
    box(m,0,.20,-.05,.30,.22,2.5,'#414c54','tunnel')
    # ---- Sculpted cabin helpers (lofted surfaces, piping, stitching) ----
    def surf(rows,col,group,col_fn=None):
        for j in range(len(rows)-1):
            for i in range(len(rows[j])-1):
                c=col_fn(j,i) if col_fn else col
                m.quad(rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i],c,group)
    def pipe(points,w,col,group):
        for a,b in zip(points,points[1:]):beam(m,a,b,w,w,col,group)
    def stitch(points,col='#6e7a82'):
        # Short, narrow, low-contrast fabric-tone dashes following a seam
        # (2 triangles per dash instead of a 12-triangle beam box).
        # Never long pale dashes: those read as road markings on seats.
        for a,b in zip(points,points[1:]):
            p=tuple(a[k]+(b[k]-a[k])*.20 for k in range(3))
            q=tuple(a[k]+(b[k]-a[k])*.46 for k in range(3))
            d=np.array(q,float)-np.array(p,float); ln=np.linalg.norm(d)
            if ln<1e-9:continue
            d=d/ln; ref=np.array([0,1,0],float) if abs(d[1])<.85 else np.array([1,0,0],float)
            side=np.cross(d,ref); side=side/max(np.linalg.norm(side),1e-9)*.0021
            m.quad(tuple(np.array(p)-side),tuple(np.array(p)+side),
                   tuple(np.array(q)+side),tuple(np.array(q)-side),col,'stitch')
    # Seats: lofted cushion with waterfall front + raised bolsters +
    # dished centre, tapered reclined backrest with wrap-around side
    # bolsters and a recessed insert, headrest pad on visible posts.
    # Built to read as a car seat from the diagonal aperture camera,
    # never as stacked slabs / a toilet pedestal.
    def seat(x):
        sgn=1 if x>0 else -1
        counts={k:len(v) for k,v in m.groups.items()}
        # Cushion top: z stations x transverse profile.
        cz=[-.17,-.11,-.03,.09,.23,.37,.46]
        cy=[.395,.48,.522,.534,.528,.534,.518]
        dxs=[-.325,-.275,-.195,-.10,0,.10,.195,.275,.325]
        prof=[-.040,.038,.014,-.008,-.014,-.008,.014,.038,-.040]
        rows=[]
        for j,(zz,yy) in enumerate(zip(cz,cy)):
            damp=.35 if j==0 else .75 if j==1 else 1.0
            rows.append([(x+dx,yy+prof[i]*damp,zz) for i,dx in enumerate(dxs)])
        surf(rows,'#626e76','seat',lambda j,i:'#76838b' if i in (0,1,6,7) else '#626e76' if i in (3,4) else '#6a767f')
        # Cushion shell: boundary loop swept down/inward to a recessed base.
        loop=rows[0]+[r[-1] for r in rows[1:]]+list(reversed(rows[-1]))+[r[0] for r in reversed(rows[1:-1])]
        lower=[(x+(p[0]-x)*.80,.348,.15+(p[2]-.15)*.84) for p in loop]
        for i in range(len(loop)):
            j=(i+1)%len(loop);m.quad(loop[i],loop[j],lower[j],lower[i],'#46525a','seat_shell')
        m.quad(lower[0],lower[len(rows[0])-1],lower[len(rows[0])+len(rows)-2],lower[-1],'#39434b','seat_shell')
        # Bolster piping + insert stitching on the cushion.
        for i in (1,7):pipe([(r[i][0],r[i][1]+.004,r[i][2]) for r in rows[1:]],.009,'#8a979d','seat_piping')
        for i in (2,6):stitch([(r[i][0],r[i][1]+.005,r[i][2]) for r in rows[2:]])
        for j in (2,4):stitch([(p[0],p[1]+.005,p[2]) for p in rows[j][2:7]])
        # Slim recessed base + rails + low side shrouds, tucked well
        # inboard of the cushion edge (no big black pedestal box).
        box(m,x,.262,.17,.35,.078,.37,'#3a454d','seat_base')
        for dx in [-.19,.19]:
            box(m,x+dx,.215,.18,.045,.045,.56,'#3b484d','metal:seat_rail')
            box(m,x+dx,.20,-.06,.08,.035,.09,'#2c363d','seat_foot')
            box(m,x+dx,.20,.42,.08,.035,.09,'#2c363d','seat_foot')
        bevel(m,x+sgn*.285,.318,.18,.048,.148,.46,.02,'#4d5961','seat_shroud')
        bevel(m,x-sgn*.285,.335,.18,.042,.112,.40,.018,'#46525a','seat_shroud')
        disc(m,x+sgn*.36,.47,.42,.052,trim,'recline_wheel',axis='x',n=14)
        disc(m,x+sgn*.365,.47,.42,.020,'#7d8a90','metal:recline_hub',axis='x',n=10)
        beam(m,(x+sgn*.35,.42,-.02),(x+sgn*.38,.47,-.16),.030,.022,dark,'height_lever')
        box(m,x+sgn*.38,.465,-.19,.045,.035,.09,'#59666e','height_lever_grip')
        # Backrest front: reclined, shoulder-tapered, bolster wrap.
        by=[.50,.62,.76,.90,1.04,1.14,1.20]
        bw=[.310,.326,.322,.306,.286,.256,.218]
        bz=[.398,.414,.434,.454,.474,.489,.499]
        fr=[-1,-.82,-.55,-.28,0,.28,.55,.82,1]
        zoff=[.058,-.046,-.014,.010,.018,.010,-.014,-.046,.058]
        front=[]
        for j,(yy,hw,zz) in enumerate(zip(by,bw,bz)):
            front.append([(x+f*hw,yy-.038*abs(f)**2*(j/6),zz+zoff[i]) for i,f in enumerate(fr)])
        surf(front,'#626e76','seatback',lambda j,i:'#76838b' if i in (0,1,6,7) else '#5f6b73' if i in (3,4) else '#6a767f')
        rear=[[(x+(p[0]-x)*.94,p[1],p[2]+.128) for p in row] for row in front]
        surf(rear,'#4d5961','seatback_shell')
        for side in (0,-1):                                        # side wrap
            for j in range(len(front)-1):
                m.quad(front[j][side],rear[j][side],rear[j+1][side],front[j+1][side],'#59666e','seatback_wrap')
        for i in range(len(fr)-1):                                 # top + bottom caps
            m.quad(front[-1][i],front[-1][i+1],rear[-1][i+1],rear[-1][i],'#687780','seatback_top')
            m.quad(front[0][i+1],front[0][i],rear[0][i],rear[0][i+1],'#46525a','seatback_shell')
        for i in (1,7):pipe([(r[i][0],r[i][1],r[i][2]-.005) for r in front],.009,'#8a979d','seat_piping')
        for i in (2,6):stitch([(r[i][0],r[i][1],r[i][2]-.006) for r in front[1:]])
        for j in (2,4):stitch([(p[0],p[1],p[2]-.006) for p in front[j][2:7]])
        # Rear pocket with lip and stitching on the shell.
        box(m,x,.64,.612,.44,.30,.022,'#525f67','seatback_pocket')
        box(m,x,.925,.615,.44,.032,.028,'#7d8a90','pocket_lip')
        stitch([(x-.20,.66,.626),(x-.20,.90,.626),(x+.20,.90,.626),(x+.20,.66,.626)])
        # Headrest: visible posts + guides, tapered sculpted pad.
        for dx in [-.105,.105]:
            cyl(m,x+dx,1.15,.512,.0135,.17,'#aeb8ba','metal:headrest_post',7)
            box(m,x+dx,1.185,.512,.045,.035,.045,'#39434b','headrest_guide')
        hy=[1.285,1.345,1.405,1.448];hw2=[.155,.186,.180,.142];hz=[.488,.476,.486,.506]
        hfr=[-1,-.62,0,.62,1];hzoff=[.038,-.006,-.012,-.006,.038]
        hfront=[[(x+f*hw2[j],hy[j],hz[j]+hzoff[i]) for i,f in enumerate(hfr)] for j in range(4)]
        surf(hfront,'#76838b','headrest',lambda j,i:'#6d7a81' if i in (1,2) else '#828f96')
        hrear=[[(p[0],p[1],p[2]+.102) for p in row] for row in hfront]
        surf(hrear,'#525f67','headrest_shell')
        for side in (0,-1):
            for j in range(3):m.quad(hfront[j][side],hrear[j][side],hrear[j+1][side],hfront[j+1][side],'#626e76','headrest_wrap')
        for i in range(4):
            m.quad(hfront[-1][i],hfront[-1][i+1],hrear[-1][i+1],hrear[-1][i],'#76838b','headrest_top')
            m.quad(hfront[0][i+1],hfront[0][i],hrear[0][i],hrear[0][i+1],'#525f67','headrest_shell')
        pipe([(p[0],p[1],p[2]-.004) for p in hfront[0]]+
             [(r[-1][0],r[-1][1],r[-1][2]-.004) for r in hfront[1:]]+
             [(p[0],p[1],p[2]-.004) for p in reversed(hfront[-1])]+
             [(r[0][0],r[0][1],r[0][2]-.004) for r in reversed(hfront[1:-1])],.007,'#8a979d','headrest_piping')
        stitch([(x-.11,1.315,.472),(x-.11,1.42,.472),(x+.11,1.42,.472),(x+.11,1.315,.472)])
        # Belt buckle on the inboard side.
        beam(m,(x-sgn*.30,.44,.36),(x-sgn*.28,.59,.29),.032,.045,dark,'buckle_stalk')
        box(m,x-sgn*.28,.57,.27,.052,.085,.065,'#ba6b57','belt_buckle')
        box(m,x-sgn*.28,.615,.27,.030,.025,.040,'#2c363d','buckle_slot')
        # Shift the whole seat 6 cm forward so backrest/headrest clear
        # the B-pillar from the diagonal aperture camera.
        for name,ts in m.groups.items():
            for j in range(counts.get(name,0),len(ts)):
                a,b,c,col=ts[j]
                ts[j]=((a[0],a[1],a[2]-.06),(b[0],b[1],b[2]-.06),(c[0],c[1],c[2]-.06),col)
    seat(-.44);seat(.44)
    # Small dark bag tucked outboard/rearward on the passenger cushion
    # (clear of the console, driver seat empty). Straps/zip/pocket so it
    # reads as a soft bag, not a big orange-brown box mid-cabin.
    bevel(m,-.545,.528,.23,.25,.188,.23,.055,'#463829','bag')
    bevel(m,-.545,.702,.23,.258,.040,.238,.04,'#514233','bag_flap')
    for dx in [-.072,.072]:
        box(m,-.545+dx,.528,.23,.034,.205,.242,'#33291e','bag_strap')
        box(m,-.545+dx,.665,.108,.045,.052,.016,'#8a7a5c','metal:bag_buckle')
    box(m,-.545,.728,.23,.21,.011,.028,'#2b2118','bag_zip')
    bevel(m,-.545,.562,.108,.16,.115,.028,.016,'#514233','bag_pocket')
    beam(m,(-.625,.738,.23),(-.545,.802,.23),.020,.013,'#33291e','bag_handle')
    beam(m,(-.545,.802,.23),(-.465,.738,.23),.020,.013,'#33291e','bag_handle')
    # Rear bench: same sculpted language, simpler loft.
    rcz=[.74,.82,.94,1.08,1.22,1.32];rcy=[.42,.52,.555,.56,.55,.53]
    rdx=[-.74,-.62,-.44,-.22,0,.22,.44,.62,.74]
    rprof=[-.03,.025,.005,-.01,-.005,-.01,.005,.025,-.03]
    rrows=[[(dx,rcy[j]+rprof[i],rcz[j]) for i,dx in enumerate(rdx)] for j in range(len(rcz))]
    surf(rrows,'#5f6b73','rear_seat',lambda j,i:'#6d7a81' if i in (0,1,6,7) else '#5f6b73')
    rloop=rrows[0]+[r[-1] for r in rrows[1:]]+list(reversed(rrows[-1]))+[r[0] for r in reversed(rrows[1:-1])]
    rlower=[(p[0]*.92,.34,1.03+(p[2]-1.03)*.9) for p in rloop]
    for i in range(len(rloop)):
        j=(i+1)%len(rloop);m.quad(rloop[i],rloop[j],rlower[j],rlower[i],'#46525a','rear_seat_shell')
    for i in (2,6):stitch([(r[i][0],r[i][1]+.005,r[i][2]) for r in rrows[1:]])
    rby=[.54,.72,.90,1.06,1.18];rbz=[1.27,1.30,1.335,1.37,1.395]
    rfront=[]
    for j,(yy,zz) in enumerate(zip(rby,rbz)):
        rfront.append([(dx,yy,zz+(.035 if abs(dx)>.6 else -.02 if abs(dx) in (.22,.44) else .012)) for dx in rdx])
    surf(rfront,'#626e76','rear_seatback',lambda j,i:'#6d7a81' if i in (0,1,6,7) else '#5f6b73' if i in (3,4) else '#626e76')
    rrear=[[(p[0]*.97,p[1],p[2]+.11) for p in row] for row in rfront]
    surf(rrear,'#4d5961','rear_seatback_shell')
    for side in (0,-1):
        for j in range(len(rfront)-1):
            m.quad(rfront[j][side],rrear[j][side],rrear[j+1][side],rfront[j+1][side],'#59666e','rear_seatback_wrap')
    for i in range(len(rdx)-1):
        m.quad(rfront[-1][i],rfront[-1][i+1],rrear[-1][i+1],rrear[-1][i],'#687780','rear_seatback_top')
    for x in [-.44,.44]:
        for dx in [-.09,.09]:cyl(m,x+dx,1.14,1.36,.012,.13,'#aeb8ba','metal:headrest_post',7)
        bevel(m,x,1.24,1.36,.34,.19,.15,.055,'#6d7a81','rear_headrest')
        box(m,x,1.29,1.278,.22,.10,.018,'#626e76','rear_headrest_inset')
        beam(m,(x-.34,1.12,1.30),(x-.10,.62,1.22),.055,.015,'#2e383f','rear_belt')
        box(m,x-.10,.60,1.20,.05,.08,.06,'#ba6b57','belt_buckle')
    # Centre console: tapered lofted body, tiered top, sculpted armrest.
    con_z=[-.64,-.42,-.16,.10,.34,.58,.80]
    con_w=[.115,.140,.150,.152,.148,.138,.118]
    con_y=[.545,.592,.612,.620,.618,.605,.575]
    con_rows=[[(dx,con_y[j]-(.018 if abs(dx)==con_w[j] else 0),con_z[j])
               for dx in (-con_w[j],-con_w[j]*.55,0,con_w[j]*.55,con_w[j])] for j in range(len(con_z))]
    surf(con_rows,'#4d5961','console_top',lambda j,i:'#59666e' if i in (1,2) else '#46525a')
    for side in (0,-1):
        for j in range(len(con_z)-1):
            a,b=con_rows[j][side],con_rows[j+1][side]
            m.quad(a,b,(b[0]*.82,.30,b[2]),(a[0]*.82,.30,a[2]),'#424f56','console_side')
    box(m,0,.24,.06,.20,.16,1.34,'#39434b','console_base')
    for sx in [-1,1]:                                              # side trim + storage seam
        pipe([(sx*.148,.52,-.42),(sx*.154,.545,-.05),(sx*.150,.54,.34),(sx*.140,.52,.66)],.010,'#7d8a90','console_trim')
        stitch([(sx*.151,.47,-.30),(sx*.155,.49,.10),(sx*.146,.47,.52)])
    # Armrest pad: crowned loft with hinge seam and stitching.
    arm_z=[.30,.42,.56,.70,.78];arm_y=[.635,.672,.688,.678,.645]
    arm_rows=[[(dx,arm_y[j]-(.020 if abs(dx)>.10 else 0),arm_z[j])
               for dx in (-.135,-.07,0,.07,.135)] for j in range(len(arm_z))]
    surf(arm_rows,'#5c6b73','armrest',lambda j,i:'#626e76' if i in (1,2) else '#525f67')
    for side in (0,-1):
        for j in range(len(arm_z)-1):
            a,b=arm_rows[j][side],arm_rows[j+1][side]
            m.quad(a,b,(b[0]*.9,.605,b[2]),(a[0]*.9,.605,a[2]),'#46525a','armrest_side')
    for dx in [-.095,.095]:stitch([(dx,p[1]+.004,p[2]) for p in [r[1 if dx<0 else 3] for r in arm_rows]])
    box(m,0,.612,.285,.20,.018,.025,'#2c363d','armrest_hinge')
    # Cupholders between shifter and armrest, recessed with metal rims.
    for zz in [-.06,.16]:
        cyl(m,0,.585,zz,.050,.045,'#1f282e','cupholder',16)
        disc(m,0,.628,zz,.050,'#141d22','cupholder_base',axis='y',n=16)
        annulus(m,0,.630,zz,.050,.063,'#8a979d','metal:cupholder_rim',axis='y',n=16)
    # Shifter: pleated tapered boot, short dark shaft, small elongated
    # knob (68 mm wide) -- proportional, never a mushroom on a pale stalk.
    boot=[(.600,.078,.112),(.640,.066,.092),(.675,.054,.074),(.705,.042,.056)]
    boot_rows=[]
    for yy,hw,hd in boot:
        boot_rows.append([(-hw,yy,-.34-hd),(-hw*.45,yy,-.34-hd*1.04),(hw*.45,yy,-.34-hd*1.04),(hw,yy,-.34-hd),
                          (hw,yy,-.34+hd),(hw*.45,yy,-.34+hd*1.04),(-hw*.45,yy,-.34+hd*1.04),(-hw,yy,-.34+hd)])
    for j in range(len(boot)-1):
        for i in range(8):
            k=(i+1)%8;m.quad(boot_rows[j][i],boot_rows[j][k],boot_rows[j+1][k],boot_rows[j+1][i],
                             '#303e44' if j%2 else '#39474f','shifter_boot')
    cyl(m,0,.700,-.34,.0115,.078,'#59666e','metal:shifter',10)
    knob=[(.762,.025,.037),(.798,.033,.046),(.838,.031,.043),(.868,.020,.029)]
    knob_rows=[]
    for yy,hw,hd in knob:
        knob_rows.append([(hw*math.cos(a),yy,-.34+hd*math.sin(a)) for a in [i*math.pi/4 for i in range(8)]])
    for j in range(len(knob)-1):
        for i in range(8):
            k=(i+1)%8;m.quad(knob_rows[j][i],knob_rows[j][k],knob_rows[j+1][k],knob_rows[j+1][i],
                             '#414e53' if i%2 else '#4a585f','gear_knob')
    for i in range(8):
        k=(i+1)%8;m.tri((0,.874,-.34),knob_rows[-1][i],knob_rows[-1][k],'#59666e','gear_knob_top')
        m.tri((0,.758,-.34),knob_rows[0][k],knob_rows[0][i],'#333f47','gear_knob')
    box(m,0,.866,-.34,.030,.010,.042,'#aeb8ba','metal:gear_pattern')
    for sx in [-1,1]:box(m,sx*.032,.792,-.34,.008,.055,.052,'#2c363d','gear_grip')
    # Handbrake with tapered grip + release button; USB cubby ahead.
    beam(m,(.175,.50,.54),(.175,.60,.22),.038,.052,dark,'handbrake')
    beam(m,(.175,.585,.30),(.175,.625,.16),.046,.058,'#414e53','handbrake_grip')
    box(m,.175,.618,.135,.032,.028,.035,'#aeb8ba','metal:brake_button')
    box(m,0,.505,-.565,.15,.09,.035,dark,'usb_panel');box(m,0,.532,-.585,.065,.022,.014,'#7fb9bb','emit:usb')
    box(m,0,.565,-.60,.20,.025,.10,'#39474f','console_cubby')
    # Dashboard: cross-car loft with curved tiers -- recessed knee panel,
    # convex mid fascia, brow lip, crowned top pad wrapping into the
    # A-pillars.  Never one rectangular block.
    dash_x=[-.90,-.74,-.44,-.18,0,.18,.44,.74,.90]
    dash_prof=[(.34,-.78),(.46,-.705),(.60,-.665),(.74,-.675),(.845,-.715),
               (.905,-.775),(.950,-.880),(.972,-1.060),(.945,-1.300)]
    dash_rows=[]
    for xx in dash_x:
        edge=max(0,(abs(xx)-.70)/.20)                              # 0 centre -> 1 ends
        row=[]
        for i,(yy,zz) in enumerate(dash_prof):
            y2=yy-(.050*edge if i>=5 else .018*edge if i>=3 else 0)+(.008 if abs(xx)<.2 and i>=6 else 0)
            z2=zz+(.045*edge if 2<=i<=5 else -.015*edge if i>=6 else 0)
            row.append((xx,y2,z2))
        dash_rows.append(row)
    surf(dash_rows,'#525f67','dashboard',lambda j,i:
         ['#3c4a53','#46545d','#525f67','#59666e','#626e76','#687780','#6d7a81','#687780'][i])
    for row in (dash_rows[0],dash_rows[-1]):                       # end caps
        cx,cy,cz=row[4]
        for i in range(len(row)-1):m.tri((cx,cy,cz-.12),row[i],row[i+1],'#46545d','dash_end')
    box(m,0,.30,-1.05,1.78,.30,.62,'#333e45','dash_structure')
    # Inlay + stitching following the fascia/top-pad curvature.
    pipe([(xx,.828-.030*max(0,(abs(xx)-.70)/.20),-.702+.040*max(0,(abs(xx)-.70)/.20)) for xx in dash_x],
         .016,'#8a979d','dash_inlay')
    stitch([(xx,.938-.042*max(0,(abs(xx)-.70)/.20),-.862+.010*max(0,(abs(xx)-.70)/.20)) for xx in dash_x])
    stitch([(xx,.700,-.660+.035*max(0,(abs(xx)-.70)/.20)) for xx in dash_x],'#8a979d')
    # Glovebox: sculpted door with shut gap, recessed handle, airbag seam.
    gb_rows=[[(xx,yy,zz) for xx,zz in [(-.76,-.678),(-.44,-.652),(-.14,-.678)]]
             for yy in (.585,.705,.825)]
    surf(gb_rows,'#525f67','glovebox',lambda j,i:'#59666e' if i==0 else '#525f67')
    pipe([(-.775,.575,-.685),(-.775,.835,-.700),(-.125,.835,-.700),(-.125,.575,-.685),(-.775,.575,-.685)],
         .008,'#2c363d','glovebox_gap')
    box(m,-.44,.782,-.650,.30,.032,.022,'#2c363d','glovebox_handle_recess')
    box(m,-.44,.790,-.642,.26,.020,.014,'#aeb8ba','metal:glovebox_handle')
    stitch([(-.72,.958,-.88),(-.72,.966,-1.10),(-.18,.970,-1.10),(-.18,.962,-.88),(-.72,.958,-.88)],'#8a979d')
    # Driver knee bolster with seam + small storage slot.
    kb_rows=[[(xx,yy,zz) for xx,zz in [(.14,-.678),(.44,-.650),(.76,-.685)]]
             for yy in (.455,.555,.650)]
    surf(kb_rows,'#4d5961','knee_bolster',lambda j,i:'#525f67' if i==0 else '#4d5961')
    stitch([(.17,.475,-.668),(.17,.630,-.675),(.73,.630,-.692),(.73,.475,-.682)])
    box(m,.44,.505,-.648,.30,.028,.016,'#2c363d','knee_slot')
    # Centre stack: tapered wedge integrated into the fascia.
    stack=[(.40,.165,-.595),(.58,.188,-.642),(.76,.205,-.688),(.92,.188,-.732)]
    stack_rows=[[(dx,yy,zz+(.012 if dx==0 else 0)) for dx in (-hw,-hw*.5,0,hw*.5,hw)]
                for yy,hw,zz in stack]
    surf(stack_rows,'#39474f','center_stack',lambda j,i:'#424f56' if i in (1,2) else '#333f47')
    for side in (0,-1):
        for j in range(len(stack)-1):
            a,b=stack_rows[j][side],stack_rows[j+1][side]
            m.quad(a,b,(b[0]*1.45,b[1],b[2]-.10),(a[0]*1.45,a[1],a[2]-.10),'#2c363d','stack_cheek')
    box(m,0,.775,-.712,.375,.255,.030,dark,'screen_bezel')
    box(m,0,.790,-.694,.322,.202,.014,'#7fb9bb','emit:screen')
    box(m,0,.842,-.685,.24,.038,.010,'#e2f0e8','emit:screen_bar')
    box(m,-.07,.772,-.685,.10,.068,.010,'#cfe8e2','emit:screen_tile')
    box(m,.075,.772,-.685,.09,.068,.010,'#e8c98f','emit:screen_tile')
    for sx in [-1,1]:
        disc(m,sx*.11,.535,-.628,.046,'#5c6b73','climate_knob',axis='z',n=16)
        annulus(m,sx*.11,.535,-.622,.046,.054,'#8a979d','metal:knob_ring',axis='z',n=16)
        disc(m,sx*.11,.535,-.618,.019,'#aeb8ba','metal:knob_cap',axis='z',n=10)
    for i in range(4):box(m,-.135+i*.09,.638,-.668,.055,.034,.018,'#54636b','stack_button')
    box(m,0,.682,-.686,.068,.042,.018,'#c25a4a','emit:hazard')
    # Vents with frames, recessed slats and adjuster tabs.
    for x,yy in [(-.74,.855),(-.28,.882),(.28,.882),(.74,.855)]:
        bevel(m,x,yy-.048,-.730,.245,.096,.045,.018,'#39474f','vent_frame')
        box(m,x,yy-.036,-.705,.215,.072,.020,'#16242c','vent')
        for j in range(3):
            sy=yy-.022+j*.024
            m.quad((x-.098,sy,-.693),(x+.098,sy,-.693),(x+.098,sy+.009,-.693),(x-.098,sy+.009,-.693),'#8b9a9d','vent_slat')
        box(m,x,yy-.012,-.688,.030,.042,.014,'#aeb8ba','metal:vent_tab')
    # Instrument cluster: sculpted cowl hood with side cheeks over a
    # recessed binnacle face -- housing reads clearly behind the wheel.
    cowl=[(-.985,.962,.268),(-.885,.996,.312),(-.785,1.006,.326),(-.690,.958,.302)]
    cowl_rows=[[(.44+f*hw,yy-(.026 if abs(f)==1 else 0)+(.010 if f==0 else 0),zz)
                for f in (-1,-.55,0,.55,1)] for zz,yy,hw in cowl]
    surf(cowl_rows,'#39474f','cluster_cowl',lambda j,i:'#424f56' if i in (1,2) else '#333f47')
    for side in (0,-1):
        for j in range(len(cowl)-1):
            a,b=cowl_rows[j][side],cowl_rows[j+1][side]
            m.quad(a,b,(b[0],.735,b[2]+.015),(a[0],.735,a[2]+.015),'#2c363d','cluster_cheek')
    pipe([(p[0],p[1]-.006,p[2]+.004) for p in cowl_rows[-1]],.013,'#59666e','cluster_lip')
    m.quad((.155,.700,-.752),(.725,.700,-.752),(.725,.952,-.730),(.155,.952,-.730),'#101c22','cluster_shadow')
    box(m,.44,.705,-.748,.565,.240,.026,'#16242c','cluster')
    for dx in [-.145,.145]:
        disc(m,.44+dx,.865,-.725,.095,'#22333c','dial',axis='z',n=18)
        annulus(m,.44+dx,.865,-.722,.095,.108,'#aeb8ba','metal:dial_rim',axis='z',n=18)
        beam(m,(.44+dx,.865,-.718),(.44+dx+.052,.92,-.718),.013,.008,'#e8b46a','needle')
        disc(m,.44+dx,.865,-.716,.018,'#d8d2ba','dial_hub',axis='z',n=10)
    box(m,.44,.745,-.722,.16,.045,.012,'#7fb9bb','emit:cluster_display')
    for i in range(5):box(m,.27+i*.085,.705,-.725,.04,.024,.012,['#7fb9bb','#e8b46a','#c25a4a','#7fb9bb','#a8c69a'][i],'emit:telltale')
    disc(m,.13,.70,-.69,.045,'#2c383f','start_button',axis='z',n=14)
    annulus(m,.13,.70,-.685,.045,.056,'#9ad6c8','emit:start_ring',axis='z',n=14)
    box(m,.13,.60,-.63,.025,.13,.026,'#d2c7a3','key');box(m,.13,.535,-.62,.07,.06,.04,'#252e35','keyfob')
    # Steering column into the dash/firewall + tilted wheel (never floating).
    beam(m,(.44,.74,-1.34),(.44,.82,-.94),.055,.055,'#4b5961','metal:column_shaft')
    beam(m,(.44,.80,-.98),(.44,.905,-.55),.105,.125,'#333f47','column_shroud')
    beam(m,(.40,.885,-.62),(.22,.925,-.58),.028,.04,dark,'stalk_left')
    beam(m,(.48,.885,-.62),(.66,.915,-.58),.028,.04,dark,'stalk_right')
    C=(.44,.93,-.47); tilt=.34
    def wp(a,r):return (C[0]+r*math.cos(a),C[1]+r*math.sin(a)*math.cos(tilt),C[2]+r*math.sin(a)*math.sin(tilt))
    for i in range(26):
        for j in range(7):
            def tp(ii,jj):
                a=ii*2*math.pi/26;b=jj*2*math.pi/7;rr=.245+.033*math.cos(b)
                p=wp(a,rr);return (p[0],p[1]-.033*math.sin(b)*math.sin(tilt),p[2]+.033*math.sin(b)*math.cos(tilt))
            m.quad(tp(i,j),tp(i+1,j),tp(i+1,j+1),tp(i,j+1),'#26343a','wheel')
    for a in [math.pi,0,-math.pi/2]:
        beam(m,C,wp(a,.235),.040,.030,'#2e3a41','spoke')
    # Compact dark hub pad centred on the wheel axis (no pale block),
    # small muted emblem seated on its front face.
    bevel(m,C[0],C[1]-.052,C[2]-.008,.158,.104,.072,.030,'#2c373e','hub_pad')
    disc(m,C[0],C[1],C[2]+.031,.025,'#7d8a90','metal:hub_emblem',axis='z',n=12)
    # Pedals on arms to the firewall + dead pedal.
    for xx,ww in [(.30,.11),(.50,.09)]:
        beam(m,(xx,.52,-1.38),(xx,.34,-1.02),.035,.045,'#4b5961','metal:pedal_arm')
        box(m,xx,.28,-1.0,ww,.16,.035,'#2c383f','pedal')
        box(m,xx,.33,-.978,ww-.02,.02,.015,'#849198','metal:pedal_pad')
    box(m,.72,.30,-1.05,.14,.30,.05,'#39464e','dead_pedal')
    # Windshield glass + frit + A-pillars + cowl + wipers.
    m.quad((-.86,.95,-1.38),(.86,.95,-1.38),(.75,1.53,-1.01),(-.75,1.53,-1.01),dark,'frit')
    m.quad((-.79,.99,-1.375),(.79,.99,-1.375),(.69,1.49,-1.035),(-.69,1.49,-1.035),'#6d8f9c','glass:windshield')
    box(m,0,.93,-1.34,1.80,.07,.14,body,paint)
    for sx in [-1,1]:
        # Slim A-pillar: painted outer, narrow interior trim, dark seal.
        beam(m,(sx*.895,.90,-1.36),(sx*.785,1.52,-1.00),.072,.088,body,paint)
        beam(m,(sx*.845,.94,-1.33),(sx*.745,1.485,-1.02),.038,.052,'#8b9490','a_pillar_trim')
        beam(m,(sx*.875,.92,-1.345),(sx*.770,1.505,-1.01),.024,.030,'#20282e','a_pillar_seal')
        beam(m,(sx*.08,1.005,-1.40),(sx*.55,1.035,-1.385),.035,.018,dark,'wiper')
    # Roof: doubly crowned (across + along) headliner and painted skin,
    # segmented drip edges following the longitudinal arc -- no straight
    # roof band.  The panel is complete over the open aperture.
    xs=[-.74,-.48,-.18,0,.18,.48,.74]
    roof_z=[-1.04,-.65,-.20,.25,.70,1.05,1.38]
    roof_y=[1.488,1.510,1.528,1.538,1.530,1.512,1.492]
    def roof_pt(xx,j,off=0):
        return (xx,roof_y[j]+.026*(1-(xx/.74)**2)+off,roof_z[j])
    surf([[roof_pt(xx,j) for xx in xs] for j in range(len(roof_z))],'#c9c0ac','headliner')
    surf([[roof_pt(xx,j,.024) for xx in xs] for j in range(len(roof_z))],body,paint)
    for sx in [-1,1]:
        edge=[[(sx*.74,roof_y[j]+.020,roof_z[j]),(sx*.855,roof_y[j]-.018,roof_z[j]),
               (sx*.902,roof_y[j]-.058,roof_z[j])] for j in range(len(roof_z))]
        surf(edge,body,paint)
        pipe([(sx*.902,roof_y[j]-.066,roof_z[j]) for j in range(len(roof_z))],.020,'#20282e','roof_seal')
        pipe([(sx*.778,roof_y[j]-.008,roof_z[j]) for j in range(len(roof_z))],.038,body,paint)
        beam(m,(sx*.68,1.472,-.55),(sx*.68,1.482,-.15),.032,.046,'#8b9490','grab_handle')
        box(m,sx*.42,1.452,-.96,.58,.034,.24,'#b8ae98','sun_visor')
        box(m,sx*.42,1.438,-.90,.34,.012,.15,'#9fb6ba','glass:vanity')
        cyl(m,sx*.66,1.486,-1.04,.016,.035,'#59666e','visor_mount',8)
    for j in (0,-1):                                               # curved headers
        pipe([roof_pt(xx,j,-.006) for xx in xs],.055,body,paint)
    box(m,0,1.512,.15,.34,.035,.22,'#8b9490','dome_housing')
    box(m,0,1.492,.15,.26,.018,.15,'#f2e3b4','emit:dome')
    # Rear-view mirror on a stem from the header.
    beam(m,(0,1.535,-1.02),(0,1.40,-1.06),.035,.045,dark,'mirror_stem')
    bevel(m,0,1.315,-1.07,.34,.13,.045,.02,dark,'rearview_housing')
    box(m,0,1.335,-1.045,.30,.095,.015,'#b9ced2','glass:rearview')
    # B/C pillars, belts, rear glass, parcel shelf.
    for sx in [-1,1]:
        # Slim B-pillar: dark interior trim is the main read, painted
        # skin is a narrow outer strip with seal edges -- never the old
        # wide red slab dominating the aperture.
        box(m,sx*.892,.28,.60,.052,1.22,.078,'#3c4a53','b_pillar')
        box(m,sx*.866,.34,.60,.018,1.10,.058,'#59666e','b_pillar_trim')
        box(m,sx*.932,.28,.60,.018,1.22,.088,body,paint)
        for zz in [.552,.648]:box(m,sx*.918,.28,zz,.030,1.22,.018,'#20282e','b_pillar_seal')
        box(m,sx*.855,1.24,.60,.034,.16,.068,'#2c383f','belt_adjuster')
        box(m,sx*.838,1.335,.60,.026,.045,.052,'#aeb8ba','metal:belt_anchor')
        beam(m,(sx*.845,1.315,.60),(sx*.68,.64,.40),.056,.015,'#2e383f','seatbelt')
        beam(m,(sx*.80,1.51,1.34),(sx*.925,.94,1.54),.125,.105,body,paint)
        beam(m,(sx*.745,1.47,1.34),(sx*.85,1.02,1.50),.050,.060,'#8b9490','c_pillar_trim')
        beam(m,(sx*.775,1.49,1.35),(sx*.885,.98,1.52),.022,.028,'#20282e','c_pillar_seal')
    m.quad((.68,1.51,1.37),(-.68,1.51,1.37),(-.84,1.03,1.62),(.84,1.03,1.62),'#6d8f9c','glass:rear')
    box(m,0,.96,1.44,1.66,.07,.34,'#525f67','parcel_shelf')
    for sx in [-1,1]:disc(m,sx*.55,1.0,1.46,.11,'#333f47','speaker',axis='y',n=14)
    # Door panels: left front+rear and right rear closed; right front open.
    def door_panel(sx,z0,z1):
        xx=sx*.925; zc=(z0+z1)/2; ln=z1-z0
        box(m,xx,.22,zc,.085,.76,ln,'#4b5961','door_panel')
        # Curved top roll + sculpted inlay instead of flat slabs.
        pipe([(xx-sx*.035,.955+.012*math.sin(math.pi*(zz-z0)/ln),zz)
              for zz in [z0+.04,z0+ln*.33,z0+ln*.66,z1-.04]],.052,'#5c6b73','door_top_roll')
        inlay=[[(xx-sx*.052,yy,zz) for zz in (z0+.10,zc,z1-.10)] for yy in (.70,.82,.92)]
        surf(inlay,'#5c6b73','door_inlay',lambda j,i:'#626e76' if i==0 else '#525f67')
        stitch([(xx-sx*.058,.715,z0+.14),(xx-sx*.058,.715,z1-.14)])
        bevel(m,xx-sx*.09,.585,zc,.10,.085,ln*.55,.03,'#606c73','armrest')
        box(m,xx-sx*.145,.655,zc,.018,.014,ln*.46,'#7d8a90','armrest_trim')
        box(m,xx-sx*.055,.845,z0+.22,.035,.075,.27,'#2c363d','door_handle_recess')
        box(m,xx-sx*.070,.862,z0+.22,.028,.038,.23,'#aeb8ba','metal:door_handle')
        box(m,xx-sx*.06,.36,zc,.03,.20,ln-.30,'#3c4a53','door_pocket')
        box(m,xx-sx*.078,.545,zc,.016,.025,ln-.34,'#59666e','door_pocket_lip')
        disc(m,xx-sx*.055,.34,z1-.22,.085,'#2c383f','speaker',axis='x',n=16)
        annulus(m,xx-sx*.058,.34,z1-.22,.085,.098,'#59666e','speaker_ring',axis='x',n=16)
        disc(m,xx-sx*.060,.34,z1-.22,.034,'#46525a','speaker_cone',axis='x',n=12)
        box(m,xx,.975,zc,.065,.055,ln,'#333f47','window_seal')
        m.quad((xx,1.01,z0+.05),(xx,1.01,z1-.05),(xx,1.445,z1-.12),(xx,1.445,z0+.12),'#7d9aa2','glass:side')
        pipe([(xx,1.452+.014*math.sin(math.pi*(zz-z0)/ln),zz)
              for zz in [z0+.08,z0+ln*.4,z0+ln*.7,z1-.08]],.038,'#2c363d','window_frame')
        pipe([(xx+sx*.026,1.458+.014*math.sin(math.pi*(zz-z0)/ln),zz)
              for zz in [z0+.08,z0+ln*.4,z0+ln*.7,z1-.08]],.020,body,paint)
        box(m,xx,.98,z0+.028,.058,.50,.052,'#2c363d','window_frame')
        box(m,xx,.98,z1-.028,.058,.50,.052,'#2c363d','window_frame')
        box(m,xx+sx*.033,.98,z0+.028,.014,.50,.058,body,paint)
        box(m,xx+sx*.033,.98,z1-.028,.014,.50,.058,body,paint)
        box(m,xx-sx*.040,.98,z0+.028,.020,.50,.040,'#20282e','window_frame_seal')
        box(m,xx-sx*.040,.98,z1-.028,.020,.50,.040,'#20282e','window_frame_seal')
    door_panel(-1,-.88,.54);door_panel(-1,.68,1.44);door_panel(1,.68,1.44)
    # Open aperture: weatherstrip following the roof arc, hinges,
    # striker, scuff sill.  Aperture itself stays fully open.
    beam(m,(.90,.30,-.88),(.90,1.452,-.88),.042,.056,'#20282e','weatherstrip')
    pipe([(.90,yy,zz) for yy,zz in [(1.452,-.88),(1.472,-.50),(1.482,-.10),(1.480,.25),(1.468,.54)]],
         .046,'#20282e','weatherstrip')
    beam(m,(.90,.30,.54),(.90,1.468,.54),.042,.056,'#20282e','weatherstrip')
    for yy in [.52,.86]:box(m,.94,yy,-.90,.10,.09,.07,'#8b9a9d','metal:hinge')
    box(m,.90,.78,.565,.07,.06,.04,'#aeb8ba','metal:striker')
    box(m,.925,.155,-.17,.105,.055,1.42,body,paint)
    box(m,.925,.212,-.17,.072,.012,1.28,'#4a555c','scuff_plate')
    for dx in [-.018,.018]:box(m,.925+dx,.225,-.17,.006,.004,1.16,'#39434a','scuff_groove')
    # Exterior hints: hood, fenders, mirrors (seen past the A-pillar).
    bevel(m,0,.84,-2.08,1.72,.11,1.50,.10,body,paint)
    m.quad((-.80,.88,-2.80),(.80,.88,-2.80),(.72,.66,-3.02),(-.72,.66,-3.02),body,paint)
    for sx in [-1,1]:
        box(m,sx*.905,.60,-1.92,.10,.30,1.58,body,paint)
        box(m,sx*.90,.42,-1.92,.09,.10,1.50,'#7e3d31',paint)
        beam(m,(sx*.86,1.00,-.98),(sx*.97,1.04,-.96),.032,.045,dark,'mirror_stalk')
        bevel(m,sx*1.00,1.00,-1.00,.11,.105,.19,.035,body,paint)
        box(m,sx*1.00,.982,-1.00,.105,.024,.17,dark,'mirror_cap')
        box(m,sx*1.00,1.018,-.902,.085,.078,.018,'#a9c6cd','glass:mirror')
        bevel(m,sx*.58,.55,-2.98,.44,.16,.10,.03,'#f6e6bd','emit:head')
    # Street context beyond the open door / windshield.
    box(m,0,-.11,-6,26,.10,18,'#5a686d','road');box(m,0,-.005,-4.2,.12,.012,4.5,'#e1d9be','marking')
    for x in [-4.5,4.5]:
        box(m,x,-.02,-7,3.2,.14,11,'#b6b5a2','sidewalk');tree(m,x,-7.5,1)
    lamp(m,3.4,-5.5,-1)
    for dx in [-2.6,0,2.6]:_blob(m,dx-.9,.42,-3.6,.34,'#6d8f5e','hedge',.85,7,4)
    return m

# Pack each triangle: xyz*3, RGB, normal, emissive flag. Colors are original 07B palette.
def export(name,m):
    chunks=[]
    for group,ts in m.groups.items():
        if not ts:continue
        ar=np.asarray([t[:3] for t in ts],np.float32);co=np.asarray([t[3] for t in ts],np.float32)/255
        n=np.cross(ar[:,1]-ar[:,0],ar[:,2]-ar[:,0]);ln=np.linalg.norm(n,axis=1);ok=ln>1e-7
        n=n[ok]/ln[ok,None];em=np.full((ok.sum(),1),1.0 if group.startswith('emit:') else -1.0 if group.startswith(('glass:','far_glass')) else -2.0 if group.startswith('paint:') else -3.0 if group in ('road','east_road','cross_street','floor') else -4.0 if group.startswith('metal:') else 0.0,np.float32)
        chunks.append(np.concatenate([ar[ok].reshape(-1,9),co[ok],n,em],axis=1))
    arr=np.concatenate(chunks).astype('<f4');arr.tofile(OUT/(name+'.bin'))
    return {'name':name,'triangles':len(arr),'stride':16,'bytes':arr.nbytes}
if __name__=='__main__':
    reports=[export(n,f()) for n,f in [('neighborhood',neighborhood),('bedroom',bedset),('living',living),('car',car_inside)]]
    (OUT/'manifest.json').write_text(json.dumps(reports,indent=2));print(reports)

# Directional depth atlas, generated from exactly the same triangle positions.
# Near/far encoded in Float32, x/z in an orthographic sun camera.
# OPTIONAL: requires numba. Without it (or with --no-shadow / EP01_NO_SHADOW=1)
# the mesh build above still succeeds and the existing shadow files are left
# untouched -- they then describe the previous geometry, so regenerate the
# atlas in an environment with numba before final render if shadows must
# match the new detail exactly.
import os,sys
try:
    from numba import njit
except Exception:
    njit=None
if njit is not None:
    @njit(cache=True)
    def depth_atlas(tris,size):
        out=np.full((size,size),-1e6,np.float32)
        for t in tris:
            ax,ay,az=t[0];bx,by,bz=t[1];cx,cy,cz=t[2]
            den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
            if abs(den)<1e-8:continue
            for y in range(max(0,int(math.floor(min(ay,by,cy)))),min(size-1,int(math.ceil(max(ay,by,cy))))+1):
                for x in range(max(0,int(math.floor(min(ax,bx,cx)))),min(size-1,int(math.ceil(max(ax,bx,cx))))+1):
                    a=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/den;b=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/den;c=1-a-b
                    if a>=0 and b>=0 and c>=0:
                        z=a*az+b*bz+c*cz
                        if z>out[y,x]:out[y,x]=z
        return out
if __name__=='__main__':
    if njit is None or '--no-shadow' in sys.argv or os.environ.get('EP01_NO_SHADOW'):
        print('shadow atlas: SKIPPED (numba unavailable or disabled); existing '
              'neighborhood-shadow.bin/shadow.json left untouched')
    else:
        sun=np.array([-.57,.72,.49],np.float32);sun/=np.linalg.norm(sun);r=np.cross([0,1,0],sun);r/=np.linalg.norm(r);u=np.cross(sun,r);mat=np.stack([r,u,sun],axis=1).astype(np.float32)
        tri=np.fromfile(OUT/'neighborhood.bin','<f4').reshape(-1,16)[:,:9].reshape(-1,3,3);p=tri@mat;lo=p[:,:,:2].min((0,1))-1;hi=p[:,:,:2].max((0,1))+1;size=3072;scale=(size-2)/(hi-lo);p[:,:,:2]=(p[:,:,:2]-lo)*scale+1
        depth_atlas(p,size).astype('<f4').tofile(OUT/'neighborhood-shadow.bin');(OUT/'shadow.json').write_text(json.dumps({'size':size,'r':r.tolist(),'u':u.tolist(),'sun':sun.tolist(),'lo':lo.tolist(),'scale':scale.tolist()}))
        print('shadow atlas: regenerated',size)
