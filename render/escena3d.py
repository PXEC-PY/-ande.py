"""Objetos 3D de la web de Ñande (Blender / Cycles).  Uso: python escena3d.py <salida> <muestras> <pieza> [pieza...]
Cámara ortográfica: 1 cm mide lo mismo en todas las piezas, así la web las combina sin deformarlas.
Cada pieza guarda un PNG y su recuadro en cm (x, y, ancho, alto) respecto del punto de apoyo en el piso."""
import bpy, bmesh, math, random, sys, json, os
from mathutils import Vector, Matrix
OUT, SPP, PIEZAS = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
PITCH = math.radians(12)
PARED = 0.78                       # distancia de la pared, en metros
C = bpy.context

def lin(h):
    h = h.lstrip('#'); v = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4 for c in v) + (1,)

# ---------- materiales ----------
def mat(nombre, color='#ffffff', rug=.5, **k):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rug
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m
def nodos(m): return m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes['Principled BSDF']
def rampa(n, *pares):
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(pares): e.new(.5)
    for x, (p, c) in zip(e, pares): x.position = p; x.color = lin(c) if isinstance(c, str) else (c, c, c, 1)
    return r
def relieve(n, l, b, fuente, fuerza, dist=.002):
    x = n.new('ShaderNodeBump'); x.inputs['Strength'].default_value = fuerza; x.inputs['Distance'].default_value = dist
    l.new(fuente, x.inputs['Height']); l.new(x.outputs['Normal'], b.inputs['Normal'])

def madera(nombre, osc, med, cla, rug=.42, escala=1, relv=.35):
    """La veta corre por el eje Z del objeto; el azar por objeto evita tablas idénticas."""
    m = mat(nombre, med, rug); n, l, b = nodos(m)
    co = n.new('ShaderNodeTexCoord'); oi = n.new('ShaderNodeObjectInfo'); mp = n.new('ShaderNodeMapping')
    add = n.new('ShaderNodeVectorMath'); mul = n.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 37
    l.new(oi.outputs['Random'], mul.inputs[0]); l.new(co.outputs['Object'], add.inputs[0]); l.new(mul.outputs[0], add.inputs[1])
    mp.inputs['Scale'].default_value = (38*escala, 38*escala, 1.7*escala); l.new(add.outputs[0], mp.inputs['Vector'])
    a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 1; a.inputs['Detail'].default_value = 9; a.inputs['Roughness'].default_value = .62; a.inputs['Distortion'].default_value = .9
    f = n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value = 7; f.inputs['Detail'].default_value = 5
    l.new(mp.outputs[0], a.inputs['Vector']); l.new(mp.outputs[0], f.inputs['Vector'])
    r = rampa(n, (.3, osc), (.5, med), (.7, cla)); l.new(a.outputs[0], r.inputs[0])
    fi = rampa(n, (.36, .55), (.55, 1.0)); l.new(f.outputs[0], fi.inputs[0])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .6
    l.new(r.outputs[0], mx.inputs[6]); l.new(fi.outputs[0], mx.inputs[7])
    hs = n.new('ShaderNodeHueSaturation'); mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .78; mr.inputs[4].default_value = 1.18
    l.new(oi.outputs['Random'], mr.inputs[0]); l.new(mr.outputs[0], hs.inputs['Value']); l.new(mx.outputs[2], hs.inputs['Color']); l.new(hs.outputs[0], b.inputs['Base Color'])
    relieve(n, l, b, f.outputs[0], relv, .0012)
    return m

# ---------- geometría ----------
def obj(nombre, malla, m, suave=False):
    o = bpy.data.objects.new(nombre, malla); C.scene.collection.objects.link(o)
    if m: malla.materials.append(m)
    if suave:
        for p in malla.polygons: p.use_smooth = True
    return o
def malla(verts, caras):
    me = bpy.data.meshes.new('m'); me.from_pydata(verts, [], caras); me.update(); return me
def caja(tx, ty, tz, m, bisel=.003):
    """Tabla con el largo en Z."""
    me = bpy.data.meshes.new('caja'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(tx, ty, tz), verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bisel, segments=2, affect='EDGES'); bm.to_mesh(me); bm.free()
    return obj('tabla', me, m)
