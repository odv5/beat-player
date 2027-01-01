import geometry from "./mesh";
import plate from "./plate.webp";

export const home=.14;
const incline=Math.atan(.45);
const elevation=Math.atan(.91/Math.hypot(1,.225));
const a=Math.cos(incline), b=Math.sin(incline);
const e=Math.sin(elevation), f=Math.cos(elevation);

export function camera(yaw:number,fixed=false) {
  const c=Math.cos(yaw),s=Math.sin(yaw);

  // Orthonormal basis shared by the renderer and DOM hit targets.
  const u=[c,s,0] as const,v=[-s*e,c*e,f] as const,w=[s*f,-c*f,e] as const;
  const height=Math.max(...[0,320].flatMap(x=>[[0,0],[185,0],[160,72],[146,84]].map(([y,z])=>Math.abs((x-160)*v[0]+(y!-76)*v[1]+(z!-38)*v[2]))));
  const scale=fixed?398:Math.max(398,(height+10)/.3,(160*Math.abs(c)+109*Math.abs(s)+12)*2);
  const d=1000/scale;
  const matrix=[c*d,-v[0]*d,-s*a*d,(v[1]*a+f*b)*d] as const;
  function at(x:number,y:number,z=0) {
    const X=x-160,Y=y*a-z*b-76,Z=y*b+z*a-38;
    return {left:(500+d*(c*X+s*Y))/10+"%",top:(300-d*(v[0]*X+v[1]*Y+f*Z))/6+"%"};
  }
  const [A,B,C,D]=matrix;
  const determinant=A*D-B*C;
  function local(x:number,y:number){
    return [(D*x-C*y)/determinant,(A*y-B*x)/determinant] as const;
  }
  const shadow=[[0,0],[320,0],[320,185],[0,185]].map(([x,y])=>{
    const X=x!-160,Y=y!-76;
    return [500+d*(X*c+Y*s),300-d*(X*v[0]+Y*v[1]-38*f)].join(",");
  }).join(" ");
  return {u,v,w,scale,at,local,shadow,transform:"matrix("+matrix.map(n=>n*.398).join(",")+",0,0)"};
}
export type View=ReturnType<typeof camera>;

