// One full-screen shader. Everything is a field of stripes: a figure is only a shift of phase.
const vert = `#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`;
const frag = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D A,B,M,E;uniform vec4 cA,cB,em;uniform vec2 R,ptr;uniform vec3 paper;
uniform vec4 hit;uniform float T,kind,n,emP,txP,duty,win,rot,k,lens,dim;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 ph(sampler2D t,vec4 c,vec2 p){return texture(t,clamp(c.xy+(p-.5)*2.*c.zw,.001,.999)).rgb;}
float poly(vec2 q,vec2 a,vec2 b,vec2 c,vec2 d,float s){vec2 P[5]=vec2[5](a,b,c,d,a);float m=1.;for(int i=0;i<4;i++){vec2 e=normalize(P[i+1]-P[i]);m*=smoothstep(-s,s,e.x*(q.y-P[i].y)-e.y*(q.x-P[i].x));}return m;}
void main(){
  vec2 p=v;float s=R.x/R.y;vec2 P=vec2(p.x*s,p.y);vec3 c;const vec3 ink=vec3(.078,.078,.129);
  if(kind<.5){ // stripes. The mark and the words have no outline, only another phase
    vec2 q=(P-em.xy)/em.z;float cr=cos(rot),sr=sin(rot);q=mat2(cr,sr,-sr,cr)*q+.5;vec2 e=vec2(0.);
    if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.))))e=texture(E,q).rg;
    vec2 t=texture(M,p).rg;
    float f=max(e.r*emP,t.r*txP),bump=e.g*emP+t.g*txP*.6;
    vec2 d=P-vec2(ptr.x*s,ptr.y);float g=exp(-dot(d,d)*26.)*lens;
    vec2 hd=P-vec2(hit.x*s,hit.y);float hr=length(hd),wv=hit.w*exp(-pow((hr-hit.z)*7.,2.))*sin((hr-hit.z)*46.);
    float y=p.y-wv*.06+.010*sin(P.x*3.1+T*.35)+.006*sin(P.x*7.3-T*.5+p.y*4.)-bump*.020-g*.045*sin(length(d)*34.-T*3.);
    float u=y*n+T*.10;float w=fwidth(u);u+=f*.5;
    float du=mix(duty,mix(duty,1.,.44),f);du=mix(du,1.04,win);
    float a=abs(fract(u)-.5)*2.;float on=1.-smoothstep(du-w,du+w,a);
    vec3 im=win>0.?ph(A,cA,p)*dim:ink;
    c=mix(paper,mix(ink,im,smoothstep(0.,.55,win)),on);
  }else if(kind<1.5){ // a barrier grid: two photographs share the wall, the grille decides which one you see
    float x=p.x*n,i=floor(x),f=fract(x),l=clamp(k*1.9-(i+.5)/n*.9,0.,1.);l=l*l*(3.-2.*l);
    float w=fwidth(x);vec3 a=ph(A,cA,p+vec2(-l*.55/n,0.)),b=ph(B,cB,p+vec2((1.-l)*.55/n,0.));
    float m=1.-smoothstep(l-w,l+w,f);if(l<=0.)m=0.;if(l>=1.)m=1.;
    c=mix(a*(1.-l*.35),b,m);float edge=smoothstep(.09,.0,abs(f-l))*step(.001,l)*step(l,.999);c=mix(c,paper,edge);
  }else if(kind<2.5){ // slats out of step, then in step
    float x=p.x*n,i=floor(x),am=clamp(1.-k+lens*.4*exp(-pow((i+.5)/n-ptr.x,2.)*60.),0.,1.);float off=(sin(i*.62+k*5.)*.62+sin(i*1.37-1.)*.2)*am;float y=p.y-off;
    float w=1.5/R.y,ins=smoothstep(-w,w,y)*smoothstep(-w,w,1.-y);
    c=mix(paper,ph(A,cA,vec2(p.x,y))*(1.-.25*am*fract(x)),ins);
  }else if(kind>4.5){ // a photograph with the mark standing in it as cut glass: another photograph is inside
    vec2 hd=P-vec2(hit.x*s,hit.y);float hr=length(hd),wv=hit.w*exp(-pow((hr-hit.z)*6.,2.))*sin((hr-hit.z)*40.);
    vec2 d=P-vec2(ptr.x*s,ptr.y);float g=exp(-dot(d,d)*22.)*lens,st=floor(p.y*n),od=mod(st,2.)*2.-1.;
    vec2 sh=hd/(hr+.001)*wv*.05+vec2(od*(g*.022+wv*.02),0.);vec2 pb=p+sh;
    vec2 q=(P+sh*.6-em.xy)/em.z;float cr=cos(rot),sr=sin(rot);q=mat2(cr,sr,-sr,cr)*q+.5;vec2 e=vec2(0.),gr=vec2(0.);
    if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){e=texture(E,q).rg;const float t=.006;gr=vec2(texture(E,q+vec2(t,0.)).g-texture(E,q-vec2(t,0.)).g,texture(E,q+vec2(0.,t)).g-texture(E,q-vec2(0.,t)).g);gr=mat2(cr,-sr,sr,cr)*gr;}
    float in_=max(smoothstep(.35,.65,e.r)*emP,win),gs=1.-win;gr*=gs*emP;
    vec3 a=ph(A,cA,pb)*dim;float glow=e.g*(1.-e.r)*emP*gs;a=a*(1.-glow*.35)+paper*glow*.22;
    vec2 rf=gr*.32+vec2(od*.006*gs,0.);vec3 b=vec3(ph(B,cB,pb+rf*1.12).r,ph(B,cB,pb+rf).g,ph(B,cB,pb+rf*.88).b);
    float u=abs(fract(p.y*n+T*.1)-.5)*2.,w=fwidth(p.y*n)*2.,rim=clamp(length(gr)*5.,0.,1.);
    float li=(1.-smoothstep(rim*.62-w,rim*.62+w,u))*step(.02,rim);b=mix(b*(1.+.18*gs),paper,li);
    b+=max(0.,dot(gr,vec2(-.6,-.8)))*2.4;c=mix(a,b,in_);
    float u2=abs(fract(p.y*n*.5+sin(P.x*3.+T)*.05)-.5)*2.;c=mix(c,paper,(1.-smoothstep(txP-w,txP+w,u2))*step(.001,txP)); // the stripes it is born from
  }else if(kind>3.5){ // the hall in rings, each one late by a little more, then a tunnel, then paper
    vec2 C=vec2(.5*s,.47),d=P-C;float r=length(d),an=atan(d.y,d.x);float tw=smoothstep(.0,.62,k),tn=smoothstep(.34,.66,k),out_=smoothstep(.78,1.,k);
    float lr=log(r+.02)*n*.42-tn*k*9.-T*.12*tn;float rr=mix(r*n,lr,tn);float i=floor(rr),f=fract(rr);
    float turn=tw*(sin(i*.55)*1.5+i*.10)*(1.-out_*.4);float cs=cos(turn),sn=sin(turn);vec2 z=mat2(cs,sn,-sn,cs)*d*(1.-.25*tw);
    vec2 mq=cA.xy+(vec2((z.x+C.x)/s,z.y+C.y)-.5)*2.*cA.zw;vec3 im=texture(A,1.-abs(1.-mod(mq,2.))).rgb;
    float w2=fwidth(rr)+.001;
    float saw=sin(an*6.+rr*3.14159+sin(rr*.8)*.9);float fw=fwidth(saw)+.02;float on=smoothstep(-fw,fw,saw);
    vec2 tq=vec2(an/3.14159*2.,lr*.32);vec3 wall=texture(B,1.-abs(1.-mod(tq,2.))).rgb*1.25;vec3 op=mix(paper,wall,on);
    float gap=smoothstep(0.,.03,tw)*(1.-smoothstep(.04*tw,.04*tw+w2,min(f,1.-f)));im=mix(im,paper,gap);
    c=mix(im,op,smoothstep(.0,.12,tn*1.5-r*.5+(h1(vec2(i,3.))-.5)*.5*(1.-tn)));
    float hole=out_*out_*1.5;c=mix(c,vec3(.957,.949,.925),smoothstep(-.004,.004,hole+sin(an*6.+T+k*14.)*.05*out_*(1.-out_)*4.-r)*step(.001,out_));
  }else{ // the billboard before and after the lamps come on
    vec2 q=cA.xy+(p-.5)*2.*cA.zw;vec3 a=texture(A,clamp(q,.001,.999)).rgb;
    float bd=poly(q,vec2(.148,.198),vec2(.862,.330),vec2(.862,.733),vec2(.142,.703),.004);
    float gl=poly(q,vec2(.10,.13),vec2(.90,.28),vec2(.90,.80),vec2(.10,.76),.09);
    float l1=smoothstep(.18,.2,k)-smoothstep(.22,.23,k)+smoothstep(.27,.28,k)-.7*smoothstep(.3,.31,k)+.7*smoothstep(.36,.42,k);
    float l2=smoothstep(.45,.7,k);float g=dot(a,vec3(.3,.6,.1));
    vec3 night=mix(vec3(g),a,.35)*vec3(.16,.19,.30);
    c=mix(night+a*gl*l1*.25,a,l2);c=mix(c,mix(vec3(.02,.02,.045)+g*.05,a*1.06,l1),bd);
  }
  c+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.016*(kind<.5?win:1.);o=vec4(c,1.);}`;
export function field(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vert)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const loc = {}, U = n => loc[n] ??= gl.getUniformLocation(pr, n), tex = {}; ['A', 'B', 'M', 'E'].forEach((n, i) => gl.uniform1i(U(n), i));
  const put = (name, im) => { const t = tex[name]?.t || gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); tex[name] = { t, r: im.width / im.height } };
  const load = (name, src) => new Promise((ok, no) => { const im = new Image(); im.onload = async () => { try { await im.decode() } catch {} try { put(name, im); ok() } catch (e) { no(e) } }; im.onerror = no; im.src = (window.PIX || {})[src] || src });
  const bind = (u, n) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, tex[n]?.t || null) };
  const cam = (n, [x, y, z]) => { const s = canvas.width / canvas.height, i = tex[n]?.r || 1.79, hx = .5 * Math.min(1, s / i) / z, hy = .5 * Math.min(1, i / s) / z, c = (v, h) => Math.min(1 - h, Math.max(h, v)); return [c(x, hx), c(y, hy), hx, hy] };
  const zero = { kind: 0, n: 46, emP: 0, txP: 0, duty: .5, win: 0, rot: 0, k: 0, lens: 0, dim: 1 };
  return { load, put, tex, cam, size(w, h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(U('R'), w, h) },
    draw(s, T) { bind(0, s.a); bind(1, s.b || s.a); bind(2, 'mark'); bind(3, 'mark'); gl.uniform4fv(U('cA'), cam(s.a, s.ca || [.5, .5, 1])); gl.uniform4fv(U('cB'), cam(s.b || s.a, s.cb || s.ca || [.5, .5, 1])); gl.uniform4fv(U('em'), s.em || [0, 0, 1, 0]); gl.uniform2fv(U('ptr'), s.ptr || [.5, .5]); gl.uniform4fv(U('hit'), s.hit || [0, 0, 0, 0]); gl.uniform3fv(U('paper'), s.paper || [.835, .969, .216]); gl.uniform1f(U('T'), T); for (const q in zero) gl.uniform1f(U(q), s[q] ?? zero[q]); gl.drawArrays(gl.TRIANGLES, 0, 3) } };
}