def curva(puntos, radio, m, cerrada=False, res=3):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = radio; cu.bevel_resolution = res; cu.use_fill_caps = True
    s = cu.splines.new('POLY'); s.points.add(len(puntos)-1)
    for p, q in zip(s.points, puntos): p.co = (*q, 1)
    s.use_cyclic_u = cerrada; s.use_smooth = True
    o = bpy.data.objects.new('curva', cu); C.scene.collection.objects.link(o); cu.materials.append(m); return o
def vacio(hijos):
    e = bpy.data.objects.new('grupo', None); C.scene.collection.objects.link(e)
    for h in hijos: h.parent = e
    return e

# ---------- pizarras ----------
def pizarra(W, H, marco, forma):
    m = madera('miel', '#7d4a20', '#b27a3c', '#cf9c5c') if marco == 'madera' else madera('negro', '#040403', '#080706', '#12100e', .42, relv=.6)
    if forma == 'colgante' and marco == 'madera': m = madera('caoba', '#4d2410', '#7c3f1e', '#9d5a30')
    tz = mat('pizarra', '#0b0b0a', .85, Specular_IOR_Level=.18); n, l, b = nodos(tz)
    co = n.new('ShaderNodeTexCoord'); a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 3.2; a.inputs['Detail'].default_value = 7; a.inputs['Distortion'].default_value = 1.6
    l.new(co.outputs['Object'], a.inputs['Vector']); r = rampa(n, (.35, '#070707'), (.62, '#0d0d0c'), (.85, '#1b1b19')); l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 420; l.new(co.outputs['Object'], g.inputs['Vector']); relieve(n, l, b, g.outputs[0], .12, .0005)
    a_, prof = .042, .024
    incl = math.radians(5 if forma == 'gigante' else 8)
    frente = []
    def viga(largo, x, z, hor=False, y=0, an=a_):
        o = caja(an, prof, largo, m); o.location = (x, y, z)
        if hor: o.rotation_euler = (0, math.pi/2, 0)
        frente.append(o); return o
    viga(H, -W/2+a_/2, H/2); viga(H, W/2-a_/2, H/2)
    viga(W, 0, H-a_/2, True, -.002); zb = H*(.07 if forma == 'colgante' else .13); viga(W-2*a_, 0, zb, True)
    if forma != 'colgante':
        p = caja(W-2*a_+.006, .008, H-a_-zb-a_/2+.006, tz, .0005); p.location = (0, .004, (H-a_+zb+a_/2)/2); frente.append(p)
        caja_px = (a_, a_, W-2*a_, H-a_-zb-a_/2)
    f = vacio(frente); f.rotation_euler = (-incl, 0, 0)
    # patas de atrás, con bisagra arriba
    tras = []
    L = H*.965
    for s in (-1, 1):
        o = caja(a_*.8, prof, L, m); o.location = (s*(W/2-a_*(1.6 if forma != 'colgante' else .4)), 0, -L/2); tras.append(o)
    o = caja(a_*.8, prof, W-a_*3, m); o.location = (0, 0, -L*.86); o.rotation_euler = (0, math.pi/2, 0); tras.append(o)
    t = vacio(tras); t.location = (0, H*math.sin(incl)+prof, H*math.cos(incl)-.01); t.rotation_euler = (math.radians(9), 0, 0)
    if forma == 'colgante':
        pw, ph = W-2*a_-.07, H*.76; metal = mat('metal', '#8a7a62', .3, Metallic=1)
        ytop = H*math.sin(incl); ztop = H*math.cos(incl)-a_
        p = caja(pw, .012, ph, tz, .002); p.location = (0, ytop-.012, ztop-.065-ph/2)
        for s in (-1, 1):
            for k in range(5):
                bpy.ops.mesh.primitive_torus_add(major_radius=.0085, minor_radius=.0016, location=(s*(pw/2-.09), ytop-.012, ztop-.008-k*.013), rotation=(math.pi/2, 0, math.pi/2*(k % 2)))
                C.object.data.materials.append(metal)