const vs=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in float kind;
uniform vec3 u,v,w;
uniform float span, offset, pressed, second;
out vec3 point,N;
flat out int id;
void main(){
 vec3 p=pos/96.;
 id=int(kind);
 int i=gl_InstanceID;
 vec3 up=normalize(vec3(0.,1.,.45));
 if(id==10){p+=vec3(float(i%8)*16.2,0,0)-float(i/8)*16.*up;id+=i;}
 if(id==26){p-=float(i)*8.*up;id+=i;}
 if(id==34){p+=vec3(33.*second,0,0)+offset*up;id+=int(second);}
 if(abs(float(id)-pressed)<.1)p-=vec3(0.,-up.z,up.y)*1.22;
 point=p;N=normal;
 p-=vec3(160.,76.,38.);
 gl_Position=vec4(dot(p,u)*2./span,dot(p,v)*2./(span*.6),-dot(p,w)/400.,1.);
}`;
const fs=`#version 300 es
precision highp float;
in vec3 point,N;
flat in int id;
uniform vec3 u,v,w;
uniform sampler2D panel;
uniform float volume,activeKey,activeCue,hovered,progress,brightness;
out vec4 color;
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))))-.5;}
float soft(vec2 p,float r) {return 1.-smoothstep(r*.5,r*1.65,length(p));}
void main(){
 vec3 n=normalize(N);
 vec3 up=normalize(vec3(0,1,.45)),face=vec3(0.,-up.z,up.y);
 vec2 uv=vec2(point.x,dot(point,up));
 vec3 camN=vec3(dot(n,u),dot(n,v),dot(n,w));
 float keyLight=dot(camN,normalize(vec3(-.65,.73,.58)));
 float m=.468+.23*keyLight+.09*camN.z+.076*(point.z/72.);
 float grain=.047*noise(gl_FragCoord.xy);
 float spec=pow(max(0.,dot(camN,normalize(vec3(-.36,.38,.87)))),15.);
 // Staggered acoustic perforations follow the two sloping side panels.
 if(id==0 && abs(n.x)>.99){
   const float slope=25./72.;
   const float pitch=(171.-8.*slope-40.)/42.;
   const float rise=2.*pitch/(1./.45+slope);
   float row=round((point.z-8.)/rise);
   float z=8.+row*rise;
   float endY=171.-slope*z;
   float col=round((endY-point.y)/pitch);
   vec2 ctr=vec2(endY-col*pitch,z);
   if(row>=0. && row<=21. && col>=0. && col<=42.-2.*row){
     vec2 rel=point.yz-ctr;
     float r=length(rel),aa=clamp(fwidth(r)*.5,.05,.48);
     float lip=m*.68+.20*rel.y;
     m=mix(mix(.068,lip,smoothstep(.72-aa,.72+aa,r)),m,smoothstep(.99-aa,.99+aa,r));
   }
 }
 if(id==1||id==2||id==4)m=.085+.06*keyLight;
 if(id==3) {
   m=texture(panel,vec2(uv.x/320.,1.-uv.y/175.4537)).r;
   float bevel=1.-clamp(dot(n,face),0.,1.);
   m=m*(.952+.045*keyLight)+bevel*(.28*keyLight-.2);
   for(int j=0;j<2;j++){
     vec2 q=uv-vec2(261.+33.*float(j),51.+30.*(j==0?progress:brightness));
     m*=1.-.38*soft(q+vec2(-1.,1.7),7.);
   }
   vec2 a=uv-vec2(46.,27.5);
   a-=clamp(round(a/vec2(16.2,16.)),vec2(0,-1),vec2(7,0))*vec2(16.2,16.);
   m*=1.-.38*soft(a+vec2(-.85,1.35),4.65);
   vec2 local=uv-vec2(278.5,129.);
   m*=1.-.24*soft(local-vec2(2.,-4.),23.);
   m*=1.-.11*soft(local-vec2(8.,-6.),25.);
   grain*=.36;
   if(uv.y<.9) m=mix(.64+.045*keyLight,m,smoothstep(.04,.9,uv.y));
 
 }
 if(id==5||id==6||id>=10){
   m=.483+.19*keyLight+.105*camN.z+.115*spec;
   if(id==6)m=.49+.26*keyLight+.24*spec;
   if(id==5&&dot(n,face)>.96){
     vec2 p=uv-vec2(278.5,129.);
     float r=length(p);
     float theta=atan(p.x,p.y);
     float angle=theta+atan(u.y,u.x)*.83;
     m=.647+.116*cos(angle*2.+.42)+.043*cos(angle*4.-.5)+.006*sin(r*11.);
     float tick=abs(atan(sin(theta-volume),cos(theta-volume)))*r;
     if(r>13.8&&r<24.2)m=mix(.065,m,smoothstep(.22,.65,tick));
   }
   grain*=.39;
   if(id>=10){
     // Bead-blasted aluminium. Broad softbox reflection and fine, fixed grain.
     float front=dot(n,face);
     float yaw=atan(u.y,u.x);
     vec2 q;
     if(id<34){
       int k=id<26?id-10:id-26;
       vec2 center=id<26 ? vec2(46.+16.2*float(k%8),27.5-16.*float(k/8))
                         : vec2(15.,162.-8.*float(k));
       q=(uv-center)/(id<26?4.5:1.86);
     }else{
       q=(uv-vec2(id==34?261.:294.,51.+30.*(id==34?progress:brightness)))/vec2(5.2,6.);
     }
     vec2 axis=vec2(-.65*cos(yaw)-.76*sin(yaw),.76*cos(yaw)-.65*sin(yaw));
     float light=dot(q,axis);
     float cap=.64+.087*light+.052*keyLight+.052*cos(2.*yaw+light*1.5-.85);
     float edge=.365+.23*keyLight+.14*camN.z+.24*sqrt(spec);
     m=mix(edge,cap,smoothstep(.78,.995,front));
     m+=.145*exp(-pow(abs(front-.85)*6.,2.));
     grain=.067*noise(floor(q*51.))+.021*noise(gl_FragCoord.xy);
   }
   if(abs(float(id)-activeKey)<.1||abs(float(id)-activeCue)<.1)m+=.094;
   if(abs(float(id)-hovered)<.1)m+=.115;
 }
 color=vec4(vec3(m+grain),1.);
}`;

export type MachineState={view:View;volume:number;ratio:number;brightness:number;activeKey:number;activeCue:number;pressed:number;hovered:number};
async function unpack(){
 const input=Uint8Array.from(atob(geometry),c=>c.charCodeAt(0));
 const stream=new Blob([input]).stream().pipeThrough(new DecompressionStream("gzip"));
 return new Response(stream).arrayBuffer();
}
export async function renderer(canvas:HTMLCanvasElement,signal:AbortSignal) {
 const image=new Image();image.src=plate;
 const [bytes]=await Promise.all([unpack(),image.decode()]);
 if(signal.aborted)return;
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true});
 if(!gl)throw Error("WebGL2 unavailable");
 const program=gl.createProgram()!;
 for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]] as const){
   const shader=gl.createShader(type)!;gl.shaderSource(shader,source);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'compile');
   gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'link');
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const n=new DataView(bytes).getUint32(0,true);
 const verts=new Uint8Array(bytes,4,n*10);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
 for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);
 gl.vertexAttribPointer(0,3,gl.SHORT,false,10,0);
 gl.vertexAttribPointer(1,3,gl.BYTE,true,10,6);
 gl.vertexAttribPointer(2,1,gl.UNSIGNED_BYTE,false,10,9);
 const faces=new DataView(bytes,4+n*10),indices:number[]=[];
 const groups=new Map<number,number[]>();
 for(let j=0;j<faces.byteLength;j+=4){
   const index=faces.getUint32(j,true),part=verts[index*10+9]!;
   const k=part>=10?part:0;
   if(!groups.has(k))groups.set(k,[]);
   groups.get(k)!.push(index);
 }
 const ranges=Array.from(groups,([part,list])=>{
   const start=indices.length;
   for(const i of list)indices.push(i);
   return {part,start,count:list.length};
 });
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.generateMipmap(gl.TEXTURE_2D);
 const loc=(s:string)=>gl.getUniformLocation(program,s);
 const uniform=(s:string,n:number)=>gl.uniform1f(loc(s),n);
 const draw=(state:MachineState)=>{
   const {view,volume,ratio,brightness,activeKey,activeCue,pressed,hovered}=state;
   const width=Math.round(canvas.clientWidth*Math.min(2.5,Math.max(1.7,devicePixelRatio)));
   if(width<1)return;
   if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*.6)}
   gl.viewport(0,0,width,canvas.height);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   for(const key of ['u','v','w'] as const)gl.uniform3f(loc(key),view[key][0],view[key][1],view[key][2]);
   uniform('span',view.scale);uniform('volume',(volume-.5)*280*Math.PI/180);
   uniform('activeKey',activeKey);uniform('activeCue',activeCue);uniform('hovered',hovered);
   uniform('pressed',pressed);uniform('progress',ratio);uniform('brightness',brightness);
   for(const {part,start,count} of ranges){
     const instances=part===10?16:part===26?8:1;
     if(part===34){uniform('second',0);uniform('offset',(ratio-.5)*30);}
     gl.drawElementsInstanced(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,start*2,instances);
     if(part===34){
       uniform('second',1);uniform('offset',(brightness-.5)*30);
       gl.drawElementsInstanced(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,start*2,1);
     }
   }
 };
 signal.addEventListener("abort",()=>{
   gl.deleteTexture(texture);gl.deleteBuffer(buf);gl.deleteBuffer(ib);gl.deleteProgram(program);
 });
 return draw;
}
