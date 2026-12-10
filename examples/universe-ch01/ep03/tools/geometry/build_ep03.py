"""EP03 city geometry (EP02 Arunika reused + halte detail/TV shop props): main road (z axis), intersection at z=3, shops both
sides, stopped cars, traffic lights, bus stop, hero car + evidence props.
Reuses EP01 Mesh/world builders; LOD windows keep tri count renderable."""
import json, math, random, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import numpy as np
from geometry import Mesh
from world import tree, lamp, car as parked_car
from build import vehicle, rotate_new, beam, disc, annulus, box, bevel, cyl

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/meshes'

def shop(m, x, z, w, h, col, accent, facing):
    """Shophouse facing road: facing=+1 facade at x+w/2 (west side), -1 east."""
    g = f'shop_{x}_{z}'
    d = 7.0
    m.bevel(x, 0, z, w, h, d, .12, col, g)
    m.box(x, h-.08, z, w+.3, .22, d+.3, accent, g)
    m.box(x, h+.14, z, w*.5, .5, d*.4, '#a6afb0', g)
    fx = x + facing*(w/2)
    # ground floor: glass storefront, mullions, door, awning, sign band
    m.box(fx+facing*.03, .12, z, .08, 2.5, d-1.2, '#3d5a66', 'glass:'+g)
    for dz in (-2.4,-1.2,0,1.2,2.4):
        m.box(fx+facing*.09, .12, z+dz, .05, 2.5, .09, '#e4dfc8', g)
    m.box(fx+facing*.09, 2.55, z, .05, .1, d-1.2, '#e4dfc8', g)
    m.box(fx+facing*.10, .12, z+2.95, .06, 2.3, .95, '#2e444e', 'glass:'+g)  # door
    m.box(fx+facing*.55, 2.78, z, 1.15, .09, d-.6, accent, g)               # awning slab
    for dz in (-d/2+.5, d/2-.5):
        beam(m, (fx, 2.2, z+dz), (fx+facing*1.05, 2.78, z+dz), .045, .045, '#5c6a70', g)
    m.box(fx+facing*.07, 3.05, z, .1, .62, d-1.0, accent, g)                # sign band
    m.box(fx+facing*.13, 3.28, z, .03, .16, d-2.2, '#f2ead2', 'emit:sign:'+g)
    # interior hint: shelves + counter silhouettes behind glass
    for dz in (-1.8, 0, 1.8):
        m.box(fx-facing*.9, .15, z+dz, .5, 1.7, 1.3, '#6d7a72', g)
        for yy in (.55, 1.0, 1.45):
            m.box(fx-facing*.62, yy, z+dz, .06, .3, 1.1, '#c9b98a', g)
    # upper windows LOD: frame+glass+mullion
    floors = max(1, int((h-3.9)//2.6))
    for fl in range(floors):
        yy = 4.0 + fl*2.6
        for dz in (-2.2, 0, 2.2):
            m.box(fx+facing*.02, yy, z+dz, .07, 1.5, 1.15, '#e6e4d8', g)
            m.box(fx+facing*.06, yy+.08, z+dz, .05, 1.34, .99, '#54707e', 'glass:'+g)
            m.box(fx+facing*.09, yy+.08, z+dz, .03, 1.34, .05, '#e6e4d8', g)

def tower(m, x, z, w, d, h, col, accent):
    g = f'tower_{x}_{z}'
    m.bevel(x, 0, z, w, h, d, .18, col, g)
    m.box(x, h-.1, z, w+.35, .25, d+.35, accent, g)
    m.box(x, h+.15, z, w*.42, .8, d*.38, '#9aa5a6', g)
    m.cylinder(x+w*.28, h+.15, z-d*.2, .5, .9, '#98a4a6', g, 9)
    m.box(x-w*.3, h+.15, z+d*.2, .09, 2.0, .09, '#72868c', g)
    # window grid on road-facing + camera-facing sides (LOD quads)
    rows = int(h//2.7); cols = max(3, int(w//1.9))
    for r in range(rows):
        yy = 1.0 + r*2.7
        if yy+1.5 > h: break
        for c in range(cols):
            xx = x - w/2 + (c+.5)*w/cols
            lit = (r*7+c*3+int(abs(x))) % 23 == 0
            m.box(xx, yy, z+d/2+.02, 1.05, 1.45, .06, '#e8c98f' if lit else '#4f6d7a',
                  'emit:win:'+g if lit else 'glass:'+g)
        for c in range(max(2, int(d//2.0))):
            zz = z - d/2 + (c+.5)*d/max(2, int(d//2.0))
            for sx in (-1, 1):
                m.box(x+sx*(w/2+.02), yy, zz, .06, 1.45, 1.0, '#54707e', 'glass:'+g)

def traffic_light(m, x, z, face):
    """face: direction lamps point ('+z','-z','+x','-x'). Lamp discs are
    dark glass; renderer draws the lit glow projected on these points."""
    g = f'traffic_{x}_{z}'
    m.box(x, 0, z, .34, .3, .34, '#57666c', g)
    m.cylinder(x, .3, z, .07, 3.6, '#4d5c62', g, 8)
    # horizontal arm over road
    ax = {'+x':1,'-x':-1}.get(face, 0); az = {'+z':1,'-z':-1}.get(face, 0)
    beam(m, (x, 3.85, z), (x+ax*2.6 if ax else x, 3.95, z+az*2.6 if az else z), .07, .07, '#4d5c62', g)
    hx, hz = x+(ax*2.4 if ax else 0), z+(az*2.4 if az else 0)
    m.box(hx, 2.75, hz, .42, 1.15, .42, '#232d33', g)          # housing
    m.box(hx, 3.9, hz, .1, .18, .1, '#4d5c62', g)
    for i, yy in enumerate((3.58, 3.32, 3.06)):
        # visor + dark lens disc facing traffic
        if face in ('+z','-z'):
            s = 1 if face=='+z' else -1
            m.box(hx, yy+.13, hz+s*.26, .34, .05, .22, '#232d33', g)
            disc(m, hx, yy, hz+s*.215, .105, '#2c343a', g, axis='z', n=12)
        else:
            s = 1 if face=='+x' else -1
            m.box(hx+s*.26, yy+.13, hz, .22, .05, .34, '#232d33', g)
            disc(m, hx+s*.215, yy, hz, .105, '#2c343a', g, axis='x', n=12)
    return (hx, hz, face)

def bus_stop(m, x, z):
    g = 'halte'
    m.box(x, .12, z, 1.7, .1, 4.6, '#b9b4a2', g)
    for dz in (-2.0, 2.0):
        m.cylinder(x-.7, .2, z+dz, .055, 2.4, '#5c6a70', g, 8)
        m.cylinder(x+.7, .2, z+dz, .055, 2.4, '#5c6a70', g, 8)
    m.bevel(x, 2.62, z, 2.1, .12, 5.0, .05, '#38616e', g)
    m.box(x-.78, .25, z, .05, 2.1, 4.2, '#7fa0aa', 'glass:'+g)   # back glass
    m.box(x, .48, z, .55, .07, 3.6, '#8a6f4d', g)                # bench
    for dz in (-1.5, 0, 1.5):
        m.box(x, .2, z+dz, .45, .28, .08, '#5c6a70', g)
    m.box(x+.85, 1.5, z-2.3, .06, .85, .6, '#e8e2cc', 'emit:halte_sign')
    m.box(x+.89, 1.95, z-2.3, .03, .22, .44, '#38616e', g)

def hero_car(m, x, z):
    """Red sedan nose -z (vehicle() nose +x after its own rotation; rotate
    again so nose points -z), driver door (x+ side) open leaf, evidence:
    coffee on roof, shopping bag on road, keys hanging at door handle."""
    counts = {k: len(v) for k, v in m.groups.items()}
    vehicle(m, x, z, '#b84839', 'hero_car')
    rotate_new(m, counts, x, z, math.pi/2)   # nose +x -> -z? verified in preview
    # open driver door leaf: hinge at front edge of door aperture
    hx, hz = x+.96, z-.95
    ang = math.radians(58)
    dx, dz = math.sin(ang)*1.05, math.cos(ang)*1.05
    ex, ez = hx+dx, hz+dz
    # lower panel + window frame as beams/quads
    m.quad((hx,.32,hz),(ex,.32,ez),(ex,.95,ez),(hx,.95,hz),'#b84839','paint:hero_door')
    m.quad((hx,.95,hz),(ex,.95,ez),(ex,1.42,ez-.12),(hx,1.45,hz+.28),'#6d8f9c','glass:hero_door')
    beam(m,(hx,1.45,hz+.28),(ex,1.42,ez-.12),.05,.05,'#9c3f31','paint:hero_door')
    beam(m,(ex,.32,ez),(ex,1.42,ez-.12),.05,.05,'#9c3f31','paint:hero_door')
    m.box(ex-.06,.86,ez-.1,.05,.045,.24,'#c3cdcb','metal:handle')
    # keys hanging from handle: ring + fob + blade
    kx, ky, kz = ex-.10, .84, ez-.1
    annulus(m,kx,ky-.07,kz,.035,.05,'#c7d2d2','metal:keyring',axis='x',n=12)
    m.box(kx,ky-.22,kz,.035,.11,.06,'#232d33','key_fob')
    m.box(kx,ky-.30,kz,.012,.07,.03,'#d3dcda','metal:key')
    # coffee cup on roof (still warm -> steam in renderer)
    cx, cz = x+.38, z-.55
    m.cylinder(cx,1.50,cz,.068,.16,'#f2ead2','coffee_cup',12)
    m.cylinder(cx,1.575,cz,.060,.09,'#c98a5a','coffee_sleeve',12)
    m.cylinder(cx,1.66,cz,.072,.025,'#e4dcc2','coffee_lid',12)
    # shopping bag on road beside open door, groceries peeking
    bx, bz = x+1.75, z+.55
    m.bevel(bx,0,bz,.42,.52,.3,.04,'#d9c9a3','shopping_bag')
    m.box(bx,0.5,bz,.36,.05,.24,'#b7a67e','shopping_bag')
    beam(m,(bx-.12,.52,bz),(bx-.12,.68,bz),.02,.02,'#8a7a5c','bag_handle')
    beam(m,(bx+.12,.52,bz),(bx+.12,.68,bz),.02,.02,'#8a7a5c','bag_handle')
    m.cylinder(bx-.08,.52,bz,.05,.22,'#7d9b6a','groceries',8)     # bottle
    m.box(bx+.09,.52,bz,.13,.16,.1,'#c96f4a','groceries')          # box
    m.sphere(bx+.02,.60,bz+.05,.07,'#a8bf7a','groceries',.9)       # cabbage-ish

def halte_detail(m):
    """EP03: abandoned belongings at halte (-6.85,14.5) + route board + frozen clock."""
    g='halte_detail'
    # backpack on bench (bench top y~0.55 at x-6.85 z13.6)
    m.bevel(-6.85,.55,13.55,.42,.52,.34,.07,'#8c5a44',g)
    m.bevel(-6.85,.62,13.55,.34,.36,.10,.05,'#a06a4e',g)
    beam(m,(-6.98,1.02,13.48),(-6.98,1.20,13.62),.035,.035,'#5e4030',g)
    m.box(-6.62,.70,13.55,.05,.22,.20,'#38616e',g)  # side pocket bottle hint
    m.cylinder(-6.62,.92,13.55,.035,.12,'#7d9b6a',g,8)
    # tote bag on bench z15.35 with handles + groceries
    m.bevel(-6.85,.55,15.35,.40,.44,.30,.04,'#d9c9a3',g)
    beam(m,(-6.95,.98,15.28),(-6.95,1.14,15.42),.02,.02,'#8a7a5c',g)
    beam(m,(-6.75,.98,15.28),(-6.75,1.14,15.42),.02,.02,'#8a7a5c',g)
    m.cylinder(-6.92,.98,15.35,.045,.20,'#7d9b6a',g,8)
    m.box(-6.76,.98,15.38,.12,.15,.09,'#c96f4a',g)
    # coffee cup on bench + newspaper sheet
    m.cylinder(-6.80,.55,14.45,.055,.14,'#f2ead2',g,10)
    m.cylinder(-6.80,.63,14.45,.058,.03,'#c98a5a',g,10)
    m.box(-6.85,.565,14.85,.34,.012,.44,'#e8e2cc',g)
    m.box(-6.85,.575,14.85,.26,.006,.06,'#8a9494',g)
    # suitcase standing on platform, telescopic handle up (left mid-step)
    m.bevel(-6.25,.22,12.95,.46,.68,.26,.05,'#44586e',g)
    m.box(-6.25,.55,12.95,.48,.05,.28,'#33434f',g)
    for dx in (-.13,.13):
        beam(m,(-6.25+dx,.90,12.95),(-6.25+dx,1.28,12.95),.025,.025,'#9aa5a6',g)
    beam(m,(-6.38,1.28,12.95),(-6.12,1.28,12.95),.03,.03,'#232d33',g)
    for dx in (-.15,.15): m.sphere(-6.25+dx,.24,12.95,.055,'#232d33',g,.9)
    # umbrella leaning on bench end
    beam(m,(-6.45,.22,12.85),(-6.72,1.05,13.05),.028,.028,'#38616e',g)
    m.cylinder(-6.55,.55,12.95,.07,.55,'#497179',g,8)
    # route board panel on back glass (renderer lettering) + timetable
    m.box(-7.55,.85,14.5,.05,1.15,1.5,'#e8e2cc','emit:route_board')
    m.box(-7.51,1.82,14.5,.03,.18,1.34,'#38616e',g)
    for i,yy in enumerate((1.55,1.32,1.09,.86)):
        m.box(-7.51,yy,14.5,.02,.07,1.2-.12*i,'#9db3ba',g)
    # frozen passive clock on halte sign post (hands drawn 03.17 in renderer)
    disc(m,-6.0,2.05,12.2,.30,'#f2ead2','clock_face',axis='x',n=18)
    annulus(m,-5.96,2.05,12.2,.27,.33,'#38616e','clock_rim',axis='x',n=18)
    # bench slats detail (over plain bench): 3 wood slats + backrest slats
    for dx in (-.16,0,.16): m.box(-6.85+dx,.545,14.5,.13,.035,3.6,'#9a7a52',g)
    for yy in (.85,1.08): m.box(-7.12,yy,14.5,.05,.13,3.6,'#9a7a52',g)
    # roof fascia stripe + hanging sign bracket
    m.box(-6.85,2.52,14.5,2.14,.14,5.04,'#c24a2e',g)

def tv_shop(m):
    """EP03: TV inside TOKO ARUNIKA storefront (west shop z16, facade x-6.9).
    Screen plane x=-7.28 facing +x; renderer draws looping broadcast overlay."""
    g='tv_shop'
    m.box(-7.42,.95,15.1,.16,1.02,1.56,'#1c262e',g)          # TV body
    m.box(-7.33,1.04,15.1,.03,.86,1.42,'#9fd4d8','emit:tv_screen')
    m.box(-7.42,.55,15.1,.34,.42,.5,'#4a3f33',g)             # stand crate
    m.box(-7.42,.92,15.1,.4,.06,.9,'#5e5040',g)
    # second dark TV stacked beside (off) + price cards in window
    m.box(-7.45,.62,16.55,.14,.62,.95,'#232d33',g)
    m.box(-7.37,.68,16.55,.02,.5,.82,'#31424c','glass:'+g)
    for zz in (14.1,17.6):
        m.box(-6.98,1.15,zz,.03,.42,.55,'#f2ead2','emit:poster')
        m.box(-6.96,1.42,zz,.02,.12,.42,'#c24a2e',g)
    # BUKA hanging sign inside glass (renderer lettering at -6.95,2.05,17.9)
    m.box(-6.98,1.92,17.9,.03,.34,.72,'#38616e','emit:buka_sign')
    # crates + bottled drinks stack outside shop door (abandoned delivery)
    for i,(zz,yy) in enumerate(((18.6,.14),(18.6,.52),(19.25,.14))):
        m.bevel(-6.35,yy,zz,.55,.36,.55,.03,'#497179' if i%2 else '#8c5a44',g)
    for dz in (-.14,0,.14):
        m.cylinder(-6.35,.90,18.6+dz,.04,.22,'#7d9b6a',g,8)

def city():
    m = Mesh()
    # ground + roads
    m.box(0,-.26,-14,150,.2,150,'#93a87f','ground')
    m.box(0,-.05,-14,10.4,.05,120,'road' and '#5f6d74','road')          # main road z
    m.box(0,-.048,3,120,.05,10.4,'#5f6d74','cross_street')             # cross road x
    # sidewalks + curbs (gaps at intersection)
    for sx in (-1,1):
        for (zc, ln) in ((-28,44),(24,26)):
            m.box(sx*6.1,0,zc,1.9,.14,ln,'#c9c2ac','sidewalk')
            m.box(sx*5.22,.02,zc,.16,.16,ln,'#e2ddd0','curb')
        for (xc, ln) in ((-28,44),(28,44)):
            m.box(xc,0,3+sx*6.1,ln,.14,1.9,'#c9c2ac','sidewalk')
    # lane dashes main + cross, edge lines
    for z in range(-66,40,4):
        if abs(z-3) > 7: m.box(0,.012,z,.13,.016,2.0,'#e8dfbc','road_marking')
    for x in range(-56,58,4):
        if abs(x) > 7: m.box(x,.012,3,2.0,.016,.13,'#e8dfbc','road_marking')
    for sx in (-4.85,4.85):
        m.box(sx,.012,-28,.1,.014,44,'#d8d2bc','road_marking')
        m.box(sx,.012,24,.1,.014,26,'#d8d2bc','road_marking')
    # zebra crossings all four arms
    for zz in (-3.4, 9.4):
        for x in np.arange(-4.4,4.6,.95): m.box(float(x),.02,zz,.52,.02,1.5,'#eae5d4','crosswalk')
    for xx in (-6.4, 6.4):
        for z in np.arange(-1.4,7.6,.95): m.box(xx,.02,float(z),1.5,.02,.52,'#eae5d4','crosswalk')
    # stop lines
    m.box(-2.6,.02,-5.2,4.6,.02,.4,'#eae5d4','crosswalk')
    m.box(2.6,.02,11.2,4.6,.02,.4,'#eae5d4','crosswalk')
    # shops west (facing +x) and east (facing -x), skip intersection band
    cols = ['#e3d3ae','#d8c6b4','#cbd3be','#dfc2a6','#d7d0bc','#c8d2cc']
    accs = ['#38616e','#8c5a44','#497179','#6d7a52','#7a4a56','#44586e']
    i = 0
    for z in (-34,-26.5,-19,-11.5,16,23.5,31):
        shop(m,-10.6,z,7.4,7.5+(i%3)*1.6,cols[i%6],accs[i%6],+1); i+=1
        shop(m, 10.6,z+1.5,7.4,8.2+((i+1)%3)*1.5,cols[(i+2)%6],accs[(i+3)%6],-1); i+=1
    # corner buildings at intersection
    tower(m,-13,-6.5,9,9,15,'#cfc4ae','#38616e')
    tower(m, 13,-6.5,9,9,18,'#c4bdb1','#8c5a44')
    tower(m,-13,13.5,9,9,12,'#d8c6b4','#497179')
    tower(m, 13,13.5,9,9,14,'#cbd3be','#6d7a52')
    # mid + far towers for crane reveal scale
    rng = random.Random(7)
    for (x,z) in [(-20,-18),(20,-20),(-21,2),(21,4),(-19,24),(20,26),(-26,-34),(26,-36)]:
        tower(m,x,z,10,10,rng.uniform(16,26),cols[rng.randrange(6)],accs[rng.randrange(6)])
    for j,x in enumerate((-42,-28,-14,0,14,28,42)):
        tower(m,x,-58-(j%2)*10,12,11,20+ (j*3)%14,cols[j%6],accs[(j+2)%6])
    for j,z in enumerate((-30,-12,16,34)):
        tower(m,-44,z,11,11,17+(j*4)%12,cols[(j+1)%6],accs[j%6])
        tower(m, 44,z+4,11,11,19+(j*3)%12,cols[(j+3)%6],accs[(j+1)%6])
    tower(m,-15,40,10,10,19,'#d8c6b4','#497179')
    tower(m, 15,42,10,10,22,'#cbd3be','#38616e')
    tower(m, -4,56,12,11,26,'#cfc4ae','#8c5a44')
    tower(m, 10,58,11,11,20,'#d7d0bc','#44586e')
    shop(m,-10.6,38.5,7.4,8.6,cols[1],accs[2],+1)
    shop(m, 10.6,39.5,7.4,9.4,cols[3],accs[0],-1)
    # stopped cars: varied, mid-lane, doors closed, one with hazard-ish angle
    hero_car(m, 2.6, 16.5)
    counts={k:len(v) for k,v in m.groups.items()}; parked_car(m,-2.7,-9,'#7496a6','car_blue'); rotate_new(m,counts,-2.7,-9,0)
    counts={k:len(v) for k,v in m.groups.items()}; parked_car(m,2.7,-16,'#d5b45f','car_yellow')
    counts={k:len(v) for k,v in m.groups.items()}; parked_car(m,-2.7,40,'#8fae94','car_green')
    counts={k:len(v) for k,v in m.groups.items()}; parked_car(m,-13,5.6,'#c16d52','car_cross1'); rotate_new(m,counts,-13,5.6,math.pi/2)
    counts={k:len(v) for k,v in m.groups.items()}; parked_car(m,14,0.4,'#9a8fb5','car_cross2'); rotate_new(m,counts,14,0.4,math.pi/2)
    counts={k:len(v) for k,v in m.groups.items()}; parked_car(m,2.7,-30,'#b5b0a4','car_far')
    counts={k:len(v) for k,v in m.groups.items()}; parked_car(m,-2.7,-38,'#7d8a96','car_far2')
    # motorcycle fallen? parked upright near halte (activity stopped)
    mx,mz=-6.55,10.8
    for dz in (-.55,.55): annulus(m,mx,.30,mz+dz,.22,.30,'#242e34','moto_tire',axis='x',n=14)
    beam(m,(mx,.32,mz-.55),(mx,.62,mz+.1),.09,.12,'#38616e','paint:moto')
    beam(m,(mx,.62,mz+.1),(mx,.95,mz+.55),.06,.06,'#2e3a40','moto')
    m.box(mx,.66,mz-.25,.3,.09,.55,'#232d33','moto_seat')
    beam(m,(mx-.3,1.0,mz+.58),(mx+.3,1.0,mz+.58),.035,.035,'#39464e','moto_bar')
    # traffic lights four corners
    traffic_light(m,-5.9,-3.2,'+z'); traffic_light(m,5.9,9.2,'-z')
    traffic_light(m,-6.9,9.2,'+x');  traffic_light(m,6.9,-3.2,'-x')
    # bus stop west sidewalk + street name signs + clock tower far (03.17)
    bus_stop(m,-6.85,14.5)
    halte_detail(m)
    tv_shop(m)
    for (x,z) in ((-5.9,9.6),(5.9,-3.6)):
        m.cylinder(x,0,z,.05,3.0,'#5c6a70','sign_pole',8)
        m.box(x,2.55,z,1.7,.42,.06,'#38616e','emit:street_sign')
        m.box(x,2.66,z+.04,1.45,.14,.02,'#f2ead2','emit:street_sign')
    # city clock on corner tower facade (passive clock = 03.17, renderer hands)
    m.cylinder(8.45,9.5,-6.5,.85,.18,'#f2ead2','clock_face',20)
    annulus(m,8.34,9.5,-6.5,.78,.88,'#38616e','clock_rim',axis='x',n=20)
    # trees + lamps along sidewalks
    for z in (-32,-22,-12,18,28):
        tree(m,-7.6,z,.85); tree(m,7.6,z+3,.8)
        lamp(m,-5.6,z+5,1); lamp(m,5.6,z-2,-1)
    tree(m,-7.6,10.5,.8); tree(m,7.6,-4.5,.85)
    # planters, bins, hydrant, bollards: street dressing
    for z in (-18,-6,24):
        for sx in (-6.1,6.1):
            m.bevel(sx,0.14,z,1.1,.5,1.1,.06,'#b7a98f','planter')
            m.sphere(sx,.85,z,.42,'#6b8f60','planter_green',.8)
    for (x,z) in ((-6.6,11.4),(5.8,-2.6),(-6.6,22.5)):
        m.cylinder(x,.14,z,.26,.65,'#497179','bin',10)
    m.cylinder(5.9,.14,12.2,.14,.55,'#b84839','hydrant',10)
    m.sphere(5.9,.72,12.2,.15,'#c95545','hydrant',.8)
    for x in np.arange(-4.5,5,1.5):
        m.cylinder(float(x),0,-4.6,.07,.55,'#8a9494','bollard',8)
    # puddles (wet morning reflection material road)
    for (x,z,w,d) in ((-2,-6,2.6,1.4),(3,20,2.2,1.2),(-3.4,7.5,1.8,1.0)):
        m.box(x,.016,z,w,.012,d,'#7d99a4','road')
    return m

def export(name, m):
    chunks=[]
    for group,ts in m.groups.items():
        if not ts: continue
        ar=np.asarray([t[:3] for t in ts],np.float32); co=np.asarray([t[3] for t in ts],np.float32)/255
        n=np.cross(ar[:,1]-ar[:,0],ar[:,2]-ar[:,0]); ln=np.linalg.norm(n,axis=1); ok=ln>1e-7
        n=n[ok]/ln[ok,None]
        em=np.full((ok.sum(),1),1.0 if group.startswith('emit:') else -1.0 if group.startswith('glass:') else -2.0 if group.startswith('paint:') else -3.0 if group in ('road','cross_street') else -4.0 if group.startswith('metal:') else 0.0,np.float32)
        chunks.append(np.concatenate([ar[ok].reshape(-1,9),co[ok],n,em],axis=1))
    arr=np.concatenate(chunks).astype('<f4'); arr.tofile(OUT/(name+'.bin'))
    return {'name':name,'triangles':int(len(arr)),'stride':16,'bytes':int(arr.nbytes)}

if __name__=='__main__':
    rep=[export('neighborhood',city())]
    # keep car entry from EP01 manifest
    old=json.loads((OUT/'manifest.json').read_text())
    rep += [r for r in old if r['name']=='car']
    (OUT/'manifest.json').write_text(json.dumps(rep,indent=2))
    print(rep)