# ---------- globos ----------
def globos(cual):
    """Columna orgánica como la de la foto 'Mis últimos 20'. cual = 0 o 1: cada tono va en su propia capa."""
    random.seed(7)
    latex = mat('latex', '#a9a9a9', .16, Coat_Weight=.7, Coat_Roughness=.05, Subsurface_Weight=.12, Specular_IOR_Level=.55)
    latex.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value = (.03, .03, .03)
    bolas = []
    def entra(x, y, z, r): return all((Vector((x, y, z))-Vector(q[:3])).length > (r+q[3])*.86 for q in bolas)
    ARRIBA = cual >= 2
    if not ARRIBA:
        z, k = .125, 0
        while z < 1.06:
            r = .135-.062*(z/1.06)**1.3; anillo = .155-.09*(z/1.06)
            for i in range(4 if z < .7 else 3):
                a = i*math.tau/(4 if z < .7 else 3)+k*.8+random.uniform(-.12, .12)
                bolas.append((math.cos(a)*anillo+.03*math.sin(z*5), math.sin(a)*anillo*.9, max(r, z+random.uniform(-.015, .015)), r*random.uniform(.92, 1.06)))
            z += r*1.42; k += 1
        tope = .95
        for _ in range(9000):
            z = random.uniform(.03, tope); a = random.uniform(math.pi, math.tau); R = .2*(1-z*.5)+random.uniform(.0, .1); r = random.uniform(.03, .052)
            p = (math.cos(a)*R, math.sin(a)*R*.95, max(z, r))
            if entra(*p, r) and min((Vector(p)-Vector(q[:3])).length-q[3]-r for q in bolas) < .004: bolas.append((*p, r))
            if len(bolas) > 48: break
    else:
        # guirnalda sobre una esquina: origen = esquina superior derecha de la pizarra
        for i in range(17):
            t = i/16; px, pz = (-.52+t*1.04, .05) if t < .5 else (.03, .05-(t-.5)*1.25)
            for j in range(9):
                r = random.uniform(.07, .125)*(1.14-abs(t-.5)*.95)
                p = (px+random.uniform(-.085, .085), random.uniform(-.17, .02), pz+random.uniform(-.085, .085))
                if all((Vector(p)-Vector(q[:3])).length > (r+q[3])*.8 for q in bolas): bolas.append((*p, r))
        for _ in range(5000):
            t = random.random(); px, pz = (-.62+t*1.24, .05) if t < .5 else (.03, .05-(t-.5)*1.4); r = random.uniform(.026, .045)
            p = (px+random.uniform(-.16, .16), random.uniform(-.2, -.06), pz+random.uniform(-.16, .16))
            if entra(*p, r) and min((Vector(p)-Vector(q[:3])).length-q[3]-r for q in bolas) < .004: bolas.append((*p, r))
            if len(bolas) > 74: break
    random.seed(3)
    for i, (x, y, z, r) in enumerate(bolas):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, radius=r, location=(x, y, z)); o = C.object
        for v in o.data.vertices:                      # forma de gota: se afina hacia el nudo
            h = v.co.z/r
            if h < 0: q = 1-.17*(-h)**2.2; v.co.x *= q; v.co.y *= q; v.co.z *= 1.09
        bpy.ops.object.shade_smooth(); o.data.materials.append(latex)
        cen = Vector((0, .05, z)) if not ARRIBA else Vector((x*.9, .15, z-.02))
        o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector((x, y, z+random.uniform(-.03, .05)))-cen).to_track_quat('Z', 'Y')
        o.is_holdout = (i*7+i//3) % 2 != cual % 2

# ---------- flores ----------
_mats = {}
def petmat(base, punta, rug=.55):
    if (base, punta) in _mats: return _mats[base, punta]
    m = mat('petalo', punta, rug, Subsurface_Weight=.25, Sheen_Weight=.25); n, l, b = nodos(m)
    b.inputs['Subsurface Radius'].default_value = (.01, .006, .004)
    uv = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs['UV'], s.inputs[0]); r = rampa(n, (.0, base), (.55, punta)); l.new(s.outputs['Y'], r.inputs[0])
    oi = n.new('ShaderNodeObjectInfo'); hs = n.new('ShaderNodeHueSaturation'); mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .8; mr.inputs[4].default_value = 1.15
    l.new(oi.outputs['Random'], mr.inputs[0]); l.new(mr.outputs[0], hs.inputs['Value']); l.new(r.outputs[0], hs.inputs['Color']); l.new(hs.outputs[0], b.inputs['Base Color'])
    w = n.new('ShaderNodeTexNoise'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (26, 1.5, 1); l.new(uv.outputs['UV'], mp.inputs[0]); l.new(mp.outputs[0], w.inputs['Vector']); w.inputs['Scale'].default_value = 1; relieve(n, l, b, w.outputs[0], .35, .0008)
    _mats[base, punta] = m; return m

class Flor:
    """Junta todos los pétalos en una sola malla."""
    def __init__(s): s.v, s.c, s.uv, s.mi, s.ms = [], [], [], [], []
    def petalo(s, largo, ancho, abre, giro, r0, z0, m, copa=.25, enrolla=.2, punta=.5, onda=0, nu=6, nv=8, sem=0):
        if m not in s.ms: s.ms.append(m)
        k = s.ms.index(m); i0 = len(s.v); rnd = random.Random(sem)
        f1, f2 = rnd.uniform(0, 6), rnd.uniform(0, 6)
        for j in range(nv+1):
            t = j/nv; an = ancho*(math.sin(math.pi*min(1, t*(.5+punta*.5)+.06))**.75)*(1 if t < 1 else .55)
            ang = abre+enrolla*t*t*2
            # integra la curva del pétalo
            if j == 0: y, z = 0, 0
            else: y += math.sin(ang)*largo/nv; z += math.cos(ang)*largo/nv
            for i in range(nu+1):
                u = i/nu*2-1; x = u*an/2; h = copa*an*(u*u)*.9
                o = onda*largo*math.sin(u*7+f1+t*3)*t*t+onda*largo*.6*math.sin(u*17+f2)*t**4
                px, py, pz = x, r0+y-math.cos(ang)*(h+o), z0+z+math.sin(ang)*(h+o)
                s.v.append((px*math.cos(giro)-py*math.sin(giro), px*math.sin(giro)+py*math.cos(giro), pz)); s.uv.append((i/nu, t))
        for j in range(nv):
            for i in range(nu):
                a = i0+j*(nu+1)+i; s.c.append((a, a+1, a+nu+2, a+nu+1)); s.mi.append(k)
    def bola(s, r, z0, m, n=150, tam=.0022, plano=.4):
        if m not in s.ms: s.ms.append(m)
        k = s.ms.index(m)
        for i in range(n):
            a = i*2.39996; q = math.sqrt(i/n); x, y = q*r*math.cos(a), q*r*math.sin(a); z = z0+plano*r*(1-q*q); e = tam*(1-.3*(1-q)); i0 = len(s.v)
            for d in ((e, 0, 0), (0, e, 0), (-e, 0, 0), (0, -e, 0), (0, 0, e*1.8)): s.v.append((x+d[0], y+d[1], z+d[2])); s.uv.append((.5, q))
            for q1 in range(4): s.c.append((i0+q1, i0+(q1+1) % 4, i0+4)); s.mi.append(k)
    def hacer(s):
        me = malla(s.v, s.c); uv = me.uv_layers.new()
        for lo in me.loops: uv.data[lo.index].uv = s.uv[lo.vertex_index]
        for m in s.ms: me.materials.append(m)
        me.polygons.foreach_set('material_index', s.mi); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); return me

