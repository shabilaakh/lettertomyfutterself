"""Turns the artwork inside kop-surat-final.docx into public/templates/letterhead.pdf (vector, one A4 page).
Needs lxml, Pillow and Playwright with Chrome. Run from the repo root: python3 docs/letterhead/build.py
Document viewers misplace this artwork, which is why the letter is a PDF."""
import re,base64,math,io,tempfile,zipfile
from PIL import Image
from playwright.sync_api import sync_playwright
from lxml import etree
T0=tempfile.mkdtemp();zipfile.ZipFile('docs/letterhead/kop-surat-final.docx').extractall(T0);B=T0+'/word/'
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing','a':'http://schemas.openxmlformats.org/drawingml/2006/main','wps':'http://schemas.microsoft.com/office/word/2010/wordprocessingShape','wpg':'http://schemas.microsoft.com/office/word/2010/wordprocessingGroup','mc':'http://schemas.openxmlformats.org/markup-compatibility/2006','pic':'http://schemas.openxmlformats.org/drawingml/2006/picture','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
t=etree.parse(B+'header1.xml'); q=lambda e,p:e.xpath(p,namespaces=N); L=lambda e:etree.QName(e).localname
PT=12700 # EMU per point: Chrome loses gradient precision in EMU-sized units
W,H=11906/20,16838/20
defs=[];out=[];kinds={}
def col(c):
    o=1
    a=q(c,'a:alpha/@val'); 
    if a:o=int(a[0])/1e5
    extra=[L(x) for x in c if L(x)!='alpha']
    if extra: kinds.setdefault('colormods',set()).update(extra)
    return '#'+c.get('val'),o
def paint(sp,node):
    for c in node:
        k=L(c)
        if k=='noFill':return 'none',1
        if k=='solidFill':
            return col(c[0])
        if k=='gradFill':
            i=f'g{len(defs)}'; lin=q(c,'a:lin'); ang=int(lin[0].get('ang'))/60000 if lin else 0
            r=math.radians(ang);dx,dy=math.cos(r)/2,math.sin(r)/2
            st=''.join('<stop offset="%s" stop-color="%s" stop-opacity="%s"/>'%((int(g.get('pos'))/1e5,)+col(g[0])) for g in q(c,'a:gsLst/a:gs'))
            defs.append(f'<linearGradient id="{i}" x1="{.5-dx}" y1="{.5-dy}" x2="{.5+dx}" y2="{.5+dy}">{st}</linearGradient>'); return f'url(#{i})',1
        if k=='blipFill': kinds['blip']=1
    return None,1
def xf(x):
    o,e=q(x,'a:off')[0],q(x,'a:ext')[0]
    return int(o.get('x'))/PT,int(o.get('y'))/PT,int(e.get('cx'))/PT,int(e.get('cy'))/PT,int(x.get('rot',0))/60000,x.get('flipH')=='1',x.get('flipV')=='1'
def tr(x,y,w,h,rot,fh,fv):
    s=''
    if rot: s+=f'rotate({rot} {x+w/2} {y+h/2}) '
    if fh or fv: s+=f'translate({x+w/2} {y+h/2}) scale({-1 if fh else 1} {-1 if fv else 1}) translate({-(x+w/2)} {-(y+h/2)})'
    return s
def shape(e):
    sp=q(e,'wps:spPr|pic:spPr')[0]; x,y,w,h,rot,fh,fv=xf(q(sp,'a:xfrm')[0]); T=tr(x,y,w,h,rot,fh,fv)
    if L(e)=='pic':
        kinds['pic']=kinds.get('pic',0)+1
        sr=q(e,'pic:blipFill/a:srcRect')[0]
        rid=q(e,'pic:blipFill/a:blip/@r:embed')[0]
        am=q(e,'pic:blipFill/a:blip/*')
        f={'rId1':'image3.png','rId2':'image1.png'}[rid]
        l,tp,r,b=[int(sr.get(k,0))/1e5 for k in 'ltrb']
        iw=w/(1-l-r);ih=h/(1-tp-b)
        op=[int(z.get('amt'))/1e5 for z in am if L(z)=='alphaModFix']
        defs.append(f'<clipPath id="c{len(defs)}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath>')
        cid=len(defs)-1
        return f'<g transform="{T}" clip-path="url(#c{cid})" opacity="{op[0] if op else 1}"><image x="{x-l*iw}" y="{y-tp*ih}" width="{iw}" height="{ih}" preserveAspectRatio="none" href="IMG:{f}"/></g>'
    fill,fo=paint(sp,[c for c in sp]);     ln=q(sp,'a:ln'); st,so,sw=None,1,0
    if ln:
        st,so=paint(sp,ln[0]); sw=int(ln[0].get('w',9525))/PT
    at=f'fill="{fill or "none"}" fill-opacity="{fo}"'
    if st and st!='none': at+=f' stroke="{st}" stroke-opacity="{so}" stroke-width="{sw}" vector-effect="none"'
    cg=q(sp,'a:custGeom')
    if not cg:
        p=q(sp,'a:prstGeom/@prst')[0]; kinds[p]=kinds.get(p,0)+1
        if p=='ellipse': return f'<ellipse transform="{T}" cx="{x+w/2}" cy="{y+h/2}" rx="{w/2}" ry="{h/2}" {at}/>'
        rr=''
        if p=='roundRect':
            g=q(sp,'a:prstGeom/a:avLst/a:gd/@fmla'); v=int(g[0].split()[1])/1e5 if g else .16667; rr=f' rx="{min(w,h)*v}"'
        return f'<rect transform="{T}" x="{x}" y="{y}" width="{w}" height="{h}"{rr} {at}/>'
    s=''
    for P in q(cg[0],'a:pathLst/a:path'):
        pw=float(P.get('w',w) or w);ph=float(P.get('h',h) or h);sx=w/pw if pw else 1;sy=h/ph if ph else 1
        for c in P:
            pts=[(x+float(z.get('x'))*sx,y+float(z.get('y'))*sy) for z in q(c,'a:pt')]
            k=L(c); kinds[k]=kinds.get(k,0)+1
            s+={'moveTo':'M','lnTo':'L','cubicBezTo':'C','quadBezTo':'Q','close':'Z'}[k]+' '.join(f'{a:.3f} {b:.3f}' for a,b in pts)
    return f'<path transform="{T}" d="{s}" fill-rule="nonzero" {at}/>'
