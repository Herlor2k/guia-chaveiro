# Modela a chave em CAD e exporta um .glb leve (posicoes e normais compactadas).
import cadquery as cq, json, struct, sys, numpy as np
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.BRep import BRep_Tool
from OCP.TopLoc import TopLoc_Location
from OCP.StdPrs import StdPrs_ToolTriangulatedShape
from OCP.TopAbs import TopAbs_REVERSED
TC,TL=0.215,0.125          # espessura da cabeca e da lamina

# ---- cabeca: contorno da referencia, faces levemente abauladas
p=[(0.36,1.555),(0.64,1.27),(0.80,0.86),(0.755,0.52),(0.50,0.355)]
pts=[(0,1.64)]+p+[(0,.33)]+[(-x,y) for x,y in p[::-1]]
fio0=cq.Wire.assembleEdges([cq.Edge.makeSpline([cq.Vector(*q) for q in pts],periodic=True)])
cab=cq.Workplane(obj=fio0).toPending().extrude(TC/2,both=True)
R=6.5; GIRO=float(sys.argv[2]) if len(sys.argv)>2 else 90
for s in (1,-1): cab=cab.intersect(cq.Workplane("XY").sphere(R).rotate((0,0,0),(1,0,0),90).rotate((0,0,0),(0,1,0),0 if s>0 else 180).rotate((0,0,0),(0,1,0),GIRO).translate((0,0.92,s*(R-TC/2)*-1)))
cab=cab.cut(cq.Workplane("XY").center(0,1.27).circle(0.175).extrude(1,both=True))
cab=cab.edges("not |Z").fillet(0.05)

# ---- lamina: cortes nos dois lados, como na referencia
dir=[(.33,.45),(.33,-.03),(.29,-.11),(.175,-.19),(.175,-.26),(.315,-.38),(.315,-.53),(.215,-.62),(.215,-.69),(.33,-.80),(.33,-.94),(.185,-1.06),(.185,-1.12),(.29,-1.22),(.29,-1.33),(.11,-1.50)]
esq=[(-.11,-1.50),(-.29,-1.34),(-.29,-1.24),(-.20,-1.15),(-.20,-1.09),(-.325,-.98),(-.325,-.87),(-.235,-.78),(-.235,-.73),(-.29,-.67),(-.29,-.60),(-.195,-.50),(-.195,-.43),(-.33,-.29),(-.33,.45)]
lam=cq.Workplane("XY").polyline(dir+esq).close().extrude(TL/2,both=True)
lam=lam.edges("|Z").edges("<Y or (not >Y)").fillet(0.022)
lam=lam.faces("|Z").edges().fillet(0.014)
def canal(xc,w,d,ini,frente,ponta=.22):
    h,k=.05,.35; z0=TL/2; s=1 if frente else -1
    def sec(y,w,wb,d): 
        return [cq.Vector(xc+a,y,s*(z0+b)) for a,b in((-w/2-k*h,h),(w/2+k*h,h),(wb/2,-d),(-wb/2,-d))]
    def fio(v): return cq.Wire.makePolygon(v,close=True)
    a=cq.Solid.makeLoft([fio(sec(-1.7,w,w*.45,d)),fio(sec(ini,w,w*.45,d))],True)
    e=.004
    fim=[cq.Vector(xc+a_,ini+ponta,s*(z0+b)) for a_,b in((-k*h-e,h),(k*h+e,h),(e,0),(-e,0))]
    b=cq.Solid.makeLoft([fio(sec(ini,w,w*.45,d)),fio(fim)],True)
    return cq.Workplane(obj=a).union(cq.Workplane(obj=b))
for c in (canal(-.075,.115,.045,.02,True),canal(.085,.07,.034,-.10,True),
          canal(.075,.115,.045,.02,False),canal(-.085,.07,.034,-.10,False)): lam=lam.cut(c)
key=cab.union(lam)
s=key.val(); print("solido valido",s.isValid(),"volume",round(s.Volume(),4),"faces",len(s.Faces()),"solidos",len(key.solids().vals()))

# ---- malha com normais exatas da superficie
BRepMesh_IncrementalMesh(s.wrapped,0.0025,False,0.42,True)
P,N,I=[],[],[]; base=0
for f in s.Faces():
    loc=TopLoc_Location(); t=BRep_Tool.Triangulation_s(f.wrapped,loc)
    StdPrs_ToolTriangulatedShape.ComputeNormals_s(f.wrapped,t); rev=f.wrapped.Orientation()==TopAbs_REVERSED; T=loc.Transformation()
    for i in range(1,t.NbNodes()+1):
        q=t.Node(i).Transformed(T); n=t.Normal(i).Transformed(T); P.append((q.X(),q.Y(),q.Z())); N.append((-n.X(),-n.Y(),-n.Z()) if rev else (n.X(),n.Y(),n.Z()))
    for i in range(1,t.NbTriangles()+1):
        a,b,c=t.Triangle(i).Get(); I+= [base+a-1,base+c-1,base+b-1] if rev else [base+a-1,base+b-1,base+c-1]
    base=len(P)