def rosa(c1, c2, r=.034, sem=0):
    f = Flor(); m = petmat(c1, c2); R = random.Random(sem); n = 34
    for i in range(n):
        t = i/n; f.petalo(r*(.95+.35*t), r*(.75+1.0*t), -.18+1.02*t**1.5, i*2.39996+R.uniform(-.2, .2), r*(.03+.36*t), r*(.3-.3*t), m, .38-.12*t, .1+.62*t**2, .22, .012+.02*t, nu=10, nv=11, sem=sem*99+i)
    return f.hacer()
def margarita(pet, base, centro, r=.036, n=22, anillos=2, ancho=.2, punta=.6, rc=.27, sem=0):
    f = Flor(); m = petmat(base, pet); R = random.Random(sem)
    for k in range(anillos):
        for i in range(n):
            f.petalo(r*(1-.1*k)*R.uniform(.93, 1.05), r*ancho*1.6, 1.28-.2*k+R.uniform(-.1, .1), (i+k*.5)/n*math.tau+R.uniform(-.04, .04), r*rc*.7, .001*k, m, .3, R.uniform(-.02, .22), punta, .008, nu=4, nv=7, sem=sem*77+i+k*50)
    f.bola(r*rc, .003, mat('centro', centro, .8), int(260*rc/.27), r*.045); return f.hacer()