def node(e):
    k=L(e)
    if k in('wsp','pic'):return shape(e)
    if k in('wgp','grpSp'):
        g=q(e,'wpg:grpSpPr')[0]; X=q(g,'a:xfrm')
        T=''
        if X:
            X=X[0];x,y,w,h,rot,fh,fv=xf(X);co,ce=q(X,'a:chOff')[0],q(X,'a:chExt')[0];cw,ch=int(ce.get('cx'))/PT or 1,int(ce.get('cy'))/PT or 1
            T=tr(x,y,w,h,rot,fh,fv)+f' translate({x} {y}) scale({w/cw} {h/ch}) translate({-int(co.get("x"))/PT} {-int(co.get("y"))/PT})'
        return f'<g transform="{T}">'+''.join(filter(None,(node(c) for c in e)))+'</g>'
for a in q(t,'//wp:anchor[not(ancestor::mc:Fallback)]'):
    H_=q(a,'wp:positionH')[0];V_=q(a,'wp:positionV')[0]
    px,py=int(H_[0].text)/PT+(1361/20 if H_.get('relativeFrom')=='column' else 0),int(V_[0].text)/PT+(227/20 if V_.get('relativeFrom')=='paragraph' else 0);ex=q(a,'wp:extent')[0];cx,cy=int(ex.get('cx'))/PT,int(ex.get('cy'))/PT
    root=q(a,'a:graphic/a:graphicData/*')[0]
    X=q(root,'(wpg:grpSpPr|wps:spPr|pic:spPr)/a:xfrm')[0];x,y,w,h,*_=xf(X)
    PIC=L(root)=='pic'
    if L(root)=='wsp' or abs(cx-w-3.75)<.01: px+=1.875;py+=1.875;cx-=3.75;cy-=3.75
    if H_.get('relativeFrom')=='column': py=-2.2
    body=node(root)
    s=f'<g transform="translate({px} {py}) scale({cx/w} {cy/h}) translate({-x} {-y})">{body}</g>'
    out.append((1 if PIC else 0,s))
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="210mm" height="297mm" preserveAspectRatio="none"><defs>{"".join(defs)}</defs>'+''.join(s for _,s in sorted(out,key=lambda z:z[0]))+'</svg>'
def logo(m):
    im=Image.open(B+'media/'+m[1]);im.thumbnail((1000,1000),Image.LANCZOS);b=io.BytesIO();im.save(b,'PNG',optimize=True)
    return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()+'"'
svg=re.sub(r'IMG:(\S+?)"',logo,svg)
b64=lambda f:base64.b64encode(open(B+'fonts/'+f,'rb').read()).decode()
rows=[('TELEPON / WA','+62 851-2637-5583'),('EMAIL','relaxbaitullah@gmail.com'),('ALAMAT KANTOR','Jl. Duta Bumi Raya O5, Blok D9, RT 008/RW 009, Pejuang, Medan Satria, Kota Bekasi, Jawa Barat 17131')]
foot=''.join(f'<b>{a}</b><span>{c}</span>' for a,c in rows)
html=f"""<style>@font-face{{font-family:H;src:url(data:font/ttf;base64,{b64('HankenGrotesk-regular.ttf')})}}@font-face{{font-family:H;font-weight:700;src:url(data:font/ttf;base64,{b64('HankenGrotesk-bold.ttf')})}}
@page{{size:210mm 297mm;margin:0}}body{{margin:0;position:relative;width:210mm;height:296.9mm;overflow:hidden}}svg{{display:block;position:absolute;inset:0}}
footer{{position:absolute;left:68pt;bottom:10pt;font-family:H;color:#fff}}b,span{{display:block}}b{{font-size:4.5pt;line-height:6.2pt;color:#f1d9a7}}span{{font-size:6pt;line-height:8.2pt}}</style>{svg}<footer>{foot}</footer>"""
with sync_playwright() as p:
    g=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']).new_page();g.set_content(html);g.wait_for_timeout(500)
    g.pdf(path='public/templates/letterhead.pdf',prefer_css_page_size=True,print_background=True)
