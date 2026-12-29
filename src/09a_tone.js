/* ===================== one picture curve for PC and phone =====================
   Recipe learned from Projet Obélisque (github.com/guillim/projet-obelisque, MIT, © 2026 Guillim and the
   Projet Obélisque contributors): the Khronos neutral curve keeps the paint colours, then contrast is added by ONE
   factor taken from the luminance (hues do not move, blacks have a toe so faces in the shade stay readable), then
   cool shadows and barely warm lights. It is part of every material, so phones get it without an extra pass.
   Towards night and indoors the exposure is higher and the contrast fades out by itself. */
const TONE_GLSL=`
vec3 tuhNeutral(vec3 c){ float x=min(c.r,min(c.g,c.b)); c-=x<0.08?x-6.25*x*x:0.04; float p=max(c.r,max(c.g,c.b)); if(p<0.76) return c; float d=0.24, np=1.0-d*d/(p+d-0.76); c*=np/p; float g=1.0-1.0/(0.15*(p-np)+1.0); return mix(c,vec3(np),g); }
vec3 tuhTone(vec3 col,float expo){ float day=1.0-smoothstep(1.12,1.6,expo); vec3 c=max(tuhNeutral(max(col,vec3(0.0))*expo*mix(0.95,1.0,day)),vec3(0.0));
  /* foliage and lawns: calmer, more olive than the raw paint */ float g=clamp((c.g-max(c.r,c.b))*5.0,0.0,1.0); float l0=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(c,mix(vec3(l0),c,0.74)*vec3(1.08,0.96,0.86),g*0.9);
  float l=dot(c,vec3(0.3,0.59,0.11)), q=max(1.0-l/0.3,0.0); float f=mix(1.0,sqrt(l+0.34*q*q)*1.16,0.7+0.3*day); float t=clamp(l*f*2.5,0.0,1.0);
  return clamp(c*f*mix(vec3(1.0),mix(vec3(0.94,0.985,1.08),vec3(1.015,1.0,0.965),t),0.35+0.65*day),0.0,1.0); }
`;
{ const k='vec3 CustomToneMapping( vec3 color ) { return color; }', C=THREE.ShaderChunk; if(C.tonemapping_pars_fragment.includes(k)) C.tonemapping_pars_fragment=C.tonemapping_pars_fragment.replace(k,TONE_GLSL+'\nvec3 CustomToneMapping( vec3 color ) { return tuhTone( color, toneMappingExposure ); }'); else console.warn('tone chunk changed'); }