def dalia(c1, c2, r=.04, capas=9, ancho=.42, onda=.0, punta=.75, sem=0, fino=False):
    f = Flor(); m = petmat(c1, c2); R = random.Random(sem); i = 0
    for k in range(capas):
        t = k/(capas-1); n = int(7+11*t)
        for j in range(n):
            f.petalo(r*(.42+.58*t), r*ancho*(.55+.6*t), .12+1.42*t+R.uniform(-.08, .08), (j+(k % 2)*.5)/n*math.tau+R.uniform(-.07, .07), r*.05, r*(.34*(1-t)), m, .5, .05+.12*t, punta, onda, nu=14 if fino else 5, nv=9 if fino else 7, sem=sem*55+i); i += 1
    return f.hacer()
def espiga(c1, c2, largo=.09, r=.007, n=46, pet=.013, sem=0, tallo='#7f8a5a'):
    f = Flor(); m = petmat(c1, c2, .7)
    for i in range(n):
        t = i/n; f.petalo(pet*(1-.45*t), pet*.62, .45, i*2.39996, r*(.55-.3*t), largo*t, m, .7, -.12, .7, nu=2, nv=4, sem=i)
    return f.hacer()
def rama(c1, c2, largo=.15, n=11, hoja=.03, ancho=.8, sem=0):
    f = Flor(); m = petmat(c1, c2, .5); R = random.Random(sem)
    for i in range(n):
        t = (i+1)/n
        for s in (0, math.pi): f.petalo(hoja*(1.1-.5*t), hoja*ancho*(1.1-.5*t), 1.0-.35*t+R.uniform(-.15, .15), s+i*1.35, .001, largo*t, m, .25, .1, .5, nu=4, nv=5, sem=i)
    return f.hacer()
FLORES = {
    'rosa-rosada': lambda s: rosa('#e9b7a4', '#e59aa3', sem=s), 'rosa-te': lambda s: rosa('#c97c4e', '#dfa27a', sem=s), 'rosa-blanca': lambda s: rosa('#efe3c6', '#f6f0e4', sem=s),
    'margarita': lambda s: margarita('#fbfaf5', '#eef0e0', '#e0a81c', sem=s),
    'gerbera': lambda s: margarita('#ec6f4c', '#f3a65c', '#4a2413', .046, 27, 3, .15, .62, .25, sem=s),
    'girasol': lambda s: margarita('#f2b01e', '#e08a10', '#33200f', .055, 24, 2, .19, .95, .43, sem=s),
    'dalia': lambda s: dalia('#a8324a', '#d9647a', .046, sem=s), 'crisantemo': lambda s: dalia('#b5561c', '#e0a03a', .042, 10, .24, 0, .6, sem=s),
    'clavel': lambda s: dalia('#8a1a2c', '#b8344a', .034, 8, 1.0, .055, .12, sem=s, fino=True),
    'lavanda': lambda s: espiga('#6a5796', '#9a86c6', .085, .006, 50, .012), 'trigo': lambda s: espiga('#b98f4c', '#e0c081', .1, .007, 44, .019), 'eucalipto': lambda s: rama('#6d8474', '#9db3a0'),
}
RAMOS = {'primavera': ['rosa-rosada', 'margarita', 'lavanda'], 'verano': ['girasol', 'gerbera', 'dalia'], 'otono': ['crisantemo', 'rosa-te', 'trigo'], 'invierno': ['rosa-blanca', 'clavel', 'eucalipto']}

def poner(me, p, d, esc, giro):
    o = bpy.data.objects.new('flor', me); C.scene.collection.objects.link(o); o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector(d).to_track_quat('Z', 'Y') @ Matrix.Rotation(giro, 3, 'Z').to_quaternion(); o.location = p; o.scale = [esc]*3; return o