P=np.array(P,float); N=np.array(N,float); I=np.array(I,int).reshape(-1,3)
# confere a orientacao de cada triangulo com a normal
fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); m=(fn*N[I].mean(1)).sum(1); print("vertices",len(P),"triangulos",len(I),"virados",int((m<0).sum()),"degenerados",int((np.linalg.norm(fn,axis=1)<1e-12).sum()))
print("volume da malha",round(float((P[I[:,0]]*np.cross(P[I[:,1]],P[I[:,2]])).sum()/6),4)); print("normais ruins",int((abs(np.linalg.norm(N,axis=1)-1)>1e-3).sum()),"caixa",P.min(0).round(3),P.max(0).round(3))
dentro=(abs(P[:,0])<.15)&(P[:,1]<.30)&(P[:,1]>-1.51)&(abs(P[:,2])<=TL/2+1e-6)
plano=(abs(P[:,2])>TL/2-1e-6)
T3=I; can=dentro[T3].all(1)&~plano[T3].all(1)&(P[T3][:,:,1].min(1)>-1.499)|((dentro[T3].all(1))&~plano[T3].all(1)&(abs(N[T3].mean(1)[:,1])<.8))
print("triangulos nas canaletas",int(can.sum())); I=np.vstack([I[~can],I[can]]); n1=int((~can).sum())*3
c=(P.min(0)+P.max(0))/2; c[0]=0; c[2]=0; P-=c

for g in (0,30,40,50,60):
    a=np.radians(g); r=np.hypot(P[:,0],P[:,2]); y=P[:,1]
    print("inclinacao",g,"altura",round((y*np.cos(a)+r*np.sin(a)).max(),2),round((y*np.cos(a)-r*np.sin(a)).min(),2),"largura",round((-y*np.sin(a)-r*np.cos(a)).min(),2),round((-y*np.sin(a)+r*np.cos(a)).max(),2))
esc=float(abs(P).max()); q=np.round(P/esc*32767).astype("<i2"); nn=np.round(N*127).astype("i1")
v=np.zeros(len(P),dtype=[("p","<i2",3),("_","<i2"),("n","i1",3),("__","i1")]); v["p"]=q; v["n"]=nn
idx=I.astype("<u2").tobytes(); idx+=b"\0"*(-len(idx)%4); bin_=v.tobytes()+idx
g={"asset":{"version":"2.0","generator":"chave_cad.py"},"extensionsUsed":["KHR_mesh_quantization"],"extensionsRequired":["KHR_mesh_quantization"],
"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"name":"chave","mesh":0,"scale":[esc]*3}],
"materials":[{"name":"latao","pbrMetallicRoughness":{"baseColorFactor":[0.82,0.56,0.24,1],"metallicFactor":1,"roughnessFactor":0.3}},{"name":"canaleta","pbrMetallicRoughness":{"baseColorFactor":[0.3,0.17,0.06,1],"metallicFactor":1,"roughnessFactor":0.5}}],
"meshes":[{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1},"indices":2,"material":0},{"attributes":{"POSITION":0,"NORMAL":1},"indices":3,"material":1}]}],
"accessors":[{"bufferView":0,"componentType":5122,"normalized":True,"count":len(P),"type":"VEC3","min":(q.min(0)/32767).tolist(),"max":(q.max(0)/32767).tolist()},
{"bufferView":0,"byteOffset":8,"componentType":5120,"normalized":True,"count":len(P),"type":"VEC3"},
{"bufferView":1,"componentType":5123,"count":n1,"type":"SCALAR"},{"bufferView":1,"byteOffset":n1*2,"componentType":5123,"count":I.size-n1,"type":"SCALAR"}],
"bufferViews":[{"buffer":0,"byteLength":v.nbytes,"byteStride":12,"target":34962},{"buffer":0,"byteOffset":v.nbytes,"byteLength":I.size*2,"target":34963}],
"buffers":[{"byteLength":len(bin_)}]}
j=json.dumps(g,separators=(",",":")).encode(); j+=b" "*(-len(j)%4)
out=b"glTF"+struct.pack("<II",2,12+8+len(j)+8+len(bin_))+struct.pack("<I",len(j))+b"JSON"+j+struct.pack("<I",len(bin_))+b"BIN\0"+bin_
open(sys.argv[1],"wb").write(out); print("glb",len(out)//1024,"KB")
