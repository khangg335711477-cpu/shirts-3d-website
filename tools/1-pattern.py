"""Cuts a flat shirt pattern (front + back) into triangles. Run: python 1-pattern.py"""
import numpy as np, json, math
from scipy.spatial import Delaunay, cKDTree
from matplotlib.path import Path
H=.0078
def line(a,b,h=H):
    a,b=np.array(a,float),np.array(b,float); n=max(1,round(np.linalg.norm(b-a)/h)); return [tuple(a+(b-a)*i/n) for i in range(n)]
def curve(f,L,h=H):
    n=round(L/h); return [f(i/n) for i in range(n)]
def build(name,slen,open_,ang):
    c,s=math.cos(ang),math.sin(ang); tip=(.232,-.046); top=(tip[0]+slen*c,tip[1]-slen*s); bot=(top[0]-open_*s,top[1]-open_*c)
    hps=(.092,0); pit=(.275,-.285); hem=(.272,-.70)
    R=[("s",line(hps,tip)),("s",line(tip,top)),("o",line(top,bot)),("s",line(bot,pit)),("s",line(pit,hem)),]
    out=dict(); offs=0; V=[];T=[];tag=[]; seam=None
    for side,depth in(("f",.098),("b",.022)):
        pts=[];kinds=[]
        for k,l in R:
            for p in l: pts.append(p);kinds.append(k)
        # corners at both ends of an open edge belong to the seam
        kinds=[('s' if any(abs(p[0]-q[0])+abs(p[1]-q[1])<1e-9 for q in(top,bot,hps,hem)) else k) for p,k in zip(pts,kinds)]
        hemline=line(hem,(-hem[0],hem[1])); pts+=hemline; kinds+=['s']+['h']*(len(hemline)-1)
        nr=sum(len(l) for _,l in R)
        # left side is the mirror of the right side, walked backwards
        rp=pts[:nr]; rk=kinds[:nr]
        pts+= [(-hem[0],hem[1])]+[(-x,y) for x,y in rp[::-1]]; kinds+=['s']+rk[::-1]
        neck=curve(lambda t:(-hps[0]*math.cos(math.pi*t),-depth*math.sin(math.pi*t)**.85),.19+depth*1.35)[1:]
        pts+=neck; kinds+=['n']*len(neck)
        B=np.array(pts); poly=Path(B)
        g=[]; rr=int(1.6/H)
        for j in range(rr):
            y=.02-j*H*.866
            if y<-.71: break
            for i in range(-rr,rr): g.append((i*H+(j%2)*H/2,y))
        g=np.array(g)+np.random.default_rng(3).normal(0,H*.05,(len(g),2)); g=g[poly.contains_points(g)]; d,_=cKDTree(B).query(g); g=g[d>H*.62]
        P=np.vstack([B,g]); tr=Delaunay(P).simplices; cen=P[tr].mean(1); tr=tr[poly.contains_points(cen)]
        a=P[tr]; ar=np.cross(np.c_[a[:,1]-a[:,0],np.zeros(len(a))],np.c_[a[:,2]-a[:,0],np.zeros(len(a))])[:,2]
        tr=tr[np.abs(ar)>1e-7]; ar=ar[np.abs(ar)>1e-7]
        tr[ar<0]=tr[ar<0][:,::-1]
        if side=="b": tr=tr[:,::-1]
        k=kinds+['i']*len(g)
        sm=[i for i,q in enumerate(k) if q=='s']; dist=cKDTree(P[sm]).query(P)[0]
        out[side]=dict(P=np.round(P,5).tolist(),T=tr.tolist(),k=k,d=np.round(dist,5).tolist())
    # weld table: back seam vertex -> front seam vertex
    F=out["f"];Bk=out["b"]; fi=[i for i,q in enumerate(F["k"]) if q=='s']; t=cKDTree(np.array(F["P"])[fi]); w={}
    for i,q in enumerate(Bk["k"]):
        if q=='s':
            d,j=t.query(Bk["P"][i]); assert d<1e-4,(d,Bk["P"][i]); w[i]=fi[j]
    out["weld"]=w; out["sleeve"]=dict(tip=tip,top=top,bot=bot,ang=ang,len=slen)
    json.dump(out,open(f"{name}.json","w")); print(name,len(F["P"]),len(Bk["P"]),len(w))
build("tee",.235,.195,math.radians(28))
build("long",.56,.115,math.radians(30))