def cesto(flores, R=.17, H=.2, sem=1):
    """Cesto de mimbre tejido de verdad: varillas verticales y pasadas que van por delante y por detrás."""
    random.seed(sem); mim = madera('mimbre', '#6e4a24', '#a97b45', '#cda468', .55, 3, .5); par = 26
    rad = lambda z: R*(.76+.24*(z/H)**.8)
    for i in range(par):
        a = i/par*math.tau; curva([(rad(z*H/8)*math.cos(a), rad(z*H/8)*math.sin(a), z*H/8) for z in range(9)], .0032, mim)
    filas = 17
    for f in range(filas):
        z = .006+f*(H-.012)/(filas-1); fase = f % 2*math.pi; pts = []
        for i in range(par*8):
            a = i/(par*8)*math.tau; q = rad(z)+.0056*math.cos(a*par/2*1+fase)*1.0; pts.append((q*math.cos(a), q*math.sin(a), z+.0008*math.sin(a*5+f)))
        curva(pts, .0058, mim, True)
    for k in range(3):                                   # borde trenzado
        pts = [((rad(H)+.004+.007*math.cos(a*22+k*math.tau/3))*math.cos(a), (rad(H)+.004+.007*math.cos(a*22+k*math.tau/3))*math.sin(a), H+.007*math.sin(a*22+k*math.tau/3)) for a in [i/420*math.tau for i in range(420)]]
        curva(pts, .0055, mim, True)
    bpy.ops.mesh.primitive_circle_add(vertices=48, radius=rad(H)*.97, fill_type='NGON', location=(0, 0, H-.02)); C.object.data.materials.append(mat('musgo', '#2f3a1c', .95))
    verde = [rama('#33502a', '#5d7f43', .13, 9, .032, .42, sem=i) for i in range(3)]; vel = mat('velo', '#f6f1e6', .7)
    mallas = {k: [FLORES[k](s) for s in range(3)] for k in flores}
    altas = {'lavanda', 'trigo', 'eucalipto'}
    for i in range(46):
        a = random.uniform(0, math.tau); q = math.sqrt(random.random()); d = Vector((math.cos(a)*q*1.05, math.sin(a)*q*.9, 1.1-.55*q)).normalized()
        poner(random.choice(verde), Vector((0, 0, H-.03))+Vector((d.x*R*.8, d.y*R*.8, 0)), d+Vector((0, -.05, 0)), random.uniform(.95, 1.35), random.uniform(0, 6))
    red = [k for k in flores if k not in altas]; alt = [k for k in flores if k in altas]
    puestos = []; n = 0
    for _ in range(3000):                                # flores redondas sobre una cúpula, sin encimarse
        if not red or n >= 34: break
        a = random.uniform(0, math.tau); q = math.sqrt(random.random()); d = Vector((math.cos(a)*q, math.sin(a)*q, 1.02*math.sqrt(max(.02, 1-q*q*.92)))); p = Vector((d.x*R*1.2, d.y*R*1.1, H-.03+d.z*R*.98))
        if d.y > .55: continue
        k = red[n % len(red)]; rr = {'girasol': .054, 'gerbera': .045, 'dalia': .044}.get(k, .036)
        if all((p-x).length > (rr+y)*.86 for x, y in puestos): puestos.append((p, rr)); poner(random.choice(mallas[k]), p, d+Vector((0, -.35, .1)), random.uniform(.88, 1.12), random.uniform(0, 6)); n += 1
    for i in range((60 if not red else 26) if alt else 0):
        k = alt[i % len(alt)]; a = random.uniform(0, math.tau); q = random.uniform(.1, 1); d = Vector((math.cos(a)*q*.75, math.sin(a)*q*.6-.05, 1)).normalized(); b0 = Vector((d.x*R*.7, d.y*R*.7, H-.03)); L = random.uniform(.1, .17) if k != 'eucalipto' else .03
        curva([b0, b0+d*L], .0013, _mats.setdefault('tallo', mat('tallo', '#75804f', .6))); poner(random.choice(mallas[k]), b0+d*L, d, random.uniform(.95, 1.3), random.uniform(0, 6))
    for i in range(150 if red else 0):                   # gypsophila entre las flores
        a = random.uniform(0, math.tau); q = math.sqrt(random.random()); p = Vector((math.cos(a)*q*R*1.22, math.sin(a)*q*R*1.1, H-.02+math.sqrt(max(0, 1-q*q*.9))*R*1.1+random.uniform(-.02, .012)))
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(.0025, .0045), location=p); C.object.data.materials.append(vel)

# ---------- alfombra, luz, fondo ----------
def alfombra(R=.82):
    m = mat('yute', '#b9925a', .92, Sheen_Weight=.3); n, l, b = nodos(m); co = n.new('ShaderNodeTexCoord'); a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 240; a.inputs['Detail'].default_value = 4; l.new(co.outputs['Object'], a.inputs['Vector'])
    r = rampa(n, (.3, '#7c5a2f'), (.5, '#b48c54'), (.72, '#d9ba85')); l.new(a.outputs[0], r.inputs[0]); oi = n.new('ShaderNodeObjectInfo'); mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .82; mr.inputs[4].default_value = 1.12; hs = n.new('ShaderNodeHueSaturation')
    l.new(oi.outputs['Random'], mr.inputs[0]); l.new(mr.outputs[0], hs.inputs['Value']); l.new(r.outputs[0], hs.inputs['Color']); l.new(hs.outputs[0], b.inputs['Base Color']); relieve(n, l, b, a.outputs[0], .6, .002)
    paso = .0245; k = 0; q = paso
    while q < R:
        nudos = max(8, int(q*math.tau/.034))             # trenza: tres cabos que se cruzan
        for h in range(3):
            pts = []
            for i in range(nudos*10):
                an = i/(nudos*10)*math.tau; f = an*nudos+h*math.tau/3; rr = q+.0068*math.sin(f); pts.append((rr*math.cos(an), rr*math.sin(an), .0075+.0042*math.sin(2*f)))
            curva(pts, .0068, m, True, 1)
        q += paso; k += 1

def foco():
    vid = mat('vidrio', '#ffe9c4', .03, Transmission_Weight=1, IOR=1.3); fil = mat('filamento', '#ffb050', .5); b = fil.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = lin('#ffb458'); b.inputs['Emission Strength'].default_value = 28
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=.02, location=(0, 0, -.034)); o = C.object
    for v in o.data.vertices:
        if v.co.z > 0: v.co.z *= 1.35; q = 1-.5*(v.co.z/.027)**2; v.co.x *= q; v.co.y *= q
    bpy.ops.object.shade_smooth(); o.data.materials.append(vid)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.0065, location=(0, 0, -.034)); C.object.scale = (1, 1, 1.7); C.object.data.materials.append(fil)
    o = caja(.018, .018, .02, mat('casquillo', '#1d1712', .4), .004); o.location = (0, 0, .001)

def fondo(sombra=False):
    if sombra:
        for t, rot, loc in (((14, 14), (0, 0, 0), (0, 0, 0)), ((14, 14), (math.pi/2, 0, 0), (0, PARED, 0))):
            bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot); C.object.scale = (*t, 1); C.object.is_shadow_catcher = True
        return
    cal = mat('cal', '#efe6d6', .93); n, l, b = nodos(cal); co = n.new('ShaderNodeTexCoord')
    a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 1.1; a.inputs['Detail'].default_value = 6; g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 26; g.inputs['Detail'].default_value = 8; g.inputs['Roughness'].default_value = .62
    for x in (a, g): l.new(co.outputs['Object'], x.inputs['Vector'])
    r = rampa(n, (.3, '#e6dccb'), (.7, '#f5efe5')); l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color']); relieve(n, l, b, g.outputs[0], .55, .012)
    bpy.ops.mesh.primitive_plane_add(size=16, location=(0, PARED, 0), rotation=(math.pi/2, 0, 0)); C.object.data.materials.append(cal)
    zo = caja(.13, .02, 16, mat('zocalo', '#f3ece0', .45), .004); zo.rotation_euler = (0, math.pi/2, 0); zo.location = (0, PARED-.01, .065)
    random.seed(5); tab = madera('piso', '#4a2d18', '#8a5f3a', '#b98d5e', .34, .8, .8); an = .165; y = PARED+.05
    while y > -9:
        x = -7.5-random.uniform(0, 1.8)
        while x < 7.5:
            L = random.uniform(1.3, 2.5); o = caja(an-.003, .02, L-.003, tab, .0025); o.rotation_euler = (math.pi/2, 0, math.pi/2); o.rotation_euler = Matrix(((0, 0, 1), (1, 0, 0), (0, 1, 0))).to_euler(); o.location = (x+L/2, y-an/2, -.01); x += L
        y -= an
    bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, -.021)); C.object.data.materials.append(mat('junta', '#1c100a', 1))

# ---------- render ----------
def luz(nombre, loc, tam, w, col='#fffaf2', hacia=(0, 0, .6)):
    d = bpy.data.lights.new(nombre, 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = tam; d.energy = w; d.color = lin(col)[:3]
    o = bpy.data.objects.new(nombre, d); C.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(hacia)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def render(nombre, x0, x1, v0, v1, ppc, film=True, hacer=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); _mats.clear(); s = C.scene
    s.render.engine = 'CYCLES'; cy = s.cycles; cy.samples = SPP; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.max_bounces = 6; cy.film_transparent_glass = True
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.render.film_transparent = film
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = lin('#fdfbf8'); w.node_tree.nodes['Background'].inputs[1].default_value = .42
    luz('ventana', (-3.4, -3.2, 3.4), (2.2, 2.6), 185); luz('relleno', (3.6, -4.2, 2.0), (2.5, 2.5), 48, '#fff4e6'); luz('cenital', (0, -.8, 4.2), (5, 2), 40)
    hacer()
    # cámara: v = z·cos + y·sen
    cx, cv = (x0+x1)/2, (v0+v1)/2; cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cam = bpy.data.objects.new('c', cd); C.scene.collection.objects.link(cam); s.camera = cam
    up = Vector((0, math.sin(PITCH), math.cos(PITCH))); fw = Vector((0, math.cos(PITCH), -math.sin(PITCH))); cam.location = Vector((cx, 0, 0))+up*cv-fw*12; cam.rotation_euler = (math.pi/2-PITCH, 0, 0)
    s.render.resolution_x = round((x1-x0)*100*ppc); s.render.resolution_y = round((v1-v0)*100*ppc); cd.ortho_scale = max(x1-x0, v1-v0); cd.clip_end = 60
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA' if film else 'RGB'; s.render.filepath = os.path.join(OUT, nombre+'.png')
    bpy.ops.render.render(write_still=True)
    json.dump([round(x0*100, 2), round(-v1*100, 2), round((x1-x0)*100, 2), round((v1-v0)*100, 2)], open(os.path.join(OUT, nombre+'.json'), 'w'))

MODELOS = {'madera-115': (60, 115), 'madera-150': (70, 150), 'madera-175': (80, 175), 'negro-130': (65, 130), 'negro-140': (65, 140), 'negro-150': (70, 150), 'colgante-135': (75, 135), 'colgante-150': (80, 150), 'gigante-170': (220, 170)}
K = float(os.environ.get('ESC', 1))
for p in PIEZAS:
    print('>>', p, flush=True)
    if p in MODELOS:
        W, H = (q/100 for q in MODELOS[p]); render(p, -W/2-.3, W/2+.42, -.14, H+.05, 4*K, hacer=lambda: (fondo(True), pizarra(W, H, 'negro' if p[0] == 'n' else 'madera', 'caballete' if p[0] in 'mn' else p.split('-')[0])))
    elif p.startswith('globos'):
        i = {'globos-a': 0, 'globos-b': 1, 'globos-alto-a': 2, 'globos-alto-b': 3}[p]
        if i < 2: render(p, -.46, .5, -.14, 1.32, 4.2*K, hacer=lambda: (fondo(True), globos(i)))
        else: render(p, -.82, .3, -.72, .34, 4.2*K, hacer=lambda: globos(i))
    elif p.startswith('cesto-'):
        t = p[6:]; render(p, -.32, .36, -.12, .54, 4.6*K, hacer=lambda: (fondo(True), cesto(RAMOS.get(t) or [t])))
    elif p.startswith('flor-'):
        t = p[5:]; al = t in ('lavanda', 'trigo', 'eucalipto')
        def una():
            if al:
                for i in range(5): d = Vector(((i-2)*.17, 0, 1)); curva([d*-.03, d*.03], .0008, mat('t', '#75804f')); poner(FLORES[t](i), d*.03, d, .46 if t == 'eucalipto' else .75, i)
            else: poner(FLORES[t](1), (0, 0, .045), (.12, -1, .55), .9 if t in ('girasol', 'gerbera', 'dalia') else 1.2, .4)
        render(p, -.066, .066, -.018, .114, 14*K, hacer=una)
    elif p == 'alfombra': render(p, -.95, 1.0, -.24, .24, 4*K, hacer=lambda: (fondo(True), alfombra()))
    elif p == 'foco': render(p, -.04, .04, -.07, .03, 14*K, hacer=foco)
    elif p == 'fondo': render(p, -5, 5, -1.5, 3.3, 2.4*K, False, hacer=fondo)
