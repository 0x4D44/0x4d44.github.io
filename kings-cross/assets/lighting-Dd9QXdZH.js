import{$ as e,$n as t,$r as n,$t as r,At as i,Br as a,Bt as o,Dr as s,Er as c,Et as l,Fr as u,Gr as d,Hr as f,Ht as p,Ir as m,J as h,Jr as g,Jt as _,K as v,Kr as y,Lr as b,Nr as x,Nt as S,Or as C,Pr as w,Qn as T,Qr as E,Qt as D,Rr as O,St as ee,T as te,Tt as ne,Ur as k,Ut as re,Vr as ie,Vt as A,W as j,Wr as M,Xr as ae,Xt as oe,Y as se,Yr as ce,Yt as N,Z as le,Zn as P,Zr as F,Zt as ue,an as de,ar as fe,at as pe,b as I,bn as me,ct as he,dn as L,dr as ge,dt as _e,ei as ve,en as ye,et as R,ft as z,gn as be,gt as xe,ht as Se,in as Ce,ir as we,it as Te,jr as Ee,kr as De,l as Oe,ln as ke,lt as Ae,mn as je,nn as Me,nr as Ne,pr as Pe,q as Fe,qr as Ie,qt as B,rn as Le,rr as Re,rt as V,sn as ze,st as H,tt as U,un as Be,ur as Ve,ut as W,vr as He,vt as G,w as K,wr as Ue,xn as We,xt as Ge,yt as Ke,zr as qe,zt as Je}from"./station-BJ8XDFcD.js";import{a as Ye,ct as Xe,i as Ze,u as Qe}from"./train-BXOT2HLw.js";function $e(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function et(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var q={alphahash_fragment:`#ifdef USE_ALPHAHASH
if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
const float ALPHA_HASH_SCALE = 0.05;
float hash2D( vec2 value ) {
return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
}
float hash3D( vec3 value ) {
return hash2D( vec2( hash2D( value.xy ), value.z ) );
}
float getAlphaHashThreshold( vec3 position ) {
float maxDeriv = max(
length( dFdx( position.xyz ) ),
length( dFdy( position.xyz ) )
);
float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
vec2 pixScales = vec2(
exp2( floor( log2( pixScale ) ) ),
exp2( ceil( log2( pixScale ) ) )
);
vec2 alpha = vec2(
hash3D( floor( pixScales.x * position.xyz ) ),
hash3D( floor( pixScales.y * position.xyz ) )
);
float lerpFactor = fract( log2( pixScale ) );
float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
float a = min( lerpFactor, 1.0 - lerpFactor );
vec3 cases = vec3(
x * x / ( 2.0 * a * ( 1.0 - a ) ),
( x - 0.5 * a ) / ( 1.0 - a ),
1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
);
float threshold = ( x < ( 1.0 - a ) )
? ( ( x < a ) ? cases.x : cases.y )
: cases.z;
return clamp( threshold , 1.0e-6, 1.0 );
}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
#ifdef ALPHA_TO_COVERAGE
diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
if ( diffuseColor.a == 0.0 ) discard;
#else
if ( diffuseColor.a < alphaTest ) discard;
#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
reflectedLight.indirectDiffuse *= ambientOcclusion;
#if defined( USE_CLEARCOAT )
clearcoatSpecularIndirect *= ambientOcclusion;
#endif
#if defined( USE_SHEEN )
sheenSpecularIndirect *= ambientOcclusion;
#endif
#if defined( USE_ENVMAP ) && defined( STANDARD )
float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
uniform sampler2D aoMap;
uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
#if ! defined( GL_ANGLE_multi_draw )
#define gl_DrawID _gl_DrawID
uniform int _gl_DrawID;
#endif
uniform highp sampler2D batchingTexture;
uniform highp usampler2D batchingIdTexture;
mat4 getBatchingMatrix( const in float i ) {
int size = textureSize( batchingTexture, 0 ).x;
int j = int( i ) * 4;
int x = j % size;
int y = j / size;
vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
return mat4( v1, v2, v3, v4 );
}
float getIndirectIndex( const in int i ) {
int size = textureSize( batchingIdTexture, 0 ).x;
int x = i % size;
int y = i / size;
return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
}
#endif
#ifdef USE_BATCHING_COLOR
uniform sampler2D batchingColorTexture;
vec4 getBatchingColor( const in float i ) {
int size = textureSize( batchingColorTexture, 0 ).x;
int j = int( i );
int x = j % size;
int y = j / size;
return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
}
#endif`,batching_vertex:`#ifdef USE_BATCHING
mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
vec3 halfDir = normalize( lightDir + viewDir );
float dotNH = saturate( dot( normal, halfDir ) );
float dotVH = saturate( dot( viewDir, halfDir ) );
vec3 F = F_Schlick( specularColor, 1.0, dotVH );
float G = G_BlinnPhong_Implicit( );
float D = D_BlinnPhong( shininess, dotNH );
return F * ( G * D );
} `,iridescence_fragment:`#ifdef USE_IRIDESCENCE
const mat3 XYZ_TO_REC709 = mat3(
3.2404542, -0.9692660, 0.0556434,
-1.5371385, 1.8760108, -0.2040259,
-0.4985314, 0.0415560, 1.0572252
);
vec3 Fresnel0ToIor( vec3 fresnel0 ) {
vec3 sqrtF0 = sqrt( fresnel0 );
return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
}
vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
}
float IorToFresnel0( float transmittedIor, float incidentIor ) {
return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
}
vec3 evalSensitivity( float OPD, vec3 shift ) {
float phase = 2.0 * PI * OPD * 1.0e-9;
vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
xyz /= 1.0685e-7;
vec3 rgb = XYZ_TO_REC709 * xyz;
return rgb;
}
vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
vec3 I;
float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
float cosTheta2Sq = 1.0 - sinTheta2Sq;
if ( cosTheta2Sq < 0.0 ) {
return vec3( 1.0 );
}
float cosTheta2 = sqrt( cosTheta2Sq );
float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
float R12 = F_Schlick( R0, 1.0, cosTheta1 );
float T121 = 1.0 - R12;
float phi12 = 0.0;
if ( iridescenceIOR < outsideIOR ) phi12 = PI;
float phi21 = PI - phi12;
vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) ); vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
vec3 phi23 = vec3( 0.0 );
if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
vec3 phi = vec3( phi21 ) + phi23;
vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
vec3 r123 = sqrt( R123 );
vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
vec3 C0 = R12 + Rs;
I = C0;
vec3 Cm = Rs - T121;
for ( int m = 1; m <= 2; ++ m ) {
Cm *= r123;
vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
I += Cm * Sm;
}
return max( I, vec3( 0.0 ) );
}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
uniform sampler2D bumpMap;
uniform float bumpScale;
vec2 dHdxy_fwd() {
vec2 dSTdx = dFdx( vBumpMapUv );
vec2 dSTdy = dFdy( vBumpMapUv );
float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
return vec2( dBx, dBy );
}
vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
vec3 vN = surf_norm;
vec3 R1 = cross( vSigmaY, vN );
vec3 R2 = cross( vN, vSigmaX );
float fDet = dot( vSigmaX, R1 ) * faceDirection;
vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
return normalize( abs( fDet ) * surf_norm - vGrad );
}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
vec4 plane;
#ifdef ALPHA_TO_COVERAGE
float distanceToPlane, distanceGradient;
float clipOpacity = 1.0;
#pragma unroll_loop_start
for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
plane = clippingPlanes[ i ];
distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
distanceGradient = fwidth( distanceToPlane ) / 2.0;
clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
if ( clipOpacity == 0.0 ) discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
float unionClipOpacity = 1.0;
#pragma unroll_loop_start
for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
plane = clippingPlanes[ i ];
distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
distanceGradient = fwidth( distanceToPlane ) / 2.0;
unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
}
#pragma unroll_loop_end
clipOpacity *= 1.0 - unionClipOpacity;
#endif
diffuseColor.a *= clipOpacity;
if ( diffuseColor.a == 0.0 ) discard;
#else
#pragma unroll_loop_start
for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
plane = clippingPlanes[ i ];
if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
bool clipped = true;
#pragma unroll_loop_start
for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
plane = clippingPlanes[ i ];
clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
}
#pragma unroll_loop_end
if ( clipped ) discard;
#endif
#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
vColor *= color;
#elif defined( USE_COLOR )
vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
const highp float a = 12.9898, b = 78.233, c = 43758.5453;
highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
float precisionSafeLength( vec3 v ) { return length( v ); }
#else
float precisionSafeLength( vec3 v ) {
float maxComponent = max3( abs( v ) );
return length( v / maxComponent ) * maxComponent;
}
#endif
struct IncidentLight {
vec3 color;
vec3 direction;
bool visible;
};
struct ReflectedLight {
vec3 directDiffuse;
vec3 directSpecular;
vec3 indirectDiffuse;
vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} `,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
mat3 bm = mat3( batchingMatrix );
transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
transformedNormal = bm * transformedNormal;
#ifdef USE_TANGENT
transformedTangent = bm * transformedTangent;
#endif
#endif
#ifdef USE_INSTANCING
mat3 im = mat3( instanceMatrix );
transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
transformedNormal = im * transformedNormal;
#ifdef USE_TANGENT
transformedTangent = im * transformedTangent;
#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
uniform sampler2D displacementMap;
uniform float displacementScale;
uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
emissiveColor = sRGBTransferEOTF( emissiveColor );
#endif
totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vec3 cameraToFrag;
if ( isOrthographic ) {
cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
} else {
cameraToFrag = normalize( vWorldPosition - cameraPosition );
}
vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
#ifdef ENVMAP_MODE_REFLECTION
vec3 reflectVec = reflect( cameraToFrag, worldNormal );
#else
vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
#endif
#else
vec3 reflectVec = vReflect;
#endif
#ifdef ENVMAP_TYPE_CUBE
vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
#ifdef ENVMAP_BLENDING_MULTIPLY
outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
#elif defined( ENVMAP_BLENDING_MIX )
outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
#elif defined( ENVMAP_BLENDING_ADD )
outgoingLight += envColor.xyz * specularStrength * reflectivity;
#endif
#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
uniform float envMapIntensity;
uniform mat3 envMapRotation;
uniform samplerCube envMap;
#ifdef ENVMAP_TYPE_PMREM
float roughnessToMip( const in float roughness ) {
float r = clamp( roughness, 0.0, 1.0 );
return ENVMAP_MAX_LOD * r * ( 2.0 - r );
}
#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
uniform float reflectivity;
#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS
varying vec3 vWorldPosition;
uniform float refractionRatio;
#else
varying vec3 vReflect;
#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS

varying vec3 vWorldPosition;
#else
varying vec3 vReflect;
uniform float refractionRatio;
#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
vec3 getIBLIrradiance( const in vec3 normal ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
return PI * envMapColor.rgb * envMapIntensity;
#else
return vec3( 0.0 );
#endif
}
vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 reflectVec = reflect( - viewDir, normal );
reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
return envMapColor.rgb * envMapIntensity;
#else
return vec3( 0.0 );
#endif
}
#ifdef USE_RETROREFLECTION
vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
return envMapColor.rgb * envMapIntensity;
#else
return vec3( 0.0 );
#endif
}
#endif
#ifdef USE_ANISOTROPY
vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 bentNormal = cross( bitangent, viewDir );
bentNormal = normalize( cross( bentNormal, bitangent ) );
bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
return getIBLRadiance( viewDir, bentNormal, roughness );
#else
return vec3( 0.0 );
#endif
}
#ifdef USE_RETROREFLECTION
vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
#ifdef ENVMAP_TYPE_PMREM
vec3 bentNormal = cross( bitangent, viewDir );
bentNormal = normalize( cross( bentNormal, bitangent ) );
bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
return getIBLRetroRadiance( viewDir, bentNormal, roughness );
#else
return vec3( 0.0 );
#endif
}
#endif
#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vWorldPosition = worldPosition.xyz;
#else
vec3 cameraToVertex;
if ( isOrthographic ) {
cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
} else {
cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
}
vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
#ifdef ENVMAP_MODE_REFLECTION
vReflect = reflect( cameraToVertex, worldNormal );
#else
vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
#endif
#endif
#endif`,fog_vertex:`#ifdef USE_FOG
vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
#else
float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
#endif
gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
uniform vec3 fogColor;
varying float vFogDepth;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;
uniform float fogFar;
#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
float dotNL = dot( normal, lightDirection );
vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
#ifdef USE_GRADIENTMAP
return vec3( texture2D( gradientMap, coord ).r );
#else
vec2 fw = fwidth( coord ) * 0.5;
return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
uniform sampler2D lightMap;
uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
vec3 diffuseColor;
float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
vec3 irradiance = dotNL * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
float x = normal.x, y = normal.y, z = normal.z;
vec3 result = shCoefficients[ 0 ] * 0.886227;
result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
vec3 irradiance = ambientLightColor;
return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
if ( cutoffDistance > 0.0 ) {
distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
}
return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
struct SunLight {
vec3 direction;
vec3 color;
};
uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
light.color = sunLight.color;
light.direction = sunLight.direction;
light.visible = true;
}
#endif
#if NUM_DIR_LIGHTS > 0
struct DirectionalLight {
vec3 direction;
vec3 color;
};
uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
light.color = directionalLight.color;
light.direction = directionalLight.direction;
light.visible = true;
}
#endif
#if NUM_POINT_LIGHTS > 0
struct PointLight {
vec3 position;
vec3 color;
float distance;
float decay;
};
uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
vec3 lVector = pointLight.position - geometryPosition;
light.direction = normalize( lVector );
float lightDistance = length( lVector );
light.color = pointLight.color;
light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
light.visible = ( light.color != vec3( 0.0 ) );
}
#endif
#if NUM_SPOT_LIGHTS > 0
struct SpotLight {
vec3 position;
vec3 direction;
vec3 color;
float distance;
float decay;
float coneCos;
float penumbraCos;
};
uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
vec3 lVector = spotLight.position - geometryPosition;
light.direction = normalize( lVector );
float angleCos = dot( light.direction, spotLight.direction );
float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
if ( spotAttenuation > 0.0 ) {
float lightDistance = length( lVector );
light.color = spotLight.color * spotAttenuation;
light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
light.visible = ( light.color != vec3( 0.0 ) );
} else {
light.color = vec3( 0.0 );
light.visible = false;
}
}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
struct RectAreaLight {
vec3 color;
vec3 position;
vec3 halfWidth;
vec3 halfHeight;
};
uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
struct HemisphereLight {
vec3 direction;
vec3 skyColor;
vec3 groundColor;
};
uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
float dotNL = dot( normal, hemiLight.direction );
float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
return irradiance;
}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
vec3 diffuseColor;
vec3 specularColor;
float specularShininess;
float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
vec3 irradiance = dotNL * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct RE_Direct_BlinnPhong
#define RE_IndirectDiffuse RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
float diffuseRoughnessFactor = diffuseRoughness;
#ifdef USE_DIFFUSE_ROUGHNESSMAP
diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
#endif
material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
material.ior = ior;
#ifdef USE_SPECULAR
float specularIntensityFactor = specularIntensity;
vec3 specularColorFactor = specularColor;
#ifdef USE_SPECULAR_COLORMAP
specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
#endif
material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
#else
float specularIntensityFactor = 1.0;
vec3 specularColorFactor = vec3( 1.0 );
material.specularF90 = 1.0;
#endif
material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
material.specularColor = vec3( 0.04 );
material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
material.clearcoat = clearcoat;
material.clearcoatRoughness = clearcoatRoughness;
material.clearcoatF0 = vec3( 0.04 );
material.clearcoatF90 = 1.0;
#ifdef USE_CLEARCOATMAP
material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
#endif
material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
material.clearcoatRoughness += geometryRoughness;
material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
material.iridescence = iridescence;
material.iridescenceIOR = iridescenceIOR;
#ifdef USE_IRIDESCENCEMAP
material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
#else
material.iridescenceThickness = iridescenceThicknessMaximum;
#endif
#endif
#ifdef USE_SHEEN
material.sheenColor = sheenColor;
#ifdef USE_SHEEN_COLORMAP
material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
#endif
material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
#ifdef USE_SHEEN_ROUGHNESSMAP
material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
#endif
#endif
#ifdef USE_ANISOTROPY
#ifdef USE_ANISOTROPYMAP
mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
#else
vec2 anisotropyV = anisotropyVector;
#endif
material.anisotropy = length( anisotropyV );
if( material.anisotropy == 0.0 ) {
anisotropyV = vec2( 1.0, 0.0 );
} else {
anisotropyV /= material.anisotropy;
material.anisotropy = saturate( material.anisotropy );
}
material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
vec3 diffuseColor;
vec3 diffuseContribution;
vec3 specularColor;
vec3 specularColorBlended;
float roughness;
float metalness;
float specularF90;
float dispersion;
vec2 dfg;
vec3 multiScatteringCompensation;
#ifdef USE_DIFFUSE_ROUGHNESS
float diffuseRoughness;
#endif
#ifdef USE_RETROREFLECTION
float retroreflectivity;
#endif
#ifdef USE_CLEARCOAT
float clearcoat;
float clearcoatRoughness;
vec3 clearcoatF0;
float clearcoatF90;
#endif
#ifdef USE_IRIDESCENCE
float iridescence;
float iridescenceIOR;
float iridescenceThickness;
vec3 iridescenceFresnel;
vec3 iridescenceF0Dielectric;
vec3 iridescenceF0Metallic;
#endif
#ifdef USE_SHEEN
vec3 sheenColor;
float sheenRoughness;
#endif
#ifdef IOR
float ior;
#endif
#ifdef USE_TRANSMISSION
float transmission;
float transmissionAlpha;
float thickness;
float attenuationDistance;
vec3 attenuationColor;
#endif
#ifdef USE_ANISOTROPY
float anisotropy;
float alphaT;
vec3 anisotropyT;
vec3 anisotropyB;
#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
float x2 = x * x;
float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
const float EON_EPSILON = 1e-7;
float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
float muComp = 1.0 - mu;
float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
return A * ( 1.0 + roughness * gOverPi );
}
vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
vec3 rho = saturate( diffuseColor );
if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate( dot( normal, viewDir ) );
float s = dot( lightDir, viewDir ) - dotNL * dotNV;
float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
* max( EON_EPSILON, 1.0 - albedoV )
* max( EON_EPSILON, 1.0 - albedoL )
/ max( EON_EPSILON, 1.0 - averageAlbedo );
return singleScatter + multiScatter;
}
vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
vec3 rho = saturate( diffuseColor );
if ( roughness <= EON_EPSILON ) return rho;
float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
float a2 = pow2( alpha );
float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
float a2 = pow2( alpha );
float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
float a2 = alphaT * alphaB;
highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
highp float v2 = dot( v, v );
float w2 = a2 / v2;
return RECIPROCAL_PI * a2 * pow2 ( w2 );
}
#endif
#ifdef USE_CLEARCOAT
vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
vec3 f0 = material.clearcoatF0;
float f90 = material.clearcoatF90;
float roughness = max( material.clearcoatRoughness, 0.045 );
float alpha = pow2( roughness );
vec3 halfDir = normalize( lightDir + viewDir );
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate( dot( normal, viewDir ) );
float dotNH = saturate( dot( normal, halfDir ) );
float dotVH = saturate( dot( viewDir, halfDir ) );
vec3 F = F_Schlick( f0, f90, dotVH );
float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
float D = D_GGX( alpha, dotNH );
return F * ( V * D );
}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
vec3 f0 = material.specularColorBlended;
float f90 = material.specularF90;
float roughness = max( material.roughness, 0.045 );
float alpha = pow2( roughness );
vec3 halfDir = normalize( lightDir + viewDir );
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate( dot( normal, viewDir ) );
float dotNH = saturate( dot( normal, halfDir ) );
float dotVH = saturate( dot( viewDir, halfDir ) );
vec3 F = F_Schlick( f0, f90, dotVH );
#ifdef USE_IRIDESCENCE
F = mix( F, material.iridescenceFresnel, material.iridescence );
#endif
#ifdef USE_ANISOTROPY
float dotTL = dot( material.anisotropyT, lightDir );
float dotTV = dot( material.anisotropyT, viewDir );
float dotTH = dot( material.anisotropyT, halfDir );
float dotBL = dot( material.anisotropyB, lightDir );
float dotBV = dot( material.anisotropyB, viewDir );
float dotBH = dot( material.anisotropyB, halfDir );
float alphaT = max( material.alphaT, alpha );
float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
#else
float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
float D = D_GGX( alpha, dotNH );
#endif
return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
const float LUT_SIZE = 64.0;
const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
const float LUT_BIAS = 0.5 / LUT_SIZE;
float dotNV = saturate( dot( N, V ) );
vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
uv = uv * LUT_SCALE + LUT_BIAS;
return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
float l = length( f );
return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
float x = dot( v1, v2 );
float y = abs( x );
float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
float b = 3.4175940 + ( 4.1616724 + y ) * y;
float v = a / b;
float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
vec3 lightNormal = cross( v1, v2 );
if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
vec3 T1, T2;
T1 = normalize( V - N * dot( V, N ) );
T2 = - cross( N, T1 );
mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
vec3 coords[ 4 ];
coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
coords[ 0 ] = normalize( coords[ 0 ] );
coords[ 1 ] = normalize( coords[ 1 ] );
coords[ 2 ] = normalize( coords[ 2 ] );
coords[ 3 ] = normalize( coords[ 3 ] );
vec3 vectorFormFactor = vec3( 0.0 );
vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
float alpha = pow2( roughness );
float invAlpha = 1.0 / alpha;
float cos2h = dotNH * dotNH;
float sin2h = max( 1.0 - cos2h, 0.0078125 );
return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
vec3 halfDir = normalize( lightDir + viewDir );
float dotNL = saturate( dot( normal, lightDir ) );
float dotNV = saturate( dot( normal, viewDir ) );
float dotNH = saturate( dot( normal, halfDir ) );
float D = D_Charlie( sheenRoughness, dotNH );
float V = V_Neubelt( dotNV, dotNL );
return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
float dotNV = saturate( dot( normal, viewDir ) );
float r2 = roughness * roughness;
float rInv = 1.0 / ( roughness + 0.1 );
float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
float DG = exp( a * dotNV + b );
return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
float dotNV = saturate( dot( normal, viewDir ) );
vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
#ifdef USE_IRIDESCENCE
vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
#else
vec3 Fr = specularColor;
#endif
vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
float Ess = fab.x + fab.y;
float Ems = 1.0 - Ess;
vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
singleScatter += FssEss;
multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
vec3 normal = geometryNormal;
vec3 viewDir = geometryViewDir;
vec3 position = geometryPosition;
vec3 lightPos = rectAreaLight.position;
vec3 halfWidth = rectAreaLight.halfWidth;
vec3 halfHeight = rectAreaLight.halfHeight;
vec3 lightColor = rectAreaLight.color;
float roughness = material.roughness;
vec3 rectCoords[ 4 ];
rectCoords[ 0 ] = lightPos + halfWidth - halfHeight; rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
vec2 uv = LTC_Uv( normal, viewDir, roughness );
vec4 t1 = texture2D( ltc_1, uv );
vec4 t2 = texture2D( ltc_2, uv );
mat3 mInv = mat3(
vec3( t1.x, 0, t1.y ),
vec3( 0, 1, 0 ),
vec3( t1.z, 0, t1.w )
);
vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
#ifdef USE_CLEARCOAT
vec3 Ncc = geometryClearcoatNormal;
vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
mat3 mInvClearcoat = mat3(
vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
vec3( 0, 1, 0 ),
vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
);
vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
#endif
}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
vec3 irradiance = dotNL * directLight.color;
#ifdef USE_CLEARCOAT
float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
vec3 ccIrradiance = dotNLcc * directLight.color;
clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
#endif
#ifdef USE_SHEEN

sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );

float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );

float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );

irradiance *= sheenEnergyComp;

#endif
vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
#ifdef USE_RETROREFLECTION
vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
#endif
reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
vec3 halfDir = normalize( directLight.direction + geometryViewDir );
float dotVH = saturate( dot( geometryViewDir, halfDir ) );
vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
#ifdef USE_RETROREFLECTION
vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
F = mix( F, retroF, saturate( material.retroreflectivity ) );
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
#else
vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
#endif
reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
vec3 singleScattering = vec3( 0.0 );
vec3 multiScattering = vec3( 0.0 );
#ifdef USE_IRIDESCENCE
computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
#else
computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
#else
vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
#endif
#ifdef USE_SHEEN
float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
diffuse *= sheenEnergyComp;
#endif
reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
#endif
#ifdef USE_SHEEN
sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
#endif
vec3 singleScatteringDielectric = vec3( 0.0 );
vec3 multiScatteringDielectric = vec3( 0.0 );
vec3 singleScatteringMetallic = vec3( 0.0 );
vec3 multiScatteringMetallic = vec3( 0.0 );
#ifdef USE_IRIDESCENCE
computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
#else
computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
#endif
vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
#ifdef USE_DIFFUSE_ROUGHNESS
float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
#else
vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
#endif
vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
vec3 indirectSpecular = radiance * singleScattering;
indirectSpecular += multiScattering * cosineWeightedIrradiance;
vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
#ifdef USE_SHEEN
float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
indirectSpecular *= sheenEnergyComp;
indirectDiffuse *= sheenEnergyComp;
#endif
reflectedLight.indirectSpecular += indirectSpecular;
reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct RE_Direct_Physical
#define RE_Direct_RectArea RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
float dotNVi = saturate( dot( normal, geometryViewDir ) );
if ( material.iridescenceThickness == 0.0 ) {
material.iridescence = 0.0;
} else {
material.iridescence = saturate( material.iridescence );
}
if ( material.iridescence > 0.0 ) {
vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
}
#endif
#ifdef STANDARD
float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
float EssMs = material.dfg.x + material.dfg.y;
material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
PointLight pointLight;
#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
PointLightShadow pointLightShadow;
#endif
#pragma unroll_loop_start
for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
pointLight = pointLights[ i ];
getPointLightInfo( pointLight, geometryPosition, directLight );
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
pointLightShadow = pointLightShadows[ i ];
directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
SpotLight spotLight;
vec4 spotColor;
vec3 spotLightCoord;
bool inSpotLightMap;
#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
SpotLightShadow spotLightShadow;
#endif
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
spotLight = spotLights[ i ];
getSpotLightInfo( spotLight, geometryPosition, directLight );
#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
#else
#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
#endif
#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
#endif
#undef SPOT_LIGHT_MAP_INDEX
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
spotLightShadow = spotLightShadows[ i ];
directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
SunLight sunLight;
#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
SunLightShadow sunLightShadow;
#endif
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
sunLight = sunLights[ i ];
getSunLightInfo( sunLight, directLight );
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
sunLightShadow = sunLightShadows[ i ];
directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
DirectionalLight directionalLight;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow directionalLightShadow;
#endif
#pragma unroll_loop_start
for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
directionalLight = directionalLights[ i ];
getDirectionalLightInfo( directionalLight, directLight );
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
directionalLightShadow = directionalLightShadows[ i ];
directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
#endif
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
RectAreaLight rectAreaLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
rectAreaLight = rectAreaLights[ i ];
RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
vec3 iblIrradiance = vec3( 0.0 );
vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
#if defined( USE_LIGHT_PROBES )
irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
#endif
#if ( NUM_HEMI_LIGHTS > 0 )
#pragma unroll_loop_start
for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
}
#pragma unroll_loop_end
#endif
#if NUM_LIGHT_PROBE_GRIDS > 0
vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
int probeGrid = - 1;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
}
#pragma unroll_loop_end
#pragma unroll_loop_start
for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
}
#pragma unroll_loop_end
#endif
#endif
#if defined( RE_IndirectSpecular )
vec3 radiance = vec3( 0.0 );
vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
#ifdef USE_LIGHTMAP
vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
irradiance += lightMapIrradiance;
#endif
#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
iblIrradiance += getIBLIrradiance( geometryNormal );
#endif
#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
#ifdef USE_ANISOTROPY
vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
#else
vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
#endif
#ifdef USE_RETROREFLECTION
#ifdef USE_ANISOTROPY
vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
#else
vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
#endif
iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
#endif
radiance += iblRadiance;
#ifdef USE_CLEARCOAT
clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
#if defined( LAMBERT ) || defined( PHONG )
irradiance += iblIrradiance;
#endif
RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
vec3 spacing = ( probesMax - probesMin ) / probesResolution;
vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
vec3 margin = spacing * 0.01;
return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
vec3 res = probesResolution;
vec3 gridRange = probesMax - probesMin;
vec3 probeSpacing = gridRange / res;
vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
float nz = res.z;
float paddedSlices = nz + 2.0;
float atlasDepth = 7.0 * paddedSlices;
float uvZBase = uvw.z * nz + 1.0;
vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase ) / atlasDepth ) );
vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase + paddedSlices ) / atlasDepth ) );
vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices ) / atlasDepth ) );
vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices ) / atlasDepth ) );
vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices ) / atlasDepth ) );
vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices ) / atlasDepth ) );
vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices ) / atlasDepth ) );
vec3 c0 = s0.xyz;
vec3 c1 = vec3( s0.w, s1.xy );
vec3 c2 = vec3( s1.zw, s2.x );
vec3 c3 = s2.yzw;
vec3 c4 = s3.xyz;
vec3 c5 = vec3( s3.w, s4.xy );
vec3 c6 = vec3( s4.zw, s5.x );
vec3 c7 = s5.yzw;
vec3 c8 = s6.xyz;
float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
vec3 result = c0 * 0.886227;
result += c1 * 2.0 * 0.511664 * y;
result += c2 * 2.0 * 0.511664 * z;
result += c3 * 2.0 * 0.511664 * x;
result += c4 * 2.0 * 0.429043 * x * y;
result += c5 * 2.0 * 0.429043 * y * z;
result += c6 * ( 0.743125 * z * z - 0.247708 );
result += c7 * 2.0 * 0.429043 * x * z;
result += c8 * 0.429043 * ( x * x - y * y );
return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
uniform float logDepthBufFC;
varying float vFragDepth;
varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
varying float vFragDepth;
varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
vFragDepth = 1.0 + gl_Position.w;
vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
vec4 sampledDiffuseColor = texture2D( map, vMapUv );
#ifdef DECODE_VIDEO_TEXTURE
sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
#endif
diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
#if defined( USE_POINTS_UV )
vec2 uv = vUv;
#else
vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
#endif
#endif
#ifdef USE_MAP
diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
varying vec2 vUv;
#else
#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
uniform mat3 uvTransform;
#endif
#endif
#ifdef USE_MAP
uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
float morphTargetInfluences[ MORPHTARGETS_COUNT ];
float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
morphTargetInfluences[i] = texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
#if defined( USE_COLOR_ALPHA )
vColor *= morphTargetBaseInfluence;
#elif defined( USE_COLOR )
vColor.rgb *= morphTargetBaseInfluence;
#endif
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
#if defined( USE_COLOR_ALPHA )
if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
#elif defined( USE_COLOR )
if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
#endif
}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
objectNormal *= morphTargetBaseInfluence;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
#ifndef USE_INSTANCING_MORPH
uniform float morphTargetBaseInfluence;
uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
#endif
uniform sampler2DArray morphTargetsTexture;
uniform ivec2 morphTargetsTextureSize;
vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
int y = texelIndex / morphTargetsTextureSize.x;
int x = texelIndex - y * morphTargetsTextureSize.x;
ivec3 morphUV = ivec3( x, y, morphTargetIndex );
return texelFetch( morphTargetsTexture, morphUV, 0 );
}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
transformed *= morphTargetBaseInfluence;
for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
vec3 fdx = dFdx( vViewPosition );
vec3 fdy = dFdy( vViewPosition );
vec3 normal = normalize( cross( fdx, fdy ) );
#else
vec3 normal = normalize( vNormal );
#ifdef DOUBLE_SIDED
normal *= faceDirection;
#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
#ifdef USE_TANGENT
mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
#else
mat3 tbn = getTangentFrame( - vViewPosition, normal,
#if defined( USE_NORMALMAP )
vNormalMapUv
#elif defined( USE_CLEARCOAT_NORMALMAP )
vClearcoatNormalMapUv
#else
vUv
#endif
);
#endif
#ifdef DOUBLE_SIDED
tbn[0] *= faceDirection;
tbn[1] *= faceDirection;
#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
#ifdef USE_TANGENT
mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
#else
mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
#endif
#ifdef DOUBLE_SIDED
tbn2[0] *= faceDirection;
tbn2[1] *= faceDirection;
#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
#ifdef FLIP_SIDED
normal = - normal;
#endif
#ifdef DOUBLE_SIDED
normal = normal * faceDirection;
#endif
normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
#if defined( USE_PACKED_NORMALMAP )
mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
#endif
mapN.xy *= normalScale;
normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
vNormal = normalize( transformedNormal );
#ifdef USE_TANGENT
vTangent = normalize( transformedTangent );
vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
#ifdef FLIP_SIDED
vBitangent = - vBitangent;
#endif
#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
uniform sampler2D normalMap;
uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
vec3 q0 = dFdx( eye_pos.xyz );
vec3 q1 = dFdy( eye_pos.xyz );
vec2 st0 = dFdx( uv.st );
vec2 st1 = dFdy( uv.st );
vec3 N = surf_norm;
vec3 q1perp = cross( q1, N );
vec3 q0perp = cross( N, q0 );
vec3 T = q1perp * st0.x + q0perp * st1.x;
vec3 B = q1perp * st0.y + q0perp * st1.y;
float det = max( dot( T, T ), dot( B, B ) );
float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
return mat3( T * scale, B * scale, N );
}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
clearcoatMapN.xy *= clearcoatNormalScale;
clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform sampler2D clearcoatNormalMap;
uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
if( v <= 0.0 )
return vec4( 0., 0., 0., 0. );
if( v >= 1.0 )
return vec4( 1., 1., 1., 1. );
float vuf;
float af = modf( v * PackFactors.a, vuf );
float bf = modf( vuf * ShiftRight8, vuf );
float gf = modf( vuf * ShiftRight8, vuf );
return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
if( v <= 0.0 )
return vec3( 0., 0., 0. );
if( v >= 1.0 )
return vec3( 1., 1., 1. );
float vuf;
float bf = modf( v * PackFactors.b, vuf );
float gf = modf( vuf * ShiftRight8, vuf );
return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
if( v <= 0.0 )
return vec2( 0., 0. );
if( v >= 1.0 )
return vec2( 1., 1. );
float vuf;
float gf = modf( v * 256., vuf );
return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
#ifdef USE_REVERSED_DEPTH_BUFFER

return depth * ( far - near ) - far;
#else
return depth * ( near - far ) - near;
#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {

#ifdef USE_REVERSED_DEPTH_BUFFER
return ( near * far ) / ( ( near - far ) * depth - near );
#else
return ( near * far ) / ( ( far - near ) * depth - far );
#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
vec3 dithering( vec3 color ) {
float grid_position = rand( gl_FragCoord.xy );
vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
return color + dither_shift_RGB;
}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_SUN_LIGHT_SHADOWS > 0
#define SUN_LIGHT_CASCADES 2
#if defined( SHADOWMAP_TYPE_PCF )
uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
#else
uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
#endif
uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
varying vec4 vSunShadowWorldPosition;
varying vec3 vSunShadowWorldNormal;
struct SunLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
#else
uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
#endif
varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
struct DirectionalLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
#else
uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
struct SpotLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
#elif defined( SHADOWMAP_TYPE_BASIC )
uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
#endif
varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
struct PointLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
float shadowCameraNear;
float shadowCameraFar;
};
uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
#endif
#if defined( SHADOWMAP_TYPE_PCF )
float interleavedGradientNoise( vec2 position ) {
return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
}
vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
const float goldenAngle = 2.399963229728653;
float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
float theta = float( sampleIndex ) * goldenAngle + phi;
return vec2( cos( theta ), sin( theta ) ) * r;
}
#endif
#if defined( SHADOWMAP_TYPE_PCF )
float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z -= shadowBias;
#else
shadowCoord.z += shadowBias;
#endif
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if ( frustumTest ) {
vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
vec2 radius = shadowRadius * texelSize;
float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
shadow = (
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
) * 0.2;
}
return mix( 1.0, shadow, shadowIntensity );
}
#elif defined( SHADOWMAP_TYPE_VSM )
float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z -= shadowBias;
#else
shadowCoord.z += shadowBias;
#endif
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if ( frustumTest ) {
vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
float mean = distribution.x;
float variance = distribution.y * distribution.y;
#ifdef USE_REVERSED_DEPTH_BUFFER
float hard_shadow = step( mean, shadowCoord.z );
#else
float hard_shadow = step( shadowCoord.z, mean );
#endif

if ( hard_shadow == 1.0 ) {
shadow = 1.0;
} else {
variance = max( variance, 0.0000001 );
float d = shadowCoord.z - mean;
float p_max = variance / ( variance + d * d );
p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
shadow = max( hard_shadow, p_max );
}
}
return mix( 1.0, shadow, shadowIntensity );
}
#else
float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadowCoord.z -= shadowBias;
#else
shadowCoord.z += shadowBias;
#endif
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if ( frustumTest ) {
float depth = texture2D( shadowMap, shadowCoord.xy ).r;
#ifdef USE_REVERSED_DEPTH_BUFFER
shadow = step( depth, shadowCoord.z );
#else
shadow = step( shadowCoord.z, depth );
#endif
}
return mix( 1.0, shadow, shadowIntensity );
}
#endif
#if NUM_SUN_LIGHT_SHADOWS > 0
float getSunShadow(
#if defined( SHADOWMAP_TYPE_PCF )
sampler2DShadow shadowMap,
#else
sampler2D shadowMap,
#endif
SunLightShadow sunLightShadow,
int shadowIndex
) {
vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
float viewDepth = vSunShadowWorldPosition.w;
int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
float shadow = 1.0;
for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
float cascadeShadow = getShadow(
shadowMap,
sunLightShadow.shadowMapSize,
sunLightShadow.shadowIntensity,
sunLightShadow.shadowBias,
sunLightShadow.shadowRadius,
sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
);
shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
}
}
return shadow;
}
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#if defined( SHADOWMAP_TYPE_PCF )
float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
float shadow = 1.0;
vec3 lightToPosition = shadowCoord.xyz;
vec3 bd3D = normalize( lightToPosition );
vec3 absVec = abs( lightToPosition );
float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
float lightDistance = length( lightToPosition );
float depthRange = shadowCameraFar - shadowCameraNear;
#ifdef USE_REVERSED_DEPTH_BUFFER
float depthA = - shadowCameraNear / depthRange - shadowBias;
float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
#else
float depthA = shadowCameraFar / depthRange + shadowBias;
float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
#endif
float texelSize = shadowRadius / shadowMapSize.x;
vec3 absDir = abs( bd3D );
vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
tangent = normalize( cross( bd3D, tangent ) );
vec3 bitangent = cross( bd3D, tangent );
float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
shadow = 0.0;
for ( int i = 0; i < 5; i ++ ) {
vec2 offset = vogelDiskSample( i, 5, phi );
vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
vec3 absDirection = abs( direction );
float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
shadow += texture( shadowMap, vec4( direction, dp ) );
}
shadow *= 0.2;
}
return mix( 1.0, shadow, shadowIntensity );
}
#elif defined( SHADOWMAP_TYPE_BASIC )
float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
float shadow = 1.0;
vec3 lightToPosition = shadowCoord.xyz;
vec3 absVec = abs( lightToPosition );
float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
dp += shadowBias;
vec3 bd3D = normalize( lightToPosition );
float depth = textureCube( shadowMap, bd3D ).r;
#ifdef USE_REVERSED_DEPTH_BUFFER
depth = 1.0 - depth;
#endif
shadow = step( dp, depth );
}
return mix( 1.0, shadow, shadowIntensity );
}
#endif
#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_SUN_LIGHT_SHADOWS > 0
varying vec4 vSunShadowWorldPosition;
varying vec3 vSunShadowWorldNormal;
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
struct DirectionalLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
struct SpotLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
struct PointLightShadow {
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
float shadowCameraNear;
float shadowCameraFar;
};
uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
#ifdef HAS_NORMAL
vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
#else
vec3 shadowWorldNormal = vec3( 0.0 );
#endif
vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
#if NUM_SUN_LIGHT_SHADOWS > 0
vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
vSunShadowWorldNormal = shadowWorldNormal;
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
#pragma unroll_loop_start
for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#pragma unroll_loop_start
for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
shadowWorldPosition = worldPosition;
#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
#endif
vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
float shadow = 1.0;
#ifdef USE_SHADOWMAP
#if NUM_SUN_LIGHT_SHADOWS > 0
SunLightShadow sunLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
sunLight = sunLightShadows[ i ];
shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow directionalLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
directionalLight = directionalLightShadows[ i ];
shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
SpotLightShadow spotLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
spotLight = spotLightShadows[ i ];
shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
PointLightShadow pointLight;
#pragma unroll_loop_start
for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
pointLight = pointLightShadows[ i ];
shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
}
#pragma unroll_loop_end
#endif
#endif
return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
mat4 boneMatX = getBoneMatrix( skinIndex.x );
mat4 boneMatY = getBoneMatrix( skinIndex.y );
mat4 boneMatZ = getBoneMatrix( skinIndex.z );
mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
uniform mat4 bindMatrix;
uniform mat4 bindMatrixInverse;
uniform highp sampler2D boneTexture;
mat4 getBoneMatrix( const in float i ) {
int size = textureSize( boneTexture, 0 ).x;
int j = int( i ) * 4;
int x = j % size;
int y = j / size;
vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
return mat4( v1, v2, v3, v4 );
}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
vec4 skinned = vec4( 0.0 );
skinned += boneMatX * skinVertex * skinWeight.x;
skinned += boneMatY * skinVertex * skinWeight.y;
skinned += boneMatZ * skinVertex * skinWeight.z;
skinned += boneMatW * skinVertex * skinWeight.w;
transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
mat4 skinMatrix = mat4( 0.0 );
skinMatrix += skinWeight.x * boneMatX;
skinMatrix += skinWeight.y * boneMatY;
skinMatrix += skinWeight.z * boneMatZ;
skinMatrix += skinWeight.w * boneMatW;
skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
#ifdef USE_TANGENT
objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
specularStrength = texelSpecular.r;
#else
specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
color *= toneMappingExposure;
return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
color *= toneMappingExposure;
color = max( vec3( 0.0 ), color - 0.004 );
return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
const mat3 ACESInputMat = mat3(
vec3( 0.59719, 0.07600, 0.02840 ), vec3( 0.35458, 0.90834, 0.13383 ),
vec3( 0.04823, 0.01566, 0.83777 )
);
const mat3 ACESOutputMat = mat3(
vec3( 1.60475, -0.10208, -0.00327 ), vec3( -0.53108, 1.10813, -0.07276 ),
vec3( -0.07367, -0.00605, 1.07602 )
);
color *= toneMappingExposure / 0.6;
color = ACESInputMat * color;
color = RRTAndODTFit( color );
color = ACESOutputMat * color;
return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
vec3( 1.6605, - 0.1246, - 0.0182 ),
vec3( - 0.5876, 1.1329, - 0.1006 ),
vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
vec3( 0.6274, 0.0691, 0.0164 ),
vec3( 0.3293, 0.9195, 0.0880 ),
vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
vec3 x2 = x * x;
vec3 x4 = x2 * x2;
return + 15.5 * x4 * x2
- 40.14 * x4 * x
+ 31.96 * x4
- 6.868 * x2 * x
+ 0.4298 * x2
+ 0.1191 * x
- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
const mat3 AgXInsetMatrix = mat3(
vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
);
const mat3 AgXOutsetMatrix = mat3(
vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
);
const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
color *= toneMappingExposure;
color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
color = AgXInsetMatrix * color;
color = max( color, 1e-10 );	color = log2( color );
color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
color = clamp( color, 0.0, 1.0 );
color = agxDefaultContrastApprox( color );
color = AgXOutsetMatrix * color;
color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
color = clamp( color, 0.0, 1.0 );
return color;
}
vec3 NeutralToneMapping( vec3 color ) {
const float StartCompression = 0.8 - 0.04;
const float Desaturation = 0.15;
color *= toneMappingExposure;
float x = min( color.r, min( color.g, color.b ) );
float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
color -= offset;
float peak = max( color.r, max( color.g, color.b ) );
if ( peak < StartCompression ) return color;
float d = 1. - StartCompression;
float newPeak = 1. - d * d / ( peak + d - StartCompression );
color *= newPeak / peak;
float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
material.transmission = transmission;
material.transmissionAlpha = 1.0;
material.thickness = thickness;
material.attenuationDistance = attenuationDistance;
material.attenuationColor = attenuationColor;
#ifdef USE_TRANSMISSIONMAP
material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
#endif
#ifdef USE_THICKNESSMAP
material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
#endif
vec3 pos = vWorldPosition;
vec3 v = normalize( cameraPosition - pos );
vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
vec4 transmitted = getIBLVolumeRefraction(
n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
material.attenuationColor, material.attenuationDistance );
material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
uniform float transmission;
uniform float thickness;
uniform float attenuationDistance;
uniform vec3 attenuationColor;
#ifdef USE_TRANSMISSIONMAP
uniform sampler2D transmissionMap;
#endif
#ifdef USE_THICKNESSMAP
uniform sampler2D thicknessMap;
#endif
uniform vec2 transmissionSamplerSize;
uniform sampler2D transmissionSamplerMap;
uniform mat4 modelMatrix;
uniform mat4 projectionMatrix;
varying vec3 vWorldPosition;
float w0( float a ) {
return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
}
float w1( float a ) {
return ( 1.0 / 6.0 ) * ( a * a * ( 3.0 * a - 6.0 ) + 4.0 );
}
float w2( float a ){
return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
}
float w3( float a ) {
return ( 1.0 / 6.0 ) * ( a * a * a );
}
float g0( float a ) {
return w0( a ) + w1( a );
}
float g1( float a ) {
return w2( a ) + w3( a );
}
float h0( float a ) {
return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
}
float h1( float a ) {
return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
}
vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
uv = uv * texelSize.zw + 0.5;
vec2 iuv = floor( uv );
vec2 fuv = fract( uv );
float g0x = g0( fuv.x );
float g1x = g1( fuv.x );
float h0x = h0( fuv.x );
float h1x = h1( fuv.x );
float h0y = h0( fuv.y );
float h1y = h1( fuv.y );
vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
}
vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
vec2 fLodSizeInv = 1.0 / fLodSize;
vec2 cLodSizeInv = 1.0 / cLodSize;
vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
return mix( fSample, cSample, fract( lod ) );
}
vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
vec3 modelScale;
modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
return normalize( refractionVector ) * thickness * modelScale;
}
float applyIorToRoughness( const in float roughness, const in float ior ) {
return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
}
vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
}
vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
if ( isinf( attenuationDistance ) ) {
return vec3( 1.0 );
} else {
vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance ); return transmittance;
}
}
vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
const in vec3 attenuationColor, const in float attenuationDistance ) {
vec4 transmittedLight;
vec3 transmittance;
#ifdef USE_DISPERSION
float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
for ( int i = 0; i < 3; i ++ ) {
vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
vec3 refractedRayExit = position + transmissionRay;
vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
vec2 refractionCoords = ndcPos.xy / ndcPos.w;
refractionCoords += 1.0;
refractionCoords /= 2.0;
vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
transmittedLight[ i ] = transmissionSample[ i ];
transmittedLight.a += transmissionSample.a;
transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
}
transmittedLight.a /= 3.0;
#else
vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
vec3 refractedRayExit = position + transmissionRay;
vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
vec2 refractionCoords = ndcPos.xy / ndcPos.w;
refractionCoords += 1.0;
refractionCoords /= 2.0;
transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
#endif
vec3 attenuatedColor = transmittance * transmittedLight.rgb;
vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
varying vec2 vUv;
#endif
#ifdef USE_MAP
varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
uniform mat3 transmissionMapTransform;
varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
uniform mat3 thicknessMapTransform;
varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
varying vec2 vUv;
#endif
#ifdef USE_MAP
uniform mat3 mapTransform;
varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
uniform mat3 alphaMapTransform;
varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
uniform mat3 lightMapTransform;
varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
uniform mat3 aoMapTransform;
varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
uniform mat3 bumpMapTransform;
varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
uniform mat3 normalMapTransform;
varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
uniform mat3 displacementMapTransform;
varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
uniform mat3 emissiveMapTransform;
varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
uniform mat3 metalnessMapTransform;
varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
uniform mat3 roughnessMapTransform;
varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
uniform mat3 diffuseRoughnessMapTransform;
varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
uniform mat3 anisotropyMapTransform;
varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
uniform mat3 clearcoatMapTransform;
varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform mat3 clearcoatNormalMapTransform;
varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform mat3 clearcoatRoughnessMapTransform;
varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
uniform mat3 sheenColorMapTransform;
varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
uniform mat3 sheenRoughnessMapTransform;
varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
uniform mat3 iridescenceMapTransform;
varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform mat3 iridescenceThicknessMapTransform;
varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
uniform mat3 specularMapTransform;
varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
uniform mat3 specularColorMapTransform;
varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
uniform mat3 specularIntensityMapTransform;
varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
uniform mat3 transmissionMapTransform;
varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
uniform mat3 thicknessMapTransform;
varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
vec4 worldPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
worldPosition = batchingMatrix * worldPosition;
#endif
#ifdef USE_INSTANCING
worldPosition = instanceMatrix * worldPosition;
#endif
worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
vec4 texColor = texture2D( t2D, vUv );
#ifdef DECODE_VIDEO_TEXTURE
texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
#endif
texColor.rgb *= backgroundIntensity;
gl_FragColor = texColor;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
#ifdef ENVMAP_TYPE_PMREM
vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
#else
vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
#endif
texColor.rgb *= backgroundIntensity;
gl_FragColor = texColor;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
gl_FragColor = texColor;
gl_FragColor.a *= opacity;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
#include <uv_vertex>
#include <batching_vertex>
#include <skinbase_vertex>
#include <morphinstance_vertex>
#ifdef USE_DISPLACEMENTMAP
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinnormal_vertex>
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
vec4 diffuseColor = vec4( 1.0 );
#include <clipping_planes_fragment>
#if DEPTH_PACKING == 3200
diffuseColor.a = opacity;
#endif
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <logdepthbuf_fragment>
#ifdef USE_REVERSED_DEPTH_BUFFER
float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
#else
float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
#endif
#if DEPTH_PACKING == 3200
gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
#elif DEPTH_PACKING == 3201
gl_FragColor = packDepthToRGBA( fragCoordZ );
#elif DEPTH_PACKING == 3202
gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
#elif DEPTH_PACKING == 3203
gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <batching_vertex>
#include <skinbase_vertex>
#include <morphinstance_vertex>
#ifdef USE_DISPLACEMENTMAP
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinnormal_vertex>
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <clipping_planes_vertex>
vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( 1.0 );
#include <clipping_planes_fragment>
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
float dist = length( vWorldPosition - referencePosition );
dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
dist = saturate( dist );
gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
vWorldDirection = transformDirection( position, modelMatrix );
#include <begin_vertex>
#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
vec3 direction = normalize( vWorldDirection );
vec2 sampleUV = equirectUv( direction );
gl_FragColor = texture2D( tEquirect, sampleUV );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
vLineDistance = scale * lineDistance;
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
if ( mod( vLineDistance, totalSize ) > dashSize ) {
discard;
}
vec3 outgoingLight = vec3( 0.0 );
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <worldpos_vertex>
#include <envmap_vertex>
#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
#ifdef USE_LIGHTMAP
vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
#else
reflectedLight.indirectDiffuse += vec3( 1.0 );
#endif
#include <aomap_fragment>
reflectedLight.indirectDiffuse *= diffuseColor.rgb;
vec3 outgoingLight = reflectedLight.indirectDiffuse;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <envmap_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_lambert_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
vec3 viewDir = normalize( vViewPosition );
vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
vec3 y = cross( viewDir, x );
vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
#ifdef USE_MATCAP
vec4 matcapColor = texture2D( matcap, uv );
#else
vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
#endif
vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
#ifdef OPAQUE
gl_FragColor.a = 1.0;
#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <envmap_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_phong_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
#ifdef USE_TRANSMISSION
vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
#define IOR
#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
uniform float ior;
#endif
#ifdef USE_SPECULAR
uniform float specularIntensity;
uniform vec3 specularColor;
#ifdef USE_SPECULAR_COLORMAP
uniform sampler2D specularColorMap;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
uniform sampler2D specularIntensityMap;
#endif
#endif
#ifdef USE_CLEARCOAT
uniform float clearcoat;
uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
uniform float diffuseRoughness;
#ifdef USE_DIFFUSE_ROUGHNESSMAP
uniform sampler2D diffuseRoughnessMap;
#endif
#endif
#ifdef USE_DISPERSION
uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
uniform float iridescence;
uniform float iridescenceIOR;
uniform float iridescenceThicknessMinimum;
uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
uniform vec3 sheenColor;
uniform float sheenRoughness;
#ifdef USE_SHEEN_COLORMAP
uniform sampler2D sheenColorMap;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
uniform sampler2D sheenRoughnessMap;
#endif
#endif
#ifdef USE_ANISOTROPY
uniform vec2 anisotropyVector;
#ifdef USE_ANISOTROPYMAP
uniform sampler2D anisotropyMap;
#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <roughnessmap_fragment>
#include <metalnessmap_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <clearcoat_normal_fragment_begin>
#include <clearcoat_normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_physical_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
#include <transmission_fragment>
vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
#ifdef USE_SHEEN

outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;

#endif
#ifdef USE_CLEARCOAT
float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
#endif
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <normal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <displacementmap_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
vViewPosition = - mvPosition.xyz;
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
vec3 totalEmissiveRadiance = emissive;
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
#include <emissivemap_fragment>
#include <lights_toon_fragment>
#include <lights_fragment_begin>
#include <lights_fragment_maps>
#include <lights_fragment_end>
#include <aomap_fragment>
vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
varying vec2 vUv;
uniform mat3 uvTransform;
#endif
void main() {
#ifdef USE_POINTS_UV
vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
#endif
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <project_vertex>
gl_PointSize = size;
#ifdef USE_SIZEATTENUATION
bool isPerspective = isPerspectiveMatrix( projectionMatrix );
if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
#endif
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <worldpos_vertex>
#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
vec3 outgoingLight = vec3( 0.0 );
#include <logdepthbuf_fragment>
#include <map_particle_fragment>
#include <color_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
#include <batching_vertex>
#include <beginnormal_vertex>
#include <morphinstance_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <logdepthbuf_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
#include <logdepthbuf_fragment>
gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
#include <uv_vertex>
vec4 mvPosition = modelViewMatrix[ 3 ];
vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
#ifndef USE_SIZEATTENUATION
bool isPerspective = isPerspectiveMatrix( projectionMatrix );
if ( isPerspective ) scale *= - mvPosition.z;
#endif
vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
vec2 rotatedPosition;
rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
mvPosition.xy += rotatedPosition;
gl_Position = projectionMatrix * mvPosition;
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
vec4 diffuseColor = vec4( diffuse, opacity );
#include <clipping_planes_fragment>
vec3 outgoingLight = vec3( 0.0 );
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
outgoingLight = diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`},J={common:{diffuse:{value:new R(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new B}},envmap:{envMap:{value:null},envMapRotation:{value:new B},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new B}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new B}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new B},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new B},normalScale:{value:new b(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new B},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new B}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new B}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new B}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new R(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new R(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0},uvTransform:{value:new B}},sprite:{diffuse:{value:new R(16777215)},opacity:{value:1},center:{value:new b(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new B},alphaMap:{value:null},alphaMapTransform:{value:new B},alphaTest:{value:0}}},Y={basic:{uniforms:F([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.fog]),vertexShader:q.meshbasic_vert,fragmentShader:q.meshbasic_frag},lambert:{uniforms:F([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new R(0)},envMapIntensity:{value:1}}]),vertexShader:q.meshlambert_vert,fragmentShader:q.meshlambert_frag},phong:{uniforms:F([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new R(0)},specular:{value:new R(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:q.meshphong_vert,fragmentShader:q.meshphong_frag},standard:{uniforms:F([J.common,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.roughnessmap,J.metalnessmap,J.fog,J.lights,{emissive:{value:new R(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag},toon:{uniforms:F([J.common,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.gradientmap,J.fog,J.lights,{emissive:{value:new R(0)}}]),vertexShader:q.meshtoon_vert,fragmentShader:q.meshtoon_frag},matcap:{uniforms:F([J.common,J.bumpmap,J.normalmap,J.displacementmap,J.fog,{matcap:{value:null}}]),vertexShader:q.meshmatcap_vert,fragmentShader:q.meshmatcap_frag},points:{uniforms:F([J.points,J.fog]),vertexShader:q.points_vert,fragmentShader:q.points_frag},dashed:{uniforms:F([J.common,J.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:q.linedashed_vert,fragmentShader:q.linedashed_frag},depth:{uniforms:F([J.common,J.displacementmap]),vertexShader:q.depth_vert,fragmentShader:q.depth_frag},normal:{uniforms:F([J.common,J.bumpmap,J.normalmap,J.displacementmap,{opacity:{value:1}}]),vertexShader:q.meshnormal_vert,fragmentShader:q.meshnormal_frag},sprite:{uniforms:F([J.sprite,J.fog]),vertexShader:q.sprite_vert,fragmentShader:q.sprite_frag},background:{uniforms:{uvTransform:{value:new B},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:q.background_vert,fragmentShader:q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new B}},vertexShader:q.backgroundCube_vert,fragmentShader:q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:q.cube_vert,fragmentShader:q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:q.equirect_vert,fragmentShader:q.equirect_frag},distance:{uniforms:F([J.common,J.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:q.distance_vert,fragmentShader:q.distance_frag},shadow:{uniforms:F([J.lights,J.fog,{color:{value:new R(0)},opacity:{value:1}}]),vertexShader:q.shadow_vert,fragmentShader:q.shadow_frag}};Y.physical={uniforms:F([Y.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new B},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new B},clearcoatNormalScale:{value:new b(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new B},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new B},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new B},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new B},sheen:{value:0},sheenColor:{value:new R(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new B},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new B},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new B},transmissionSamplerSize:{value:new b},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new B},attenuationDistance:{value:0},attenuationColor:{value:new R(0)},specularColor:{value:new R(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new B},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new B},anisotropyVector:{value:new b},anisotropyMap:{value:null},anisotropyMapTransform:{value:new B}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag};var tt={r:0,b:0,g:0},nt=new _,rt=new B;rt.set(-1,0,0,0,1,0,0,0,1);function it(e,t,n,r,i,a){let o=new R(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new N(new Fe(1,1,1),new Pe({name:`BackgroundCubeMaterial`,uniforms:k(Y.backgroundCube.uniforms),vertexShader:Y.backgroundCube.vertexShader,fragmentShader:Y.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(nt.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(rt),l.material.toneMapped=U.getTransfer(i.colorSpace)!==ge,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new N(new L(2,2),new Pe({name:`BackgroundMaterial`,uniforms:k(Y.background.uniforms),vertexShader:Y.background.vertexShader,fragmentShader:Y.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=U.getTransfer(i.colorSpace)!==ge,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(tt,ce(e)),n.buffers.color.setClear(tt.r,tt.g,tt.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function at(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function ot(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function st(e,t,r,i){let a;function o(){if(a!==void 0)return a;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);a=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else a=0;return a}function s(t){return t===1023||i.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function c(n){let r=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!r&&i.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function l(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let u=r.precision===void 0?`highp`:r.precision,d=l(u);d!==u&&(n(`WebGLRenderer:`,u,`not supported, using`,d,`instead.`),u=d);let f=r.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),p=r.logarithmicDepthBuffer===!0&&f===!1;r.reversedDepthBuffer===!0&&f===!1&&n(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),r.logarithmicDepthBuffer===!0&&f===!0&&n(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let m=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=e.getParameter(e.MAX_TEXTURE_SIZE),_=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),v=e.getParameter(e.MAX_VERTEX_ATTRIBS),y=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),b=e.getParameter(e.MAX_VARYING_VECTORS),x=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),S=e.getParameter(e.MAX_SAMPLES),C=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:l,textureFormatReadable:s,textureTypeReadable:c,precision:u,logarithmicDepthBuffer:p,reversedDepthBuffer:f,maxTextures:m,maxVertexTextures:h,maxTextureSize:g,maxCubemapSize:_,maxAttributes:v,maxVertexUniforms:y,maxVaryings:b,maxFragmentUniforms:x,maxSamples:S,samples:C}}function ct(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Be,s=new B,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var lt=class extends ie{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new pe(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

varying vec3 vWorldDirection;

vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

}

void main() {

vWorldDirection = transformDirection( position, modelMatrix );

#include <begin_vertex>
#include <project_vertex>

}
`,fragmentShader:`

uniform sampler2D tEquirect;

varying vec3 vWorldDirection;

#include <common>

void main() {

vec3 direction = normalize( vWorldDirection );

vec2 sampleUV = equirectUv( direction );

gl_FragColor = texture2D( tEquirect, sampleUV );

}
`},r=new Fe(5,5,5),i=new Pe({name:`CubemapFromEquirect`,uniforms:k(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new N(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Je),new V(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},ut=256,dt=3,ft=20,pt=256,X=16,mt=3,ht=new O,gt=new R,_t=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new V(1,10,null),this._boxMesh=new N(new Fe(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=ht}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(gt));let h=new V(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=wt(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ct(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(ut,Ie(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?ut:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=vt(e,!1,!1),n=Math.log2(e)-dt;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=vt(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=wt()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ct()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=bt(),this._integrationMaterial=xt());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/X);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-mt)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(pt*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=St());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function vt(e,t,n){return new lt(e,{minFilter:o,generateMipmaps:t,type:l,colorSpace:p,depthBuffer:n})}function yt(e,t,n){return new Pe({name:e,uniforms:t,vertexShader:q.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function bt(){return yt(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

#define GGX_SAMPLES ${pt}u

varying vec3 vWorldDirection;

uniform samplerCube envMap;
uniform float roughness;
uniform float lodBias;

#include <common>


float radicalInverse_VdC( uint bits ) {

bits = ( bits << 16u ) | ( bits >> 16u );
bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
return float( bits ) * 2.3283064365386963e-10;

}


vec2 hammersley( uint i, uint N ) {

return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

}

void main() {

vec3 N = normalize( vWorldDirection );


if ( roughness < 0.001 ) {

gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
return;

}

float alpha = roughness * roughness;
float alpha2 = alpha * alpha;


vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
vec3 tangent = normalize( cross( up, N ) );
vec3 bitangent = cross( N, tangent );

vec3 prefilteredColor = vec3( 0.0 );
float totalWeight = 0.0;

for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

vec2 Xi = hammersley( i, GGX_SAMPLES );


float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

if ( NdotL > 0.0 ) {

float phi = 2.0 * PI * Xi.y;
float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;



float d = alpha2 * invQ;
float lod = max( log2( d ) + lodBias, 0.0 );


prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
totalWeight += NdotL;

}

}

gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

}
`)}function xt(){return yt(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:X}},`

varying vec3 vWorldDirection;

uniform samplerCube envMap;
uniform float roughness;
uniform float sourceLod;
uniform int sourceSize;

void main() {

vec3 N = normalize( vWorldDirection );

float alpha = roughness * roughness;
float alpha2 = alpha * alpha;

float texelSize = 2.0 / float( sourceSize );

vec3 prefilteredColor = vec3( 0.0 );
float totalWeight = 0.0;


for ( int face = 0; face < 3; face ++ ) {

for ( int y = 0; y < sourceSize; y ++ ) {

for ( int x = 0; x < sourceSize; x ++ ) {

vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
float NdotL = dot( N, texelDirection );
texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
NdotL = abs( NdotL ) * invDistance;



float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
totalWeight += weight;

}

}

}

gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

}
`)}function St(){return yt(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

#define SAMPLES ${ft}
#define GOLDEN_ANGLE 2.39996322973

varying vec3 vWorldDirection;

uniform samplerCube envMap;
uniform float sigma;

#include <common>

void main() {

vec3 outputDirection = normalize( vWorldDirection );

vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
vec3 tangent = normalize( cross( up, outputDirection ) );
vec3 bitangent = cross( outputDirection, tangent );


float thetaMax = min( 3.0 * sigma, PI );
float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

vec3 accumColor = vec3( 0.0 );
float accumWeight = 0.0;

for ( int i = 0; i < SAMPLES; i ++ ) {


float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
float phi = float( i ) * GOLDEN_ANGLE;

vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;


float weight = sin( theta ) / theta;

accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
accumWeight += weight;

}

gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

}
`)}function Ct(){return yt(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

varying vec3 vWorldDirection;

uniform sampler2D envMap;

#include <common>

void main() {


vec3 direction = normalize( vWorldDirection );
vec3 dx = dFdx( direction ) * 0.25;
vec3 dy = dFdy( direction ) * 0.25;

vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
gl_FragColor = vec4( color * 0.25, 1.0 );

}
`)}function wt(){return yt(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

varying vec3 vWorldDirection;

uniform samplerCube envMap;
uniform float flipEnvMap;

void main() {

gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

}
`)}function Tt(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new lt(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new _t(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new _t(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Et(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&ve(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Dt(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function l(e){u(e.target)}function u(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,l),delete i[e.id],o.unregister(e);let s=a.get(e);s&&(t.remove(s),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function d(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,l),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function f(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function p(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,l=new(r.count>=65535?s:c)(Math.ceil(o/3)*6,1),u=l.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];u[n++]=r,u[n++]=i,u[n++]=i,u[n++]=a,u[n++]=a,u[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;u[t++]=n,u[t++]=r,u[t++]=r,u[t++]=i,u[t++]=i,u[t++]=n}}l.version=i;let d=a.get(e);d&&t.remove(d),a.set(e,l)}function m(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&p(e)}else p(e);return a.get(e)}function h(){for(let e in i){let t=i[e].deref();t!==void 0&&u(t)}}return{get:d,update:f,getWireframeAttribute:m,dispose:h}}function Ot(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function kt(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:y(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function At(e,t,n){let r=new WeakMap,i=new qe;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new he(h,p,m,u);g.type=Ke,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new b(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function jt(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Mt={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Nt(e,n,r,i,a,o){let s=new ie(n,r,{type:e,depthBuffer:a,stencilBuffer:o,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),c=null,u=null,d=null,f=new se;f.setAttribute(`position`,new G([-1,3,0,-1,-1,0,3,-1,0],3)),f.setAttribute(`uv`,new G([0,2,0,0,2,0],2));let p=new t({uniforms:{tDiffuse:{value:null}},vertexShader:`
precision highp float;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

attribute vec3 position;
attribute vec2 uv;

varying vec2 vUv;

void main() {
vUv = uv;
gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,fragmentShader:`
precision highp float;

uniform sampler2D tDiffuse;

varying vec2 vUv;

#include <tonemapping_pars_fragment>
#include <colorspace_pars_fragment>

void main() {
gl_FragColor = texture2D( tDiffuse, vUv );

#ifdef LINEAR_TONE_MAPPING
gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
#elif defined( REINHARD_TONE_MAPPING )
gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
#elif defined( CINEON_TONE_MAPPING )
gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
#elif defined( ACES_FILMIC_TONE_MAPPING )
gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
#elif defined( AGX_TONE_MAPPING )
gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
#elif defined( NEUTRAL_TONE_MAPPING )
gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
#elif defined( CUSTOM_TONE_MAPPING )
gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
#endif

#ifdef SRGB_TRANSFER
gl_FragColor = sRGBTransferOETF( gl_FragColor );
#endif
}`,depthTest:!1,depthWrite:!1}),m=new N(f,p),h=new ze(-1,1,1,-1,0,1),g=null,_=null,v=!1,y,b=null,x=[],S=!1;this.setSize=function(e,t){s.setSize(e,t),c!==null&&c.setSize(e,t),u!==null&&u.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=s.width,n=s.height;x.length>0&&c===null&&(c=new ie(t,n,{type:l,depthBuffer:!1,stencilBuffer:!1}),u=new ie(t,n,{type:l,depthBuffer:!1,stencilBuffer:!1}));let r=a===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(s.depthTexture!==null)&&(r===!0&&d===null&&(d=new z(t,n),o===!0&&(d.format=_e,d.type=Ee)),s.dispose(),s.depthTexture=r?d:null,s.resolveDepthBuffer=r,s.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(d)}},this.begin=function(e,t){if(v||e.toneMapping===0&&x.length===0)return!1;if(b=t,t!==null){let e=t.width,n=t.height;(s.width!==e||s.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(s),y=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e,t){e.toneMapping=y,v=!0;let n=s,r=c;for(let i=0;i<x.length;i++){let a=x[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===c?u:c))}if(g!==e.outputColorSpace||_!==e.toneMapping){g=e.outputColorSpace,_=e.toneMapping,p.defines={},U.getTransfer(g)===`srgb`&&(p.defines.SRGB_TRANSFER=``);let t=Mt[_];t&&(p.defines[t]=``),p.needsUpdate=!0}p.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(b),e.render(m,h),b=null,v=!1},this.isCompositing=function(){return v},this.dispose=function(){s.dispose(),c!==null&&c.dispose(),u!==null&&u.dispose(),f.dispose(),p.dispose()}}var Pt=new Ue,Ft=new z(1,1),It=new Te(1),Lt=new he,Rt=new H,zt=new pe,Bt=[],Vt=[],Ht=new Float32Array(16),Ut=new Float32Array(9),Wt=new Float32Array(4);function Gt(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Bt[i];if(a===void 0&&(a=new Float32Array(i),Bt[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Kt(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function qt(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Jt(e,t){let n=Vt[t];n===void 0&&(n=new Int32Array(t),Vt[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Yt(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Xt(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Kt(n,t))return;e.uniform2fv(this.addr,t),qt(n,t)}}function Zt(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Kt(n,t))return;e.uniform3fv(this.addr,t),qt(n,t)}}function Qt(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Kt(n,t))return;e.uniform4fv(this.addr,t),qt(n,t)}}function $t(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Kt(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),qt(n,t)}else{if(Kt(n,r))return;Wt.set(r),e.uniformMatrix2fv(this.addr,!1,Wt),qt(n,r)}}function en(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Kt(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),qt(n,t)}else{if(Kt(n,r))return;Ut.set(r),e.uniformMatrix3fv(this.addr,!1,Ut),qt(n,r)}}function tn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Kt(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),qt(n,t)}else{if(Kt(n,r))return;Ht.set(r),e.uniformMatrix4fv(this.addr,!1,Ht),qt(n,r)}}function nn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function rn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Kt(n,t))return;e.uniform2iv(this.addr,t),qt(n,t)}}function an(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Kt(n,t))return;e.uniform3iv(this.addr,t),qt(n,t)}}function on(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Kt(n,t))return;e.uniform4iv(this.addr,t),qt(n,t)}}function sn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function cn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Kt(n,t))return;e.uniform2uiv(this.addr,t),qt(n,t)}}function ln(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Kt(n,t))return;e.uniform3uiv(this.addr,t),qt(n,t)}}function un(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Kt(n,t))return;e.uniform4uiv(this.addr,t),qt(n,t)}}function dn(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function fn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?dn(Ft):Pt,n.setTexture2D(t||a,i)}function pn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Rt,i)}function mn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?dn(It):zt,n.setTextureCube(t||a,i)}function hn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Lt,i)}function gn(e){switch(e){case 5126:return Yt;case 35664:return Xt;case 35665:return Zt;case 35666:return Qt;case 35674:return $t;case 35675:return en;case 35676:return tn;case 5124:case 35670:return nn;case 35667:case 35671:return rn;case 35668:case 35672:return an;case 35669:case 35673:return on;case 5125:return sn;case 36294:return cn;case 36295:return ln;case 36296:return un;case 35678:case 36198:case 36298:case 36306:case 35682:return fn;case 35679:case 36299:case 36307:return pn;case 35680:case 36300:case 36308:case 36293:return mn;case 36289:case 36303:case 36311:case 36292:return hn}}function _n(e,t){e.uniform1fv(this.addr,t)}function vn(e,t){let n=Gt(t,this.size,2);e.uniform2fv(this.addr,n)}function yn(e,t){let n=Gt(t,this.size,3);e.uniform3fv(this.addr,n)}function bn(e,t){let n=Gt(t,this.size,4);e.uniform4fv(this.addr,n)}function xn(e,t){let n=Gt(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Sn(e,t){let n=Gt(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Cn(e,t){let n=Gt(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function wn(e,t){e.uniform1iv(this.addr,t)}function Tn(e,t){e.uniform2iv(this.addr,t)}function En(e,t){e.uniform3iv(this.addr,t)}function Dn(e,t){e.uniform4iv(this.addr,t)}function On(e,t){e.uniform1uiv(this.addr,t)}function kn(e,t){e.uniform2uiv(this.addr,t)}function An(e,t){e.uniform3uiv(this.addr,t)}function jn(e,t){e.uniform4uiv(this.addr,t)}function Mn(e,t,n){let r=this.cache,i=t.length,a=Jt(n,i);Kt(r,a)||(e.uniform1iv(this.addr,a),qt(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?dn(Ft):Pt;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Nn(e,t,n){let r=this.cache,i=t.length,a=Jt(n,i);Kt(r,a)||(e.uniform1iv(this.addr,a),qt(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Rt,a[e])}function Pn(e,t,n){let r=this.cache,i=t.length,a=Jt(n,i);Kt(r,a)||(e.uniform1iv(this.addr,a),qt(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?dn(It):zt;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Fn(e,t,n){let r=this.cache,i=t.length,a=Jt(n,i);Kt(r,a)||(e.uniform1iv(this.addr,a),qt(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Lt,a[e])}function In(e){switch(e){case 5126:return _n;case 35664:return vn;case 35665:return yn;case 35666:return bn;case 35674:return xn;case 35675:return Sn;case 35676:return Cn;case 5124:case 35670:return wn;case 35667:case 35671:return Tn;case 35668:case 35672:return En;case 35669:case 35673:return Dn;case 5125:return On;case 36294:return kn;case 36295:return An;case 36296:return jn;case 35678:case 36198:case 36298:case 36306:case 35682:return Mn;case 35679:case 36299:case 36307:return Nn;case 35680:case 36300:case 36308:case 36293:return Pn;case 36289:case 36303:case 36311:case 36292:return Fn}}var Ln=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=gn(t.type)}},Rn=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=In(t.type)}},zn=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Bn=/(\w+)(\])?(\[|\.)?/g;function Vn(e,t){e.seq.push(t),e.map[t.id]=t}function Hn(e,t,n){let r=e.name,i=r.length;for(Bn.lastIndex=0;;){let a=Bn.exec(r),o=Bn.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Vn(n,l===void 0?new Ln(s,e,t):new Rn(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new zn(s),Vn(n,e)),n=e}}}var Un=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Hn(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Wn(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Gn=37297,Kn=0;function qn(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Jn=new B;function Yn(e){U._getMatrix(Jn,U.workingColorSpace,e);let t=`mat3( ${Jn.elements.map(e=>e.toFixed(4))} )`;switch(U.getTransfer(e)){case re:return[t,`LinearTransferOETF`];case ge:return[t,`sRGBTransferOETF`];default:return n(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Xn(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+qn(e.getShaderSource(t),r)}return i}function Zn(e,t){let n=Yn(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Qn={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function $n(e,t){let r=Qn[t];return r===void 0?(n(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+r+`ToneMapping( color ); }`}var er=new O;function tr(){return U.getLuminanceCoefficients(er),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${er.x.toFixed(4)}, ${er.y.toFixed(4)}, ${er.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function nr(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(ar).join(`
`)}function rr(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function ir(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function ar(e){return e!==``}function or(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function sr(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var cr=/^[ \t]*#include +<([\w\d./]+)>/gm;function lr(e){return e.replace(cr,ur)}function ur(e,t){let n=q[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return lr(n)}var dr=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fr(e){return e.replace(dr,pr)}function pr(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function mr(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var hr={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function gr(e){return hr[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var _r={302:`ENVMAP_MODE_REFRACTION`};function vr(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:_r[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var yr={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function br(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:yr[e.combine]||`ENVMAP_BLENDING_NONE`}function xr(e,t,r,i){let a=e.getContext(),o=r.defines,s=r.vertexShader,c=r.fragmentShader,l=gr(r),u=r.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,d=vr(r),f=br(r),p=nr(r),m=rr(o),h=a.createProgram(),g,_,v=r.glslVersion?`#version `+r.glslVersion+`
`:``;r.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+r.shaderType,`#define SHADER_NAME `+r.shaderName,m].filter(ar).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+r.shaderType,`#define SHADER_NAME `+r.shaderName,m].filter(ar).join(`
`),_.length>0&&(_+=`
`)):(g=[mr(r),`#define SHADER_TYPE `+r.shaderType,`#define SHADER_NAME `+r.shaderName,m,r.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,r.batching?`#define USE_BATCHING`:``,r.batchingColor?`#define USE_BATCHING_COLOR`:``,r.instancing?`#define USE_INSTANCING`:``,r.instancingColor?`#define USE_INSTANCING_COLOR`:``,r.instancingMorph?`#define USE_INSTANCING_MORPH`:``,r.useFog&&r.fog?`#define USE_FOG`:``,r.useFog&&r.fogExp2?`#define FOG_EXP2`:``,r.map?`#define USE_MAP`:``,r.envMap?`#define USE_ENVMAP`:``,r.envMap?`#define `+d:``,r.lightMap?`#define USE_LIGHTMAP`:``,r.aoMap?`#define USE_AOMAP`:``,r.bumpMap?`#define USE_BUMPMAP`:``,r.normalMap?`#define USE_NORMALMAP`:``,r.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,r.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,r.displacementMap?`#define USE_DISPLACEMENTMAP`:``,r.emissiveMap?`#define USE_EMISSIVEMAP`:``,r.anisotropy?`#define USE_ANISOTROPY`:``,r.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,r.clearcoatMap?`#define USE_CLEARCOATMAP`:``,r.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,r.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,r.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,r.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,r.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,r.specularMap?`#define USE_SPECULARMAP`:``,r.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,r.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,r.roughnessMap?`#define USE_ROUGHNESSMAP`:``,r.metalnessMap?`#define USE_METALNESSMAP`:``,r.alphaMap?`#define USE_ALPHAMAP`:``,r.alphaHash?`#define USE_ALPHAHASH`:``,r.transmission?`#define USE_TRANSMISSION`:``,r.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,r.thicknessMap?`#define USE_THICKNESSMAP`:``,r.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,r.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,r.mapUv?`#define MAP_UV `+r.mapUv:``,r.alphaMapUv?`#define ALPHAMAP_UV `+r.alphaMapUv:``,r.lightMapUv?`#define LIGHTMAP_UV `+r.lightMapUv:``,r.aoMapUv?`#define AOMAP_UV `+r.aoMapUv:``,r.emissiveMapUv?`#define EMISSIVEMAP_UV `+r.emissiveMapUv:``,r.bumpMapUv?`#define BUMPMAP_UV `+r.bumpMapUv:``,r.normalMapUv?`#define NORMALMAP_UV `+r.normalMapUv:``,r.displacementMapUv?`#define DISPLACEMENTMAP_UV `+r.displacementMapUv:``,r.metalnessMapUv?`#define METALNESSMAP_UV `+r.metalnessMapUv:``,r.roughnessMapUv?`#define ROUGHNESSMAP_UV `+r.roughnessMapUv:``,r.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+r.anisotropyMapUv:``,r.clearcoatMapUv?`#define CLEARCOATMAP_UV `+r.clearcoatMapUv:``,r.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+r.clearcoatNormalMapUv:``,r.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+r.clearcoatRoughnessMapUv:``,r.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+r.diffuseRoughnessMapUv:``,r.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+r.iridescenceMapUv:``,r.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+r.iridescenceThicknessMapUv:``,r.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+r.sheenColorMapUv:``,r.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+r.sheenRoughnessMapUv:``,r.specularMapUv?`#define SPECULARMAP_UV `+r.specularMapUv:``,r.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+r.specularColorMapUv:``,r.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+r.specularIntensityMapUv:``,r.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+r.transmissionMapUv:``,r.thicknessMapUv?`#define THICKNESSMAP_UV `+r.thicknessMapUv:``,r.vertexTangents&&r.flatShading===!1?`#define USE_TANGENT`:``,r.vertexNormals?`#define HAS_NORMAL`:``,r.vertexColors?`#define USE_COLOR`:``,r.vertexAlphas?`#define USE_COLOR_ALPHA`:``,r.vertexUv1s?`#define USE_UV1`:``,r.vertexUv2s?`#define USE_UV2`:``,r.vertexUv3s?`#define USE_UV3`:``,r.pointsUvs?`#define USE_POINTS_UV`:``,r.flatShading?`#define FLAT_SHADED`:``,r.skinning?`#define USE_SKINNING`:``,r.morphTargets?`#define USE_MORPHTARGETS`:``,r.morphNormals&&r.flatShading===!1?`#define USE_MORPHNORMALS`:``,r.morphColors?`#define USE_MORPHCOLORS`:``,r.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+r.morphTextureStride:``,r.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+r.morphTargetsCount:``,r.doubleSided?`#define DOUBLE_SIDED`:``,r.flipSided?`#define FLIP_SIDED`:``,r.shadowMapEnabled?`#define USE_SHADOWMAP`:``,r.shadowMapEnabled?`#define `+l:``,r.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,r.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,r.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,r.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(ar).join(`
`),_=[mr(r),`#define SHADER_TYPE `+r.shaderType,`#define SHADER_NAME `+r.shaderName,m,r.useFog&&r.fog?`#define USE_FOG`:``,r.useFog&&r.fogExp2?`#define FOG_EXP2`:``,r.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,r.map?`#define USE_MAP`:``,r.matcap?`#define USE_MATCAP`:``,r.envMap?`#define USE_ENVMAP`:``,r.envMap?`#define `+u:``,r.envMap?`#define `+d:``,r.envMap?`#define `+f:``,r.envMapPMREM?`#define ENVMAP_MAX_LOD `+r.envMapMaxLod+`.0`:``,r.envMapPMREM?`#define ENVMAP_SIZE `+r.envMapSize+`.0`:``,r.lightMap?`#define USE_LIGHTMAP`:``,r.aoMap?`#define USE_AOMAP`:``,r.bumpMap?`#define USE_BUMPMAP`:``,r.normalMap?`#define USE_NORMALMAP`:``,r.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,r.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,r.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,r.emissiveMap?`#define USE_EMISSIVEMAP`:``,r.anisotropy?`#define USE_ANISOTROPY`:``,r.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,r.clearcoat?`#define USE_CLEARCOAT`:``,r.clearcoatMap?`#define USE_CLEARCOATMAP`:``,r.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,r.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,r.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,r.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,r.dispersion?`#define USE_DISPERSION`:``,r.retroreflection?`#define USE_RETROREFLECTION`:``,r.iridescence?`#define USE_IRIDESCENCE`:``,r.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,r.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,r.specularMap?`#define USE_SPECULARMAP`:``,r.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,r.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,r.roughnessMap?`#define USE_ROUGHNESSMAP`:``,r.metalnessMap?`#define USE_METALNESSMAP`:``,r.alphaMap?`#define USE_ALPHAMAP`:``,r.alphaTest?`#define USE_ALPHATEST`:``,r.alphaHash?`#define USE_ALPHAHASH`:``,r.sheen?`#define USE_SHEEN`:``,r.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,r.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,r.transmission?`#define USE_TRANSMISSION`:``,r.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,r.thicknessMap?`#define USE_THICKNESSMAP`:``,r.vertexTangents&&r.flatShading===!1?`#define USE_TANGENT`:``,r.vertexColors||r.instancingColor?`#define USE_COLOR`:``,r.vertexAlphas||r.batchingColor?`#define USE_COLOR_ALPHA`:``,r.vertexUv1s?`#define USE_UV1`:``,r.vertexUv2s?`#define USE_UV2`:``,r.vertexUv3s?`#define USE_UV3`:``,r.pointsUvs?`#define USE_POINTS_UV`:``,r.gradientMap?`#define USE_GRADIENTMAP`:``,r.flatShading?`#define FLAT_SHADED`:``,r.doubleSided?`#define DOUBLE_SIDED`:``,r.flipSided?`#define FLIP_SIDED`:``,r.shadowMapEnabled?`#define USE_SHADOWMAP`:``,r.shadowMapEnabled?`#define `+l:``,r.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,r.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,r.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,r.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,r.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,r.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,r.toneMapping===0?``:`#define TONE_MAPPING`,r.toneMapping===0?``:q.tonemapping_pars_fragment,r.toneMapping===0?``:$n(`toneMapping`,r.toneMapping),r.dithering?`#define DITHERING`:``,r.opaque?`#define OPAQUE`:``,q.colorspace_pars_fragment,Zn(`linearToOutputTexel`,r.outputColorSpace),tr(),r.useDepthPacking?`#define DEPTH_PACKING `+r.depthPacking:``,`
`].filter(ar).join(`
`)),s=lr(s),s=or(s,r),s=sr(s,r),c=lr(c),c=or(c,r),c=sr(c,r),s=fr(s),c=fr(c),r.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,r.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,r.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let b=v+g+s,x=v+_+c,S=Wn(a,a.VERTEX_SHADER,b),C=Wn(a,a.FRAGMENT_SHADER,x);a.attachShader(h,S),a.attachShader(h,C),r.index0AttributeName===void 0?r.hasPositionAttribute===!0&&a.bindAttribLocation(h,0,`position`):a.bindAttribLocation(h,0,r.index0AttributeName),a.linkProgram(h);function w(t){if(e.debug.checkShaderErrors){let r=a.getProgramInfoLog(h)||``,i=a.getShaderInfoLog(S)||``,o=a.getShaderInfoLog(C)||``,s=r.trim(),c=i.trim(),l=o.trim(),u=!0,d=!0;if(a.getProgramParameter(h,a.LINK_STATUS)===!1){if(u=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,h,S,C);else{let e=Xn(a,S,`vertex`),n=Xn(a,C,`fragment`);y(`WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(h,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+s+`
`+e+`
`+n)}}else s===``?(c===``||l===``)&&(d=!1):n(`WebGLProgram: Program Info Log:`,s);d&&(t.diagnostics={runnable:u,programLog:s,vertexShader:{log:c,prefix:g},fragmentShader:{log:l,prefix:_}})}a.deleteShader(S),a.deleteShader(C),T=new Un(a,h),E=ir(a,h)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=r.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(h,Gn)),D},this.destroy=function(){i.releaseStatesOfProgram(this),a.deleteProgram(h),this.program=void 0},this.type=r.shaderType,this.name=r.shaderName,this.id=Kn++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=S,this.fragmentShader=C,this}var Sr=0,Cr=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new wr(e),t.set(e,n)),n}},wr=class{constructor(e){this.id=Sr++,this.code=e,this.usedTimes=0}};function Tr(e){return e===1030||e===37490||e===36285}function Er(e,t,r,i,a,o){let s=new S,c=new Cr,l=new Set,u=[],d=new Map,f=i.logarithmicDepthBuffer,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return l.add(e),e===0?`uv`:`uv${e}`}function h(a,s,u,d,h,g){let _=d.fog,v=h.geometry,y=a.isMeshStandardMaterial||a.isMeshLambertMaterial||a.isMeshPhongMaterial?d.environment:null,b=a.isMeshStandardMaterial||a.isMeshLambertMaterial&&!a.envMap||a.isMeshPhongMaterial&&!a.envMap,x=t.get(a.envMap||y,b),S=p[a.type],C=i.precision;a.precision!==null&&(C=i.getMaxPrecision(a.precision),C!==a.precision&&n(`WebGLProgram.getParameters:`,a.precision,`not supported, using`,C,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,O,ee,te;if(S){let e=Y[S];D=e.vertexShader,O=e.fragmentShader}else{D=a.vertexShader,O=a.fragmentShader;let e=c.getVertexShaderStage(a),t=c.getFragmentShaderStage(a);c.update(a,e,t),ee=e.id,te=t.id}let ne=e.getRenderTarget(),k=e.state.buffers.depth.getReversed(),re=h.isInstancedMesh===!0,ie=h.isBatchedMesh===!0,A=!!a.map,j=!!a.matcap,M=!!x,ae=M&&x.isPMREMTexture===!0,oe=!!a.aoMap,se=!!a.lightMap,ce=!!a.bumpMap&&a.wireframe===!1,N=!!a.normalMap,le=!!a.displacementMap,P=!!a.emissiveMap,F=!!a.metalnessMap,ue=!!a.roughnessMap,de=a.anisotropy>0,fe=a.clearcoat>0,pe=a.diffuseRoughness>0,I=a.dispersion>0,me=a.retroreflectivity>0,he=a.iridescence>0,L=a.sheen>0,ge=a.transmission>0,_e=de&&!!a.anisotropyMap,ve=fe&&!!a.clearcoatMap,ye=fe&&!!a.clearcoatNormalMap,R=fe&&!!a.clearcoatRoughnessMap,z=pe&&!!a.diffuseRoughnessMap,be=he&&!!a.iridescenceMap,xe=he&&!!a.iridescenceThicknessMap,Se=L&&!!a.sheenColorMap,Ce=L&&!!a.sheenRoughnessMap,we=!!a.specularMap,Te=!!a.specularColorMap,Ee=!!a.specularIntensityMap,De=ge&&!!a.transmissionMap,Oe=ge&&!!a.thicknessMap,ke=!!a.gradientMap,Ae=!!a.alphaMap,je=a.alphaTest>0,Me=!!a.alphaHash,Ne=!!a.extensions,Pe=0;a.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(Pe=e.toneMapping);let Fe=ae?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,Ie={shaderID:S,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:ee,customFragmentShaderID:te,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:C,batching:ie,batchingColor:ie&&h._colorsTexture!==null,instancing:re,instancingColor:re&&h.instanceColor!==null,instancingMorph:re&&h.morphTexture!==null,outputColorSpace:ne===null?e.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:U.workingColorSpace,alphaToCoverage:!!a.alphaToCoverage,map:A,matcap:j,envMap:M,envMapMode:M&&x.mapping,envMapPMREM:ae,envMapMaxLod:ae?Fe.length-1:null,envMapSize:ae?Fe[0].width:null,aoMap:oe,lightMap:se,bumpMap:ce,normalMap:N,displacementMap:le,emissiveMap:P,normalMapObjectSpace:N&&a.normalMapType===1,normalMapTangentSpace:N&&a.normalMapType===0,packedNormalMap:N&&a.normalMapType===0&&Tr(a.normalMap.format),metalnessMap:F,roughnessMap:ue,anisotropy:de,anisotropyMap:_e,clearcoat:fe,clearcoatMap:ve,clearcoatNormalMap:ye,clearcoatRoughnessMap:R,diffuseRoughness:pe,diffuseRoughnessMap:z,dispersion:I,retroreflection:me,iridescence:he,iridescenceMap:be,iridescenceThicknessMap:xe,sheen:L,sheenColorMap:Se,sheenRoughnessMap:Ce,specularMap:we,specularColorMap:Te,specularIntensityMap:Ee,transmission:ge,transmissionMap:De,thicknessMap:Oe,gradientMap:ke,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:Ae,alphaTest:je,alphaHash:Me,combine:a.combine,mapUv:A&&m(a.map.channel),aoMapUv:oe&&m(a.aoMap.channel),lightMapUv:se&&m(a.lightMap.channel),bumpMapUv:ce&&m(a.bumpMap.channel),normalMapUv:N&&m(a.normalMap.channel),displacementMapUv:le&&m(a.displacementMap.channel),emissiveMapUv:P&&m(a.emissiveMap.channel),metalnessMapUv:F&&m(a.metalnessMap.channel),roughnessMapUv:ue&&m(a.roughnessMap.channel),anisotropyMapUv:_e&&m(a.anisotropyMap.channel),clearcoatMapUv:ve&&m(a.clearcoatMap.channel),clearcoatNormalMapUv:ye&&m(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:R&&m(a.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:z&&m(a.diffuseRoughnessMap.channel),iridescenceMapUv:be&&m(a.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&m(a.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&m(a.sheenColorMap.channel),sheenRoughnessMapUv:Ce&&m(a.sheenRoughnessMap.channel),specularMapUv:we&&m(a.specularMap.channel),specularColorMapUv:Te&&m(a.specularColorMap.channel),specularIntensityMapUv:Ee&&m(a.specularIntensityMap.channel),transmissionMapUv:De&&m(a.transmissionMap.channel),thicknessMapUv:Oe&&m(a.thicknessMap.channel),alphaMapUv:Ae&&m(a.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(N||de),vertexNormals:!!v.attributes.normal,vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(A||Ae),fog:!!_,useFog:a.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:a.wireframe===!1&&(a.flatShading===!0||v.attributes.normal===void 0&&N===!1&&(a.isMeshLambertMaterial||a.isMeshPhongMaterial||a.isMeshStandardMaterial||a.isMeshPhysicalMaterial)),sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:k,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:s.sun.length,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numSunLightShadows:s.sunShadowMap.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numLightProbeGrids:g.filter(e=>e.texture!==null).length,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:Pe,decodeVideoTexture:A&&a.map.isVideoTexture===!0&&U.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:P&&a.emissiveMap.isVideoTexture===!0&&U.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:Ne&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ne&&a.extensions.multiDraw===!0||ie)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return Ie.vertexUv1s=l.has(1),Ie.vertexUv2s=l.has(2),Ie.vertexUv3s=l.has(3),l.clear(),Ie}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){s.disableAll(),t.instancing&&s.enable(0),t.instancingColor&&s.enable(1),t.instancingMorph&&s.enable(2),t.matcap&&s.enable(3),t.envMap&&s.enable(4),t.normalMapObjectSpace&&s.enable(5),t.normalMapTangentSpace&&s.enable(6),t.clearcoat&&s.enable(7),t.iridescence&&s.enable(8),t.alphaTest&&s.enable(9),t.vertexColors&&s.enable(10),t.vertexAlphas&&s.enable(11),t.vertexUv1s&&s.enable(12),t.vertexUv2s&&s.enable(13),t.vertexUv3s&&s.enable(14),t.vertexTangents&&s.enable(15),t.anisotropy&&s.enable(16),t.alphaHash&&s.enable(17),t.batching&&s.enable(18),t.dispersion&&s.enable(19),t.retroreflection&&s.enable(24),t.diffuseRoughness&&s.enable(25),t.batchingColor&&s.enable(20),t.gradientMap&&s.enable(21),t.packedNormalMap&&s.enable(22),t.vertexNormals&&s.enable(23),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reversedDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),t.numLightProbeGrids>0&&s.enable(22),t.hasPositionAttribute&&s.enable(23),e.push(s.mask)}function y(e){let t=p[e.type],n;if(t){let e=Y[t];n=C.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=d.get(n);return r===void 0?(r=new xr(e,n,t,a),u.push(r),d.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),d.delete(e.cacheKey),e.destroy()}}function w(e){c.remove(e)}function T(){c.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:w,programs:u,dispose:T}}function Dr(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Or(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function kr(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Ar(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Or),r.length>1&&r.sort(t||kr),i.length>1&&i.sort(t||kr)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function jr(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Ar,e.set(t,[i])):n>=r.length?(i=new Ar,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Mr(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new O,color:new R};break;case`SpotLight`:n={position:new O,direction:new O,color:new R,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new O,color:new R,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new O,skyColor:new R,groundColor:new R};break;case`RectAreaLight`:n={color:new R,position:new O,halfWidth:new O,halfHeight:new O}}return e[t.id]=n,n}}}function Nr(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new b};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new b};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new b,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Pr=0;function Fr(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Ir(e){let t=new Mr,n=Nr(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new O);let i=new O,a=new _,o=new _;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Fr);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=J.LTC_FLOAT_1,r.rectAreaLTC2=J.LTC_FLOAT_2):(r.rectAreaLTC1=J.LTC_HALF_1,r.rectAreaLTC2=J.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Pr++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Lr(e){let t=new Ir(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function Rr(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Lr(e),t.set(n,[a])):r>=i.length?(a=new Lr(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var zr=`void main() {
gl_Position = vec4( position, 1.0 );
}`,Br=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
const float samples = float( VSM_SAMPLES );
float mean = 0.0;
float squared_mean = 0.0;
float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
for ( float i = 0.0; i < samples; i ++ ) {
float uvOffset = uvStart + i * uvStride;
#ifdef HORIZONTAL_PASS
vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
mean += distribution.x;
squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
#else
float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
mean += depth;
squared_mean += depth * depth;
#endif
}
mean = mean / samples;
squared_mean = squared_mean / samples;
float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Vr=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],Hr=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],Ur=new _,Wr=new O,Gr=new O;function Kr(e,t,r){let i=new Ge,a=new b,o=new b,s=new qe,c=new ue,u=new D,d={},f=r.maxTextureSize,p={0:1,1:0,2:2},m=new Pe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new b},radius:{value:4}},vertexShader:zr,fragmentShader:Br}),g=m.clone();g.defines.HORIZONTAL_PASS=1;let _=new se;_.setAttribute(`position`,new h(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new N(_,m),y=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,r,c){if(y.enabled===!1||y.autoUpdate===!1&&y.needsUpdate===!1||t.length===0)return;this.type===2&&(n(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let h=S!==this.type;h&&r.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){n(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;a.copy(p.mapSize);let g=p.getFrameExtents();a.multiply(g),o.copy(p.mapSize),(a.x>f||a.y>f)&&(a.x>f&&(o.x=Math.floor(f/g.x),a.x=o.x*g.x,p.mapSize.x=o.x),a.y>f&&(o.y=Math.floor(f/g.y),a.y=o.y*g.y,p.mapSize.y=o.y));let _=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=_,p.map===null||h===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){n(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new ie(a.x,a.y,{format:P,type:l,minFilter:Je,magFilter:Je,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new z(a.x,a.y,Ke),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=W,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=Le,p.map.depthTexture.magFilter=Le}else d.isPointLight?(p.map=new lt(a.x),p.map.depthTexture=new Te(a.x,x)):(p.map=new ie(a.x,a.y),p.map.depthTexture=new z(a.x,a.y,x)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=W,this.type===1?(p.map.depthTexture.compareFunction=_?518:515,p.map.depthTexture.minFilter=Je,p.map.depthTexture.magFilter=Je):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=Le,p.map.depthTexture.magFilter=Le);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==a.x||p.map.height!==a.y)&&p.map.setSize(a.x,a.y);let v=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,c);let y=p.camera.layers.mask&4294967294?p.camera.layers:c.layers;for(let t=0;t<v;t++){let n=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Wr.setFromMatrixPosition(d.matrixWorld),e.position.copy(Wr),Gr.copy(e.position),Gr.add(Vr[t]),e.up.copy(Hr[t]),e.lookAt(Gr),e.updateMatrixWorld(),n.makeTranslation(-Wr.x,-Wr.y,-Wr.z),Ur.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(Ur,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),m.viewport(s)}i=p.getFrustum(t),T(r,c,n,d,y,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,c),p.needsUpdate=!1}S=this.type,y.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let i=t.update(v);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,g.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,g.needsUpdate=!0),n.mapPass===null?n.mapPass=new ie(a.x,a.y,{format:P,type:l}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,m,v,null),g.uniforms.shadow_pass.value=n.mapPass.texture,g.uniforms.resolution.value.set(n.map.width,n.map.height),g.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,g,v,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:c,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,r,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(i))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let i=t.update(n),s=n.material;if(Array.isArray(s)){let t=i.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,r,a,i,t,u),e.renderBufferDirect(a,null,i,t,n,u),n.onAfterShadow(e,n,r,a,i,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,r,a,i,t,null),e.renderBufferDirect(a,null,i,t,n,null),n.onAfterShadow(e,n,r,a,i,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],r,a,o,s,c)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function qr(e,t){function n(){let t=!1,n=new qe,r=null,i=new qe(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?F(e.DEPTH_TEST):ue(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=fe[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?F(e.STENCIL_TEST):ue(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,b=null,x=null,S=null,C=null,w=null,T=new R(0,0,0),E=0,D=!1,O=null,ee=null,te=null,ne=null,k=null,re=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ie=!1,A=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),ie=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(j)[1]),ie=A>=1);let M=null,ae={},oe=e.getParameter(e.SCISSOR_BOX),se=e.getParameter(e.VIEWPORT),ce=new qe().fromArray(oe),N=new qe().fromArray(se);function le(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let P={};P[e.TEXTURE_2D]=le(e.TEXTURE_2D,e.TEXTURE_2D,1),P[e.TEXTURE_CUBE_MAP]=le(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),P[e.TEXTURE_2D_ARRAY]=le(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),P[e.TEXTURE_3D]=le(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),F(e.DEPTH_TEST),o.setFunc(3),_e(!1),ve(1),F(e.CULL_FACE),L(0);function F(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ue(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function de(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function pe(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function I(t){return h!==t&&(e.useProgram(t),h=t,!0)}let me={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};me[103]=e.MIN,me[104]=e.MAX;let he={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function L(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ue(e.BLEND),g=!1);else if(g===!1&&(F(e.BLEND),g=!0),t!==5){if(t!==_||u!==D){if((v!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,S=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:y(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:y(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:y(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:y(`WebGLState: Invalid blending: `,t)}b=null,x=null,C=null,w=null,T.set(0,0,0),E=0,_=t,D=u}}else a||=n,o||=r,s||=i,(n!==v||a!==S)&&(e.blendEquationSeparate(me[n],me[a]),v=n,S=a),(r!==b||i!==x||o!==C||s!==w)&&(e.blendFuncSeparate(he[r],he[i],he[o],he[s]),b=r,x=i,C=o,w=s),(c.equals(T)===!1||l!==E)&&(e.blendColor(c.r,c.g,c.b,l),T.copy(c),E=l),_=t,D=!1}function ge(t,n){t.side===2?ue(e.CULL_FACE):F(e.CULL_FACE);let r=t.side===1;n&&(r=!r),_e(r),t.blending===1&&t.transparent===!1?L(0):L(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),z(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?F(e.SAMPLE_ALPHA_TO_COVERAGE):ue(e.SAMPLE_ALPHA_TO_COVERAGE)}function _e(t){O!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),O=t)}function ve(t){t===0?ue(e.CULL_FACE):(F(e.CULL_FACE),t!==ee&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),ee=t}function ye(t){t!==te&&(ie&&e.lineWidth(t),te=t)}function z(t,n,r){t?(F(e.POLYGON_OFFSET_FILL),(ne!==n||k!==r)&&(ne=n,k=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ue(e.POLYGON_OFFSET_FILL)}function be(t){t?F(e.SCISSOR_TEST):ue(e.SCISSOR_TEST)}function xe(t){t===void 0&&(t=e.TEXTURE0+re-1),M!==t&&(e.activeTexture(t),M=t)}function Se(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+re-1:M);let i=ae[r];i===void 0&&(i={type:void 0,texture:void 0},ae[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||P[t]),i.type=t,i.texture=n)}function Ce(){let t=ae[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function we(){try{e.compressedTexImage2D(...arguments)}catch(e){y(`WebGLState:`,e)}}function Te(){try{e.compressedTexImage3D(...arguments)}catch(e){y(`WebGLState:`,e)}}function Ee(){try{e.texSubImage2D(...arguments)}catch(e){y(`WebGLState:`,e)}}function De(){try{e.texSubImage3D(...arguments)}catch(e){y(`WebGLState:`,e)}}function Oe(){try{e.compressedTexSubImage2D(...arguments)}catch(e){y(`WebGLState:`,e)}}function ke(){try{e.compressedTexSubImage3D(...arguments)}catch(e){y(`WebGLState:`,e)}}function Ae(){try{e.texStorage2D(...arguments)}catch(e){y(`WebGLState:`,e)}}function je(){try{e.texStorage3D(...arguments)}catch(e){y(`WebGLState:`,e)}}function Me(){try{e.texImage2D(...arguments)}catch(e){y(`WebGLState:`,e)}}function Ne(){try{e.texImage3D(...arguments)}catch(e){y(`WebGLState:`,e)}}function Pe(t){return d[t]===void 0?e.getParameter(t):d[t]}function Fe(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ie(t){ce.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ce.copy(t))}function B(t){N.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),N.copy(t))}function Le(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Re(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function V(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},M=null,ae={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,b=null,x=null,S=null,C=null,w=null,T=new R(0,0,0),E=0,D=!1,O=null,ee=null,te=null,ne=null,k=null,ce.set(0,0,e.canvas.width,e.canvas.height),N.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:F,disable:ue,bindFramebuffer:de,drawBuffers:pe,useProgram:I,setBlending:L,setMaterial:ge,setFlipSided:_e,setCullFace:ve,setLineWidth:ye,setPolygonOffset:z,setScissorTest:be,activeTexture:xe,bindTexture:Se,unbindTexture:Ce,compressedTexImage2D:we,compressedTexImage3D:Te,texImage2D:Me,texImage3D:Ne,pixelStorei:Fe,getParameter:Pe,updateUBOMapping:Le,uniformBlockBinding:Re,texStorage2D:Ae,texStorage3D:je,texSubImage2D:Ee,texSubImage3D:De,compressedTexSubImage2D:Oe,compressedTexSubImage3D:ke,scissor:Ie,viewport:B,reset:V}}function Jr(t,r,i,a,s,c,l){let u=r.has(`WEBGL_multisampled_render_to_texture`)?r.get(`WEBGL_multisampled_render_to_texture`):null,f=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),p=new b,m=new WeakMap,h=new Set,_,v=new WeakMap,x=new Set,S=new FinalizationRegistry(e=>x.delete(e)),C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):d(`canvas`)}function T(e,t,r){let i=1,a=H(e);if((a.width>r||a.height>r)&&(i=r/Math.max(a.width,a.height)),i<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let r=Math.floor(i*a.width),o=Math.floor(i*a.height);_===void 0&&(_=w(r,o));let s=t?w(r,o):_;return s.width=r,s.height=o,s.getContext(`2d`).drawImage(e,0,0,r,o),n(`WebGLRenderer: Texture has been resized from (`+a.width+`x`+a.height+`) to (`+r+`x`+o+`).`),s}return`data`in e&&n(`WebGLRenderer: Image in DataTexture is too big (`+a.width+`x`+a.height+`).`),e}return e}function E(e){return e.generateMipmaps}function D(e){t.generateMipmap(e)}function O(e){return e.isWebGLCubeRenderTarget?t.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?t.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?t.TEXTURE_2D_ARRAY:t.TEXTURE_2D}function ee(e,i,a,o,s,c=!1){if(e!==null){if(t[e]!==void 0)return t[e];n(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let l;o&&(l=r.get(`EXT_texture_norm16`),l||n(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let u=i;if(i===t.RED&&(a===t.FLOAT&&(u=t.R32F),a===t.HALF_FLOAT&&(u=t.R16F),a===t.UNSIGNED_BYTE&&(u=t.R8),a===t.UNSIGNED_SHORT&&l&&(u=l.R16_EXT),a===t.SHORT&&l&&(u=l.R16_SNORM_EXT)),i===t.RED_INTEGER&&(a===t.UNSIGNED_BYTE&&(u=t.R8UI),a===t.UNSIGNED_SHORT&&(u=t.R16UI),a===t.UNSIGNED_INT&&(u=t.R32UI),a===t.BYTE&&(u=t.R8I),a===t.SHORT&&(u=t.R16I),a===t.INT&&(u=t.R32I)),i===t.RG&&(a===t.FLOAT&&(u=t.RG32F),a===t.HALF_FLOAT&&(u=t.RG16F),a===t.UNSIGNED_BYTE&&(u=t.RG8),a===t.UNSIGNED_SHORT&&l&&(u=l.RG16_EXT),a===t.SHORT&&l&&(u=l.RG16_SNORM_EXT)),i===t.RG_INTEGER&&(a===t.UNSIGNED_BYTE&&(u=t.RG8UI),a===t.UNSIGNED_SHORT&&(u=t.RG16UI),a===t.UNSIGNED_INT&&(u=t.RG32UI),a===t.BYTE&&(u=t.RG8I),a===t.SHORT&&(u=t.RG16I),a===t.INT&&(u=t.RG32I)),i===t.RGB_INTEGER&&(a===t.UNSIGNED_BYTE&&(u=t.RGB8UI),a===t.UNSIGNED_SHORT&&(u=t.RGB16UI),a===t.UNSIGNED_INT&&(u=t.RGB32UI),a===t.BYTE&&(u=t.RGB8I),a===t.SHORT&&(u=t.RGB16I),a===t.INT&&(u=t.RGB32I)),i===t.RGBA_INTEGER&&(a===t.UNSIGNED_BYTE&&(u=t.RGBA8UI),a===t.UNSIGNED_SHORT&&(u=t.RGBA16UI),a===t.UNSIGNED_INT&&(u=t.RGBA32UI),a===t.BYTE&&(u=t.RGBA8I),a===t.SHORT&&(u=t.RGBA16I),a===t.INT&&(u=t.RGBA32I)),i===t.RGB&&(a===t.UNSIGNED_SHORT&&l&&(u=l.RGB16_EXT),a===t.SHORT&&l&&(u=l.RGB16_SNORM_EXT),a===t.UNSIGNED_INT_5_9_9_9_REV&&(u=t.RGB9_E5),a===t.UNSIGNED_INT_10F_11F_11F_REV&&(u=t.R11F_G11F_B10F)),i===t.RGBA){let e=c?re:U.getTransfer(s);a===t.FLOAT&&(u=t.RGBA32F),a===t.HALF_FLOAT&&(u=t.RGBA16F),a===t.UNSIGNED_BYTE&&(u=e===`srgb`?t.SRGB8_ALPHA8:t.RGBA8),a===t.UNSIGNED_SHORT&&l&&(u=l.RGBA16_EXT),a===t.SHORT&&l&&(u=l.RGBA16_SNORM_EXT),a===t.UNSIGNED_SHORT_4_4_4_4&&(u=t.RGBA4),a===t.UNSIGNED_SHORT_5_5_5_1&&(u=t.RGB5_A1)}return(u===t.R16F||u===t.R32F||u===t.RG16F||u===t.RG32F||u===t.RGBA16F||u===t.RGBA32F)&&r.get(`EXT_color_buffer_float`),u}function te(e,r){let i;return e?r===null||r===1014||r===1020?i=t.DEPTH24_STENCIL8:r===1015?i=t.DEPTH32F_STENCIL8:r===1012&&(i=t.DEPTH24_STENCIL8,n(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):r===null||r===1014||r===1020?i=t.DEPTH_COMPONENT24:r===1015?i=t.DEPTH_COMPONENT32F:r===1012&&(i=t.DEPTH_COMPONENT16),i}function ne(e,t){return E(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function k(e){let t=new WeakRef(e);a.get(e).__ref=t,x.add(t),S.register(e,t,t)}function ie(e){let t=a.get(e).__ref;t!==void 0&&(x.delete(t),S.unregister(t))}function j(e){ae(e.target)}function M(e){oe(e.target)}function ae(e){e.removeEventListener(`dispose`,j),ie(e),ce(e),e.isVideoTexture&&m.delete(e),e.isHTMLTexture&&h.delete(e)}function oe(e){e.removeEventListener(`dispose`,M),ie(e),le(e)}function se(){for(let e of x){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?oe(t):ae(t))}x.clear(),h.clear()}function ce(e){let t=a.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=v.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&N(e),Object.keys(r).length===0&&v.delete(n)}a.remove(e)}function N(e){let n=a.get(e);t.deleteTexture(n.__webglTexture);let r=e.source,i=v.get(r);delete i[n.__cacheKey],l.memory.textures--}function le(e){let n=a.get(e);n.__depthDisposeCallback&&n.__depthDisposeCallback();let r=e.depthTexture;if(r&&r.renderTarget===e&&ae(r),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(n.__webglFramebuffer[e]))for(let r=0;r<n.__webglFramebuffer[e].length;r++)t.deleteFramebuffer(n.__webglFramebuffer[e][r]);else t.deleteFramebuffer(n.__webglFramebuffer[e]);n.__webglDepthbuffer&&t.deleteRenderbuffer(n.__webglDepthbuffer[e])}else{if(Array.isArray(n.__webglFramebuffer))for(let e=0;e<n.__webglFramebuffer.length;e++)t.deleteFramebuffer(n.__webglFramebuffer[e]);else t.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&t.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&t.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let e=0;e<n.__webglColorRenderbuffer.length;e++)n.__webglColorRenderbuffer[e]&&t.deleteRenderbuffer(n.__webglColorRenderbuffer[e]);n.__webglDepthRenderbuffer&&t.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=e.textures;for(let e=0,n=i.length;e<n;e++){let n=a.get(i[e]);n.__webglTexture&&(t.deleteTexture(n.__webglTexture),l.memory.textures--),a.remove(i[e])}a.remove(e)}let P=0;function F(){P=0}function ue(){return P}function fe(e){P=e}function pe(){let e=P;return e>=s.maxTextures&&n(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+s.maxTextures),P+=1,e}function I(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function me(e,r){let o=a.get(e);if(e.isVideoTexture&&V(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&o.__version!==e.version){let t=e.image;if(t===null)n(`WebGLRenderer: Texture marked for update but no image data found.`);else if(t.complete===!1)n(`WebGLRenderer: Texture marked for update but image is incomplete`);else{Te(o,e,r);return}}else e.isExternalTexture&&(o.__webglTexture=e.sourceTexture?e.sourceTexture:null);i.bindTexture(t.TEXTURE_2D,o.__webglTexture,t.TEXTURE0+r)}function he(e,n){let r=a.get(e);e.isRenderTargetTexture===!1&&e.version>0&&r.__version!==e.version?Te(r,e,n):(e.isExternalTexture&&(r.__webglTexture=e.sourceTexture?e.sourceTexture:null),i.bindTexture(t.TEXTURE_2D_ARRAY,r.__webglTexture,t.TEXTURE0+n))}function L(e,n){let r=a.get(e);e.isRenderTargetTexture===!1&&e.version>0&&r.__version!==e.version?Te(r,e,n):i.bindTexture(t.TEXTURE_3D,r.__webglTexture,t.TEXTURE0+n)}function ge(e,n){let r=a.get(e);e.version>0&&r.__version!==e.version?Ee(r,e,n):i.bindTexture(t.TEXTURE_CUBE_MAP,r.__webglTexture,t.TEXTURE0+n)}let ve={[we]:t.REPEAT,[e]:t.CLAMP_TO_EDGE,[Me]:t.MIRRORED_REPEAT},ye={[Le]:t.NEAREST,[de]:t.NEAREST_MIPMAP_NEAREST,[Ce]:t.NEAREST_MIPMAP_LINEAR,[Je]:t.LINEAR,[A]:t.LINEAR_MIPMAP_NEAREST,[o]:t.LINEAR_MIPMAP_LINEAR},R={512:t.NEVER,519:t.ALWAYS,513:t.LESS,515:t.LEQUAL,514:t.EQUAL,518:t.GEQUAL,516:t.GREATER,517:t.NOTEQUAL};function z(e,i){if(i.type===1015&&r.has(`OES_texture_float_linear`)===!1&&(i.magFilter===1006||i.magFilter===1007||i.magFilter===1005||i.magFilter===1008||i.minFilter===1006||i.minFilter===1007||i.minFilter===1005||i.minFilter===1008)&&n(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),t.texParameteri(e,t.TEXTURE_WRAP_S,ve[i.wrapS]),t.texParameteri(e,t.TEXTURE_WRAP_T,ve[i.wrapT]),(e===t.TEXTURE_3D||e===t.TEXTURE_2D_ARRAY)&&t.texParameteri(e,t.TEXTURE_WRAP_R,ve[i.wrapR]),t.texParameteri(e,t.TEXTURE_MAG_FILTER,ye[i.magFilter]),t.texParameteri(e,t.TEXTURE_MIN_FILTER,ye[i.minFilter]),i.compareFunction&&(t.texParameteri(e,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(e,t.TEXTURE_COMPARE_FUNC,R[i.compareFunction])),r.has(`EXT_texture_filter_anisotropic`)===!0){if(i.magFilter===1003||i.minFilter!==1005&&i.minFilter!==1008||i.type===1015&&r.has(`OES_texture_float_linear`)===!1)return;if(i.anisotropy>1||a.get(i).__currentAnisotropy){let n=r.get(`EXT_texture_filter_anisotropic`);t.texParameterf(e,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(i.anisotropy,s.getMaxAnisotropy())),a.get(i).__currentAnisotropy=i.anisotropy}}}function be(e,n){let r=!1;e.__webglInit===void 0&&(e.__webglInit=!0,n.addEventListener(`dispose`,j),k(n));let i=n.source,a=v.get(i);a===void 0&&(a={},v.set(i,a));let o=I(n);if(o!==e.__cacheKey){a[o]===void 0&&(a[o]={texture:t.createTexture(),usedTimes:0},l.memory.textures++,r=!0),a[o].usedTimes++;let i=a[e.__cacheKey];i!==void 0&&(a[e.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),e.__cacheKey=o,e.__webglTexture=a[o].texture}return r}function xe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function Se(e,n,r,a){let o=e.updateRanges;if(o.length===0)i.texSubImage2D(t.TEXTURE_2D,0,0,0,n.width,n.height,r,a,n.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],r=o[e],i=t.start+t.count,a=xe(r.start,n.width,4),c=xe(t.start,n.width,4);r.start<=i+1&&a===c&&xe(r.start+r.count-1,n.width,4)===a?t.count=Math.max(t.count,r.start+r.count-t.start):(++s,o[s]=r)}o.length=s+1;let c=i.getParameter(t.UNPACK_ROW_LENGTH),l=i.getParameter(t.UNPACK_SKIP_PIXELS),u=i.getParameter(t.UNPACK_SKIP_ROWS);i.pixelStorei(t.UNPACK_ROW_LENGTH,n.width);for(let e=0,s=o.length;e<s;e++){let s=o[e],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%n.width,d=Math.floor(c/n.width),f=l;i.pixelStorei(t.UNPACK_SKIP_PIXELS,u),i.pixelStorei(t.UNPACK_SKIP_ROWS,d),i.texSubImage2D(t.TEXTURE_2D,0,u,d,f,1,r,a,n.data)}e.clearUpdateRanges(),i.pixelStorei(t.UNPACK_ROW_LENGTH,c),i.pixelStorei(t.UNPACK_SKIP_PIXELS,l),i.pixelStorei(t.UNPACK_SKIP_ROWS,u)}}function Te(e,r,o){let l=t.TEXTURE_2D;(r.isDataArrayTexture||r.isCompressedArrayTexture)&&(l=t.TEXTURE_2D_ARRAY),r.isData3DTexture&&(l=t.TEXTURE_3D);let u=be(e,r),d=r.source;i.bindTexture(l,e.__webglTexture,t.TEXTURE0+o);let f=a.get(d);if(d.version!==f.__version||u===!0){if(i.activeTexture(t.TEXTURE0+o),!(typeof ImageBitmap<`u`&&r.image instanceof ImageBitmap)){let e=U.getPrimaries(U.workingColorSpace),n=r.colorSpace===``?null:U.getPrimaries(r.colorSpace),a=r.colorSpace===``||e===n?t.NONE:t.BROWSER_DEFAULT_WEBGL;i.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,r.flipY),i.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,r.premultiplyAlpha),i.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,a)}i.pixelStorei(t.UNPACK_ALIGNMENT,r.unpackAlignment);let e=T(r.image,!1,s.maxTextureSize);e=ze(r,e);let a=c.convert(r.format,r.colorSpace),p=c.convert(r.type),m=ee(r.internalFormat,a,p,r.normalized,r.colorSpace,r.isVideoTexture);z(l,r);let _,v=r.mipmaps,y=r.isVideoTexture!==!0,b=f.__version===void 0||u===!0,x=d.dataReady,S=ne(r,e);if(r.isDepthTexture)m=te(r.format===_e,r.type),b&&(y?i.texStorage2D(t.TEXTURE_2D,1,m,e.width,e.height):i.texImage2D(t.TEXTURE_2D,0,m,e.width,e.height,0,a,p,null));else if(r.isDataTexture){if(v.length>0){y&&b&&i.texStorage2D(t.TEXTURE_2D,S,m,v[0].width,v[0].height);for(let e=0,n=v.length;e<n;e++)_=v[e],y?x&&i.texSubImage2D(t.TEXTURE_2D,e,0,0,_.width,_.height,a,p,_.data):i.texImage2D(t.TEXTURE_2D,e,m,_.width,_.height,0,a,p,_.data);r.generateMipmaps=!1}else y?(b&&i.texStorage2D(t.TEXTURE_2D,S,m,e.width,e.height),x&&Se(r,e,a,p)):i.texImage2D(t.TEXTURE_2D,0,m,e.width,e.height,0,a,p,e.data)}else if(r.isCompressedTexture){if(r.isCompressedArrayTexture){y&&b&&i.texStorage3D(t.TEXTURE_2D_ARRAY,S,m,v[0].width,v[0].height,e.depth);for(let o=0,s=v.length;o<s;o++)if(_=v[o],r.format!==1023){if(a!==null){if(y){if(x){if(r.layerUpdates.size>0){let e=g(_.width,_.height,r.format,r.type);for(let n of r.layerUpdates){let r=_.data.subarray(n*e/_.data.BYTES_PER_ELEMENT,(n+1)*e/_.data.BYTES_PER_ELEMENT);i.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,o,0,0,n,_.width,_.height,1,a,r)}}else i.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,o,0,0,0,_.width,_.height,e.depth,a,_.data)}}else i.compressedTexImage3D(t.TEXTURE_2D_ARRAY,o,m,_.width,_.height,e.depth,0,_.data,0,0)}else n(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else y?x&&i.texSubImage3D(t.TEXTURE_2D_ARRAY,o,0,0,0,_.width,_.height,e.depth,a,p,_.data):i.texImage3D(t.TEXTURE_2D_ARRAY,o,m,_.width,_.height,e.depth,0,a,p,_.data);r.layerUpdates.size>0&&r.clearLayerUpdates()}else{y&&b&&i.texStorage2D(t.TEXTURE_2D,S,m,v[0].width,v[0].height);for(let e=0,o=v.length;e<o;e++)_=v[e],r.format===1023?y?x&&i.texSubImage2D(t.TEXTURE_2D,e,0,0,_.width,_.height,a,p,_.data):i.texImage2D(t.TEXTURE_2D,e,m,_.width,_.height,0,a,p,_.data):a===null?n(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):y?x&&i.compressedTexSubImage2D(t.TEXTURE_2D,e,0,0,_.width,_.height,a,_.data):i.compressedTexImage2D(t.TEXTURE_2D,e,m,_.width,_.height,0,_.data)}}else if(r.isDataArrayTexture){if(y){if(b&&i.texStorage3D(t.TEXTURE_2D_ARRAY,S,m,e.width,e.height,e.depth),x){if(r.layerUpdates.size>0){let n=g(e.width,e.height,r.format,r.type);for(let o of r.layerUpdates){let r=e.data.subarray(o*n/e.data.BYTES_PER_ELEMENT,(o+1)*n/e.data.BYTES_PER_ELEMENT);i.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,o,e.width,e.height,1,a,p,r)}r.clearLayerUpdates()}else i.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,e.width,e.height,e.depth,a,p,e.data)}}else i.texImage3D(t.TEXTURE_2D_ARRAY,0,m,e.width,e.height,e.depth,0,a,p,e.data)}else if(r.isData3DTexture)y?(b&&i.texStorage3D(t.TEXTURE_3D,S,m,e.width,e.height,e.depth),x&&i.texSubImage3D(t.TEXTURE_3D,0,0,0,0,e.width,e.height,e.depth,a,p,e.data)):i.texImage3D(t.TEXTURE_3D,0,m,e.width,e.height,e.depth,0,a,p,e.data);else if(r.isFramebufferTexture){if(b){if(y)i.texStorage2D(t.TEXTURE_2D,S,m,e.width,e.height);else{let n=e.width,r=e.height;for(let e=0;e<S;e++)i.texImage2D(t.TEXTURE_2D,e,m,n,r,0,a,p,null),n>>=1,r>>=1}}}else if(r.isHTMLTexture){if(`texElementImage2D`in t){let n=t.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),e.parentNode!==n){n.appendChild(e),h.add(r),n.onpaint=e=>{let t=e.changedElements;for(let e of h)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(t.texElementImage2D.length===3)t.texElementImage2D(t.TEXTURE_2D,t.RGBA8,e);else{let n=t.RGBA,r=t.RGBA,i=t.UNSIGNED_BYTE;t.texElementImage2D(t.TEXTURE_2D,0,n,r,i,e)}t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)}}else if(v.length>0){if(y&&b){let e=H(v[0]);i.texStorage2D(t.TEXTURE_2D,S,m,e.width,e.height)}for(let e=0,n=v.length;e<n;e++)_=v[e],y?x&&i.texSubImage2D(t.TEXTURE_2D,e,0,0,a,p,_):i.texImage2D(t.TEXTURE_2D,e,m,a,p,_);r.generateMipmaps=!1}else if(y){if(b){let n=H(e);i.texStorage2D(t.TEXTURE_2D,S,m,n.width,n.height)}x&&i.texSubImage2D(t.TEXTURE_2D,0,0,0,a,p,e)}else i.texImage2D(t.TEXTURE_2D,0,m,a,p,e);E(r)&&r.mipmapsAutoUpdate===!0&&D(l),f.__version=d.version,r.onUpdate&&r.onUpdate(r)}e.__version=r.version}function Ee(e,r,o){if(r.image.length!==6)return;let l=be(e,r),u=r.source;i.bindTexture(t.TEXTURE_CUBE_MAP,e.__webglTexture,t.TEXTURE0+o);let d=a.get(u);if(u.version!==d.__version||l===!0){i.activeTexture(t.TEXTURE0+o);let e=U.getPrimaries(U.workingColorSpace),a=r.colorSpace===``?null:U.getPrimaries(r.colorSpace),f=r.colorSpace===``||e===a?t.NONE:t.BROWSER_DEFAULT_WEBGL;i.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,r.flipY),i.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,r.premultiplyAlpha),i.pixelStorei(t.UNPACK_ALIGNMENT,r.unpackAlignment),i.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=r.isCompressedTexture||r.image[0].isCompressedTexture,m=r.image[0]&&r.image[0].isDataTexture,h=[];for(let e=0;e<6;e++)!p&&!m?h[e]=T(r.image[e],!0,s.maxCubemapSize):h[e]=m?r.image[e].image:r.image[e],h[e]=ze(r,h[e]);let g=h[0],_=c.convert(r.format,r.colorSpace),v=c.convert(r.type),y=ee(r.internalFormat,_,v,r.normalized,r.colorSpace),b=r.isVideoTexture!==!0,x=d.__version===void 0||l===!0,S=u.dataReady,C=ne(r,g);z(t.TEXTURE_CUBE_MAP,r);let w;if(r.isDepthTexture){if(y=te(r.format===_e,r.type),x){if(b)i.texStorage2D(t.TEXTURE_CUBE_MAP,1,y,g.width,g.height);else for(let e=0;e<6;e++)i.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,g.width,g.height,0,_,v,null)}}else if(p){b&&x&&i.texStorage2D(t.TEXTURE_CUBE_MAP,C,y,g.width,g.height);for(let e=0;e<6;e++){w=h[e].mipmaps;for(let a=0;a<w.length;a++){let o=w[a];r.format===1023?b?S&&i.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,a,0,0,o.width,o.height,_,v,o.data):i.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,a,y,o.width,o.height,0,_,v,o.data):_===null?n(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):b?S&&i.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,a,0,0,o.width,o.height,_,o.data):i.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,a,y,o.width,o.height,0,o.data)}}}else{if(w=r.mipmaps,b&&x){w.length>0&&C++;let e=H(h[0]);i.texStorage2D(t.TEXTURE_CUBE_MAP,C,y,e.width,e.height)}for(let e=0;e<6;e++)if(m){b?S&&i.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,h[e].width,h[e].height,_,v,h[e].data):i.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,h[e].width,h[e].height,0,_,v,h[e].data);for(let n=0;n<w.length;n++){let r=w[n].image[e].image;b?S&&i.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,0,0,r.width,r.height,_,v,r.data):i.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,y,r.width,r.height,0,_,v,r.data)}}else{b?S&&i.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,_,v,h[e]):i.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,_,v,h[e]);for(let n=0;n<w.length;n++){let r=w[n];b?S&&i.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,0,0,_,v,r.image[e]):i.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+e,n+1,y,_,v,r.image[e])}}}E(r)&&r.mipmapsAutoUpdate===!0&&D(t.TEXTURE_CUBE_MAP),d.__version=u.version,r.onUpdate&&r.onUpdate(r)}e.__version=r.version}function De(e,n,r,o,s,l){let d=c.convert(r.format,r.colorSpace),f=c.convert(r.type),p=ee(r.internalFormat,d,f,r.normalized,r.colorSpace),m=a.get(n),h=a.get(r);if(h.__renderTarget=n,!m.__hasExternalTextures){let e=Math.max(1,n.width>>l),r=Math.max(1,n.height>>l);s===t.TEXTURE_3D||s===t.TEXTURE_2D_ARRAY?i.texImage3D(s,l,p,e,r,n.depth,0,d,f,null):i.texImage2D(s,l,p,e,r,0,d,f,null)}i.bindFramebuffer(t.FRAMEBUFFER,e),Re(n)?u.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,o,s,h.__webglTexture,0,B(n)):(s===t.TEXTURE_2D||s>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&s<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&t.framebufferTexture2D(t.FRAMEBUFFER,o,s,h.__webglTexture,l),i.bindFramebuffer(t.FRAMEBUFFER,null)}function Oe(e,n,r){if(t.bindRenderbuffer(t.RENDERBUFFER,e),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=te(n.stencilBuffer,a),s=n.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;Re(n)?u.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,B(n),o,n.width,n.height):r?t.renderbufferStorageMultisample(t.RENDERBUFFER,B(n),o,n.width,n.height):t.renderbufferStorage(t.RENDERBUFFER,o,n.width,n.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,s,t.RENDERBUFFER,e)}else{let e=n.textures;for(let i=0;i<e.length;i++){let a=e[i],o=c.convert(a.format,a.colorSpace),s=c.convert(a.type),l=ee(a.internalFormat,o,s,a.normalized,a.colorSpace);Re(n)?u.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,B(n),l,n.width,n.height):r?t.renderbufferStorageMultisample(t.RENDERBUFFER,B(n),l,n.width,n.height):t.renderbufferStorage(t.RENDERBUFFER,l,n.width,n.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function ke(e,n,r){let o=n.isWebGLCubeRenderTarget===!0;if(i.bindFramebuffer(t.FRAMEBUFFER,e),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=a.get(n.depthTexture);s.__renderTarget=n;let c=o?n.depthTexture.image[0]:n.depthTexture.image;s.__webglTexture&&c.width===n.width&&c.height===n.height||(c.width=n.width,c.height=n.height,n.depthTexture.needsUpdate=!0),o?ge(n.depthTexture,0):me(n.depthTexture,0);let l=s.__webglTexture,d=B(n),f=o?t.TEXTURE_CUBE_MAP_POSITIVE_X+r:t.TEXTURE_2D,p=n.depthTexture.format===1027?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;if(n.depthTexture.format===1026)Re(n)?u.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,p,f,l,0,d):t.framebufferTexture2D(t.FRAMEBUFFER,p,f,l,0);else if(n.depthTexture.format===1027)Re(n)?u.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,p,f,l,0,d):t.framebufferTexture2D(t.FRAMEBUFFER,p,f,l,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Ae(e){let n=a.get(e),r=e.isWebGLCubeRenderTarget===!0;if(n.__boundDepthTexture!==e.depthTexture){let t=e.depthTexture;if(n.__depthDisposeCallback&&n.__depthDisposeCallback(),t){let e=()=>{delete n.__boundDepthTexture,delete n.__depthDisposeCallback,t.removeEventListener(`dispose`,e)};t.addEventListener(`dispose`,e),n.__depthDisposeCallback=e}n.__boundDepthTexture=t}if(e.depthTexture&&!n.__autoAllocateDepthBuffer){if(r)for(let t=0;t<6;t++)ke(n.__webglFramebuffer[t],e,t);else e.texture.mipmaps.length>0?ke(n.__webglFramebuffer[0],e,0):ke(n.__webglFramebuffer,e,0)}else if(r){n.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(i.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer[r]),n.__webglDepthbuffer[r]===void 0)n.__webglDepthbuffer[r]=t.createRenderbuffer(),Oe(n.__webglDepthbuffer[r],e,!1);else{let i=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,a=n.__webglDepthbuffer[r];t.bindRenderbuffer(t.RENDERBUFFER,a),t.framebufferRenderbuffer(t.FRAMEBUFFER,i,t.RENDERBUFFER,a)}}else if(e.texture.mipmaps.length>0?i.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer[0]):i.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer===void 0)n.__webglDepthbuffer=t.createRenderbuffer(),Oe(n.__webglDepthbuffer,e,!1);else{let r=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,i=n.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,i),t.framebufferRenderbuffer(t.FRAMEBUFFER,r,t.RENDERBUFFER,i)}i.bindFramebuffer(t.FRAMEBUFFER,null)}function je(e,n,r){let i=a.get(e);n!==void 0&&De(i.__webglFramebuffer,e,e.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0),r!==void 0&&Ae(e)}function Ne(e){let n=e.texture,r=a.get(e),o=a.get(n);e.addEventListener(`dispose`,M),k(e);let s=e.textures,u=e.isWebGLCubeRenderTarget===!0,d=s.length>1;if(d||(o.__webglTexture===void 0&&(o.__webglTexture=t.createTexture()),o.__version=n.version,l.memory.textures++),u){r.__webglFramebuffer=[];for(let e=0;e<6;e++)if(n.mipmaps.length>0){r.__webglFramebuffer[e]=[];for(let i=0;i<n.mipmaps.length;i++)r.__webglFramebuffer[e][i]=t.createFramebuffer()}else r.__webglFramebuffer[e]=t.createFramebuffer()}else{if(n.mipmaps.length>0){r.__webglFramebuffer=[];for(let e=0;e<n.mipmaps.length;e++)r.__webglFramebuffer[e]=t.createFramebuffer()}else r.__webglFramebuffer=t.createFramebuffer();if(d)for(let e=0,n=s.length;e<n;e++){let n=a.get(s[e]);n.__webglTexture===void 0&&(n.__webglTexture=t.createTexture(),l.memory.textures++)}if(e.samples>0&&Re(e)===!1){r.__webglMultisampledFramebuffer=t.createFramebuffer(),r.__webglColorRenderbuffer=[],i.bindFramebuffer(t.FRAMEBUFFER,r.__webglMultisampledFramebuffer);for(let n=0;n<s.length;n++){let i=s[n];r.__webglColorRenderbuffer[n]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,r.__webglColorRenderbuffer[n]);let a=c.convert(i.format,i.colorSpace),o=c.convert(i.type),l=ee(i.internalFormat,a,o,i.normalized,i.colorSpace,e.isXRRenderTarget===!0),u=B(e);t.renderbufferStorageMultisample(t.RENDERBUFFER,u,l,e.width,e.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+n,t.RENDERBUFFER,r.__webglColorRenderbuffer[n])}t.bindRenderbuffer(t.RENDERBUFFER,null),e.depthBuffer&&(r.__webglDepthRenderbuffer=t.createRenderbuffer(),Oe(r.__webglDepthRenderbuffer,e,!0)),i.bindFramebuffer(t.FRAMEBUFFER,null)}}if(u){i.bindTexture(t.TEXTURE_CUBE_MAP,o.__webglTexture),z(t.TEXTURE_CUBE_MAP,n);for(let i=0;i<6;i++)if(n.mipmaps.length>0)for(let a=0;a<n.mipmaps.length;a++)De(r.__webglFramebuffer[i][a],e,n,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+i,a);else De(r.__webglFramebuffer[i],e,n,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+i,0);E(n)?D(t.TEXTURE_CUBE_MAP):n.mipmaps.length>0&&t.texParameteri(t.TEXTURE_CUBE_MAP,t.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),i.unbindTexture()}else if(d){for(let n=0,o=s.length;n<o;n++){let o=s[n],c=a.get(o),l=t.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(l=e.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),i.bindTexture(l,c.__webglTexture),z(l,o),De(r.__webglFramebuffer,e,o,t.COLOR_ATTACHMENT0+n,l,0),E(o)&&D(l)}i.unbindTexture()}else{let a=t.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(a=e.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),i.bindTexture(a,o.__webglTexture),z(a,n),n.mipmaps.length>0)for(let i=0;i<n.mipmaps.length;i++)De(r.__webglFramebuffer[i],e,n,t.COLOR_ATTACHMENT0,a,i);else De(r.__webglFramebuffer,e,n,t.COLOR_ATTACHMENT0,a,0);E(n)?D(a):n.mipmaps.length>0&&t.texParameteri(a,t.TEXTURE_MAX_LEVEL,n.mipmaps.length-1),i.unbindTexture()}e.depthBuffer&&Ae(e)}function Pe(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(E(r)&&r.mipmapsAutoUpdate===!0){let t=O(e),n=a.get(r).__webglTexture;i.bindTexture(t,n),D(t),i.unbindTexture()}}}let Fe=[];function Ie(e){if(e.samples>0){if(Re(e)===!1){let n=e.textures,r=e.width,o=e.height,s=t.COLOR_BUFFER_BIT,c=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,l=a.get(e),u=n.length>1;if(u)for(let e=0;e<n.length;e++)i.bindFramebuffer(t.FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.RENDERBUFFER,null),i.bindFramebuffer(t.FRAMEBUFFER,l.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.TEXTURE_2D,null,0);i.bindFramebuffer(t.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.texture.mipmaps.length>0?i.bindFramebuffer(t.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):i.bindFramebuffer(t.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let i=0;i<n.length;i++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(s|=t.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(s|=t.STENCIL_BUFFER_BIT)),u){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,l.__webglColorRenderbuffer[i]);let e=a.get(n[i]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e,0)}t.blitFramebuffer(0,0,r,o,0,0,r,o,s,t.NEAREST),f===!0&&(Fe.length=0,Fe.push(t.COLOR_ATTACHMENT0+i),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&Fe.push(c),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,Fe))}if(i.bindFramebuffer(t.READ_FRAMEBUFFER,null),i.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),u)for(let e=0;e<n.length;e++){i.bindFramebuffer(t.FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.RENDERBUFFER,l.__webglColorRenderbuffer[e]);let r=a.get(n[e]).__webglTexture;i.bindFramebuffer(t.FRAMEBUFFER,l.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+e,t.TEXTURE_2D,r,0)}i.bindFramebuffer(t.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&f){let n=e.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[n])}}}function B(e){return Math.min(s.maxSamples,e.samples)}function Re(e){let t=a.get(e);return e.samples>0&&r.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function V(e){let t=l.render.frame;m.get(e)!==t&&(m.set(e,t),e.update())}function ze(e,t){let r=e.colorSpace,i=e.format,a=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||r!==`srgb-linear`&&r!==``&&(U.getTransfer(r)===`srgb`?(i!==1023||a!==1009)&&n(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):y(`WebGLTextures: Unsupported texture color space:`,r)),t}function H(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(p.width=e.naturalWidth||e.width,p.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(p.width=e.displayWidth,p.height=e.displayHeight):(p.width=e.width,p.height=e.height),p}this.allocateTextureUnit=pe,this.resetTextureUnits=F,this.getTextureUnits=ue,this.setTextureUnits=fe,this.setTexture2D=me,this.setTexture2DArray=he,this.setTexture3D=L,this.setTextureCube=ge,this.rebindTextures=je,this.setupRenderTarget=Ne,this.updateRenderTargetMipmap=Pe,this.updateMultisampleRenderTarget=Ie,this.setupDepthRenderbuffer=Ae,this.setupFrameBufferTexture=De,this.useMultisampledRTT=Re,this.dispose=se}function Yr(e,t){function n(n,r=``){let i,a=U.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Xr=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Zr=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Qr=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new xe(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Pe({vertexShader:Xr,fragmentShader:Zr,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new N(new L(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},$r=class extends Se{constructor(e,t){super();let r=this,i=null,a=1,o=null,s=`local-floor`,c=1,l=null,u=null,d=null,p=null,m=null,h=null,g=typeof XRWebGLBinding<`u`,_=new Qr,v={},y=t.getContextAttributes(),S=null,C=null,w=[],T=[],E=new b,D=null,O=null,ee=new ke;ee.viewport=new qe;let te=new ke;te.viewport=new qe;let ne=[ee,te],k=new j,re=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=w[e];return t===void 0&&(t=new f,w[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=w[e];return t===void 0&&(t=new f,w[e]=t),t.getGripSpace()},this.getHand=function(e){let t=w[e];return t===void 0&&(t=new f,w[e]=t),t.getHandSpace()};function M(e){let t=T.indexOf(e.inputSource);if(t===-1)return;let n=w[t];n!==void 0&&(n.update(e.inputSource,e.frame,l||o),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ae(){i.removeEventListener(`select`,M),i.removeEventListener(`selectstart`,M),i.removeEventListener(`selectend`,M),i.removeEventListener(`squeeze`,M),i.removeEventListener(`squeezestart`,M),i.removeEventListener(`squeezeend`,M),i.removeEventListener(`end`,ae),i.removeEventListener(`inputsourceschange`,oe);for(let e=0;e<w.length;e++){let t=T[e];t!==null&&(T[e]=null,w[e].disconnect(t))}re=null,A=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(S),m=null,p=null,d=null,i=null,C=null,P.stop(),r.isPresenting=!1,e.setPixelRatio(D),e.setSize(E.width,E.height,!1),O!==null){let e=O.camera;e.fov=O.fov,e.zoom=O.zoom,e.updateProjectionMatrix(),O=null}r.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){a=e,r.isPresenting===!0&&n(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){s=e,r.isPresenting===!0&&n(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(e){l=e},this.getBaseLayer=function(){return p===null?m:p},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(i,t)),d},this.getFrame=function(){return h},this.getSession=function(){return i},this.setSession=async function(n){if(i=n,i!==null){if(S=e.getRenderTarget(),i.addEventListener(`select`,M),i.addEventListener(`selectstart`,M),i.addEventListener(`selectend`,M),i.addEventListener(`squeeze`,M),i.addEventListener(`squeezestart`,M),i.addEventListener(`squeezeend`,M),i.addEventListener(`end`,ae),i.addEventListener(`inputsourceschange`,oe),y.xrCompatible!==!0&&await t.makeXRCompatible(),D=e.getPixelRatio(),e.getSize(E),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,r=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?_e:W,r=y.stencil?Ee:x);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:a};d=this.getBinding(),p=d.createProjectionLayer(s),i.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),C=new ie(p.textureWidth,p.textureHeight,{format:me,type:De,depthTexture:new z(p.textureWidth,p.textureHeight,r,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:a};m=new XRWebGLLayer(i,t,n),i.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),C=new ie(m.framebufferWidth,m.framebufferHeight,{format:me,type:De,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}C.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await i.requestReferenceSpace(s),P.setContext(i),P.start(),r.isPresenting=!0,r.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function oe(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=T.indexOf(n);r>=0&&(T[r]=null,w[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=T.indexOf(n);if(r===-1){for(let e=0;e<w.length;e++)if(e>=T.length){T.push(n),r=e;break}else if(T[e]===null){T[e]=n,r=e;break}if(r===-1)break}let i=w[r];i&&i.connect(n)}}function se(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(i===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),k.near=te.near=ee.near=t,k.far=te.far=ee.far=n,(re!==k.near||A!==k.far)&&(i.updateRenderState({depthNear:k.near,depthFar:k.far}),re=k.near,A=k.far),k.layers.mask=e.layers.mask|6,ee.layers.mask=k.layers.mask&-5,te.layers.mask=k.layers.mask&-3;let r=e.parent,a=k.cameras;se(k,r);for(let e=0;e<a.length;e++)se(a[e],r);k.projectionMatrix.copy(ee.projectionMatrix),k.projectionMatrixInverse.copy(ee.projectionMatrixInverse),O===null&&e.isPerspectiveCamera&&(O={camera:e,fov:e.fov,zoom:e.zoom}),ce(e,k,r)};function ce(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=be*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(p!==null||m!==null)return c},this.setFoveation=function(e){c=e,p!==null&&(p.fixedFoveation=e),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(k)},this.getCameraTexture=function(e){return v[e]};let N=null;function le(t,n){if(u=n.getViewerPose(l||o),h=n,u!==null){let t=u.views;m!==null&&(e.setRenderTargetFramebuffer(C,m.framebuffer),e.setRenderTarget(C));let n=!1;t.length!==k.cameras.length&&(k.cameras.length=0,n=!0);for(let r=0;r<t.length;r++){let i=t[r],a=null;if(m!==null)a=m.getViewport(i);else{let t=d.getViewSubImage(p,i);a=t.viewport,r===0&&(e.setRenderTargetTextures(C,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(C))}let o=ne[r];o===void 0&&(o=new ke,o.layers.enable(r),o.viewport=new qe,ne[r]=o),o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(i.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),r===0&&(k.matrix.copy(o.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),n===!0&&k.cameras.push(o)}let a=i.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&i.depthUsage==`gpu-optimized`&&g){d=r.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,i.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=r.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new xe,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<w.length;e++){let t=T[e],r=w[e];t!==null&&r!==void 0&&r.update(t,n,l||o)}N&&N(t,n),n.detectedPlanes&&r.dispatchEvent({type:`planesdetected`,data:n}),h=null}let P=new $e;P.setAnimationLoop(le),this.setAnimationLoop=function(e){N=e},this.dispose=function(){}}},ei=new _,ti=new B;ti.set(-1,0,0,0,1,0,0,0,1);function ni(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,ce(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(ei.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(ti),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function ri(e,t,r,i){let a={},o={};function s(e,t){let n=t.program;i.uniformBlockBinding(e,n,a[e.id])}function c(e,n){let r=a[e.id];r===void 0&&(h(e),r=l(e),a[e.id]=r,e.addEventListener(`dispose`,_));let s=n.program;i.updateUBOMapping(e,s);let c=t.render.frame;o[e.id]!==c&&(u(e),o[e.id]=c)}function l(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function u(t){let n=a[t.id],r=t.uniforms,i=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)d(t[n],e,n,i);else d(t,e,0,i)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(t,n,r,i){if(p(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=g(i,!0);f(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else f(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function f(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function p(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)m(i[n],e,n)===!0&&(t=!0);return t}return m(i,r,a)}function m(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function h(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=g(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function g(e,t){let r={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(r.boundary=4,r.storage=4):e.isVector2?(r.boundary=8,r.storage=8):e.isVector3||e.isColor?(r.boundary=16,r.storage=12):e.isVector4?(r.boundary=16,r.storage=16):e.isMatrix3?(r.boundary=16,r.storage=48):e.isMatrix4?(r.boundary=16,r.storage=64):e.isTexture?n(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(r.boundary=16,r.storage=e.byteLength):n(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(r.boundary=16,r.storage=Math.ceil(r.storage/16)*16),r}function _(t){let n=t.target;n.removeEventListener(`dispose`,_),e.deleteBuffer(a[n.id]),delete a[n.id],delete o[n.id]}function v(){for(let t in a)e.deleteBuffer(a[t]);a={},o={}}return{bind:s,update:c,dispose:v}}var ii=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ai=null;function oi(){return ai===null&&(ai=new Ae(ii,16,16,P,l),ai.name=`DFG_LUT`,ai.minFilter=Je,ai.magFilter=Je,ai.wrapS=e,ai.wrapT=e,ai.generateMipmaps=!1,ai.needsUpdate=!0),ai}var si=class{constructor(e={}){let{canvas:t=M(),context:r=null,depth:i=!0,stencil:s=!1,alpha:c=!1,antialias:d=!1,premultipliedAlpha:f=!0,preserveDrawingBuffer:p=!1,powerPreference:h=`default`,failIfMajorPerformanceCaveat:g=!1,reversedDepthBuffer:v=!1,outputBufferType:b=De}=e;this.isWebGLRenderer=!0;let S;if(r!==null){if(typeof WebGLRenderingContext<`u`&&r instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);S=r.getContextAttributes().alpha}else S=c;let C=b,D=new Set([We,T,Re]),te=new Set([De,x,m,Ee,w,u]),ne=new Uint32Array(4),k=new Int32Array(4),re={textures:[],min:[],max:[],resolution:[]},A=null,j=null,oe=[],se=[],ce=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let N=this,le=!1,P=null,F=null,ue=null,de=null;this._outputColorSpace=Ve;let fe=0,pe=0,I=null,me=-1,he=null,L=new qe,ge=new qe,_e=null,ve=new R(0),ye=0,z=t.width,be=t.height,xe=1,Se=null,Ce=null,we=new qe(0,0,z,be),Te=new qe(0,0,z,be),Oe=!1,ke=new Ge,Ae=new ee,je=!1,Me=!1,Ne=new _,Pe=new O,Fe=new qe,Ie={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},B=!1;function Le(){return I===null?xe:1}let V=r;function ze(e,n){return t.getContext(e,n)}let H,Be,W,He,G,K,Ue,Ke,Je,Ye,Xe,Ze,Qe,q,J,Y,tt,nt,rt,lt,ut,dt,ft;try{let e={alpha:!0,depth:i,stencil:s,antialias:d,premultipliedAlpha:f,preserveDrawingBuffer:p,powerPreference:h,failIfMajorPerformanceCaveat:g};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,mt,!1),t.addEventListener(`webglcontextrestored`,ht,!1),t.addEventListener(`webglcontextcreationerror`,gt,!1),V===null){let t=`webgl2`;if(V=ze(t,e),V===null)throw ze(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}pt()}catch(e){throw t.removeEventListener(`webglcontextlost`,mt,!1),t.removeEventListener(`webglcontextrestored`,ht,!1),t.removeEventListener(`webglcontextcreationerror`,gt,!1),y(`WebGLRenderer: `+e.message),e}function pt(){H=new Et(V),H.init(),ut=new Yr(V,H),Be=new st(V,H,e,ut),W=new qr(V,H),Be.reversedDepthBuffer&&v&&W.buffers.depth.setReversed(!0),F=V.createFramebuffer(),ue=V.createFramebuffer(),de=V.createFramebuffer(),He=new kt(V),G=new Dr,K=new Jr(V,H,W,G,Be,ut,He),Ue=new Tt(N),Ke=new et(V),dt=new at(V,Ke),Je=new Dt(V,Ke,He,dt),Ye=new jt(V,Je,Ke,dt,He),nt=new At(V,Be,K),J=new ct(G),Xe=new Er(N,Ue,H,Be,dt,J),Ze=new ni(N,G),Qe=new jr,q=new Rr(H),tt=new it(N,Ue,W,Ye,S,f),Y=new Kr(N,Ye,Be),ft=new ri(V,He,Be,W),rt=new ot(V,H,He),lt=new Ot(V,H,He),He.programs=Xe.programs,N.capabilities=Be,N.extensions=H,N.properties=G,N.renderLists=Qe,N.shadowMap=Y,N.state=W,N.info=He}C!==1009&&(ce=new Nt(C,t.width,t.height,d,i,s));let X=new $r(N,V);this.xr=X,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){let e=H.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=H.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return xe},this.setPixelRatio=function(e){e!==void 0&&(xe=e,this.setSize(z,be,!1))},this.getSize=function(e){return e.set(z,be)},this.setSize=function(e,r,i=!0){X.isPresenting?n(`WebGLRenderer: Can't change size while VR device is presenting.`):(z=e,be=r,t.width=Math.floor(e*xe),t.height=Math.floor(r*xe),i===!0&&(t.style.width=e+`px`,t.style.height=r+`px`),ce!==null&&ce.setSize(t.width,t.height),this.setViewport(0,0,e,r))},this.getDrawingBufferSize=function(e){return e.set(z*xe,be*xe).floor()},this.setDrawingBufferSize=function(e,n,r){z=e,be=n,xe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(C===1009)y(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){n(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ce.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(L)},this.getViewport=function(e){return e.copy(we)},this.setViewport=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),W.viewport(L.copy(we).multiplyScalar(Le()).round())},this.getScissor=function(e){return e.copy(Te)},this.setScissor=function(e,t,n,r){e.isVector4?Te.set(e.x,e.y,e.z,e.w):Te.set(e,t,n,r),W.scissor(ge.copy(Te).multiplyScalar(Le()).round())},this.getScissorTest=function(){return Oe},this.setScissorTest=function(e){W.setScissorTest(Oe=e)},this.setOpaqueSort=function(e){Se=e},this.setTransparentSort=function(e){Ce=e},this.getClearColor=function(e){return e.copy(tt.getClearColor())},this.setClearColor=function(){tt.setClearColor(...arguments)},this.getClearAlpha=function(){return tt.getClearAlpha()},this.setClearAlpha=function(){tt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(I!==null){let t=I.texture.format;e=D.has(t)}if(e){let e=I.texture.type,t=te.has(e),n=tt.getClearColor(),r=tt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(ne[0]=i,ne[1]=a,ne[2]=o,ne[3]=r,V.clearBufferuiv(V.COLOR,0,ne)):(k[0]=i,k[1]=a,k[2]=o,k[3]=r,V.clearBufferiv(V.COLOR,0,k))}else r|=V.COLOR_BUFFER_BIT}t&&(r|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&V.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),P=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,mt,!1),t.removeEventListener(`webglcontextrestored`,ht,!1),t.removeEventListener(`webglcontextcreationerror`,gt,!1),tt.dispose(),Qe.dispose(),q.dispose(),K.dispose(),G.dispose(),Ue.dispose(),Ye.dispose(),Je.dispose(),dt.dispose(),ft.dispose(),Xe.dispose(),X.dispose(),X.removeEventListener(`sessionstart`,Ct),X.removeEventListener(`sessionend`,wt),Mt.stop()};function mt(e){e.preventDefault(),ae(`WebGLRenderer: Context Lost.`),le=!0}function ht(){ae(`WebGLRenderer: Context Restored.`),le=!1;let e=He.autoReset,t=Y.enabled,n=Y.autoUpdate,r=Y.needsUpdate,i=Y.type;pt(),He.autoReset=e,Y.enabled=t,Y.autoUpdate=n,Y.needsUpdate=r,Y.type=i}function gt(e){y(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function _t(e){let t=e.target;t.removeEventListener(`dispose`,_t),vt(t)}function vt(e){yt(e),G.remove(e)}function yt(e){let t=G.get(e).programs;t!==void 0&&(t.forEach(function(e){Xe.releaseProgram(e)}),e.isShaderMaterial&&Xe.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ie);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Wt(e,t,n,r,i);W.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Je.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;dt.setup(i,r,s,n,c);let h,g=rt;if(c!==null&&(h=Ke.get(c),g=lt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(W.setLineWidth(r.wireframeLinewidth*Le()),g.setMode(V.LINES)):g.setMode(V.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),W.setLineWidth(e*Le()),i.isLineSegments?g.setMode(V.LINES):i.isLineLoop?g.setMode(V.LINE_LOOP):g.setMode(V.LINE_STRIP)}else i.isPoints?g.setMode(V.POINTS):i.isSprite&&g.setMode(V.TRIANGLES);if(i.isBatchedMesh){if(H.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ke.get(c).bytesPerElement:1,o=G.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(V,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function bt(e,t,n,r){P!==null&&e.isNodeMaterial&&P.setObject(r,e),je===!0&&J.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Bt(e,t,r),e.side=0,e.needsUpdate=!0,Bt(e,t,r),e.side=2):Bt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),P!==null&&P.renderStart(e,t,n),j=q.get(n),j.init(t),se.push(j),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(j.pushLight(e),e.castShadow&&j.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(j.pushLight(e),e.castShadow&&j.pushShadow(e))}),j.setupLights(),P!==null&&P.updateLights(j.state.lightsArray),Me=this.localClippingEnabled,je=J.init(this.clippingPlanes,Me),je===!0&&J.setGlobalState(this.clippingPlanes,t),P!==null&&Y.render(j.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];bt(o,n,t,e),r.add(o)}else bt(i,n,t,e),r.add(i)}}),j=se.pop(),P!==null&&P.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=G.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}H.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let xt=null;function St(e){xt&&xt(e)}function Ct(){Mt.stop()}function wt(){Mt.start()}let Mt=new $e;Mt.setAnimationLoop(St),typeof self<`u`&&Mt.setContext(self),this.setAnimationLoop=function(e){xt=e,X.setAnimationLoop(e),e===null?Mt.stop():Mt.start()},X.addEventListener(`sessionstart`,Ct),X.addEventListener(`sessionend`,wt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){y(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(le===!0)return;P!==null&&P.renderStart(e,t);let n=X.enabled===!0&&X.isPresenting===!0,r=ce!==null&&(I===null||n)&&ce.begin(N,I);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(ce===null||ce.isCompositing()===!1)&&(X.cameraAutoUpdate===!0&&X.updateCamera(t),t=X.getCamera()),e.isScene===!0&&e.onBeforeRender(N,e,t,I),j=q.get(e,se.length),j.init(t),j.state.textureUnits=K.getTextureUnits(),se.push(j),Ne.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Ae.setFromArrayCamera(t):ke.setFromProjectionMatrix(Ne,a,t.reversedDepth),Me=this.localClippingEnabled,je=J.init(this.clippingPlanes,Me),A=Qe.get(e,oe.length),A.init(),oe.push(A),this.info.render.frame++,X.enabled===!0&&X.isPresenting===!0){let e=N.xr.getDepthSensingMesh();e!==null&&Pt(e,t,-1/0,N.sortObjects)}Pt(e,t,0,N.sortObjects),A.finish(),P!==null&&P.updateLights(j.state.lightsArray),N.sortObjects===!0&&A.sort(Se,Ce),B=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,B&&tt.addToRenderList(A,e),this.info.autoReset===!0&&this.info.reset(),je===!0&&J.beginShadows();let i=j.state.shadowsArray;if(Y.render(i,e,t),je===!0&&J.endShadows(),(r&&ce.hasRenderPass())===!1){let n=A.opaque,r=A.transmissive;if(j.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];It(n,r,e,a)}B&&tt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Ft(A,e,n,n.viewport)}}else r.length>0&&It(n,r,e,t),B&&tt.render(e),Ft(A,e,t)}I!==null&&pe===0&&(K.updateMultisampleRenderTarget(I),K.updateRenderTargetMipmap(I)),r&&ce.end(N),e.isScene===!0&&e.onAfterRender(N,e,t),dt.resetDefaultState(),me=-1,he=null,se.pop(),se.length>0?(j=se[se.length-1],K.setTextureUnits(j.state.textureUnits),je===!0&&J.setGlobalState(N.clippingPlanes,j.state.camera)):j=null,oe.pop(),A=oe.length>0?oe[oe.length-1]:null,P!==null&&P.renderEnd()};function Pt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)j.pushLight(e),e.castShadow&&j.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Ae:ke;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Fe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ne);let i=Ye.update(e),a=e.material;a.visible&&A.push(e,i,a,n,Fe.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Ae:ke;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ye.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Fe.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Fe.copy(e.boundingSphere.center)),Fe.applyMatrix4(e.matrixWorld).applyMatrix4(Ne)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&A.push(e,i,c,n,Fe.z,s,t)}}else a.visible&&A.push(e,i,a,n,Fe.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Pt(i[e],t,n,r)}function Ft(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;j.setupLightsView(n),je===!0&&J.setGlobalState(N.clippingPlanes,n),r&&W.viewport(L.copy(r)),i.length>0&&Lt(i,t,n),a.length>0&&Lt(a,t,n),o.length>0&&Lt(o,t,n),W.buffers.depth.setTest(!0),W.buffers.depth.setMask(!0),W.buffers.color.setMask(!0),W.setPolygonOffset(!1)}function It(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(j.state.transmissionRenderTarget[r.id]===void 0){let e=H.has(`EXT_color_buffer_half_float`)||H.has(`EXT_color_buffer_float`);j.state.transmissionRenderTarget[r.id]=new ie(1,1,{generateMipmaps:!0,type:e?l:De,minFilter:o,samples:Math.max(4,Be.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:U.workingColorSpace})}let i=j.state.transmissionRenderTarget[r.id],a=r.viewport||L;i.setSize(a.z*N.transmissionResolutionScale,a.w*N.transmissionResolutionScale);let c=N.getRenderTarget(),u=N.getActiveCubeFace(),d=N.getActiveMipmapLevel();N.setRenderTarget(i),N.getClearColor(ve),ye=N.getClearAlpha(),ye<1&&N.setClearColor(16777215,.5),N.clear(),B&&tt.render(n);let f=N.toneMapping;N.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),j.setupLightsView(r),je===!0&&J.setGlobalState(N.clippingPlanes,r),Lt(e,n,r),K.updateMultisampleRenderTarget(i),K.updateRenderTargetMipmap(i),H.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Rt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(K.updateMultisampleRenderTarget(i),K.updateRenderTargetMipmap(i))}N.setRenderTarget(c,u,d),N.setClearColor(ve,ye),p!==void 0&&(r.viewport=p),N.toneMapping=f}function Lt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Rt(o,t,n,s,l,c)}}function Rt(e,t,n,r,i,a){P!==null&&i.isNodeMaterial&&P.setObject(e,i),e.onBeforeRender(N,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(N,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=2):N.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(N,t,n,r,i,a)}function zt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Bt(e,t,n){t.isScene!==!0&&(t=Ie);let r=G.get(e),i=j.state.lights,a=j.state.shadowsArray,o=i.state.version,s=Xe.getParameters(e,i.state,a,t,n,j.state.lightProbeGridArray),c=Xe.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ue.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,_t),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Ut(e,s),d}else s.uniforms=Xe.getUniforms(e),P!==null&&e.isNodeMaterial&&P.build(e,n,s),e.onBeforeCompile(s,N),d=Xe.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=J.uniform),Ut(e,s),r.needsLights=Kt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=zt(j.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Vt(e,t,n,r,i){let a=G.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Bt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Ht(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Un.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Ut(e,t){let n=G.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Wt(e,t,n,r,i){t.isScene!==!0&&(t=Ie),K.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=I===null?N.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:U.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ue.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(h=N.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=G.get(r),y=j.state.lights;if(je===!0&&(Me===!0||e!==he)){let t=e===he&&r.id===me;J.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==J.numPlanes||v.numIntersection!==J.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===zt(j.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?Vt(r,t,i,s,h):Bt(r,t,i),P&&r.isNodeMaterial&&P.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),D=v.uniforms;if(W.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==me&&(me=r.id,w=!0),C||he!==e){W.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(V,`projectionMatrix`,e.projectionMatrix),E.setValue(V,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(V,Pe.setFromMatrixPosition(e.matrixWorld)),Be.logarithmicDepthBuffer&&E.setValue(V,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(V,`isOrthographic`,e.isOrthographicCamera===!0),he!==e&&(he=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(V,`sunShadowMap`,y.state.sunShadowMap,K),y.state.directionalShadowMap.length>0&&E.setValue(V,`directionalShadowMap`,y.state.directionalShadowMap,K),y.state.spotShadowMap.length>0&&E.setValue(V,`spotShadowMap`,y.state.spotShadowMap,K),y.state.pointShadowMap.length>0&&E.setValue(V,`pointShadowMap`,y.state.pointShadowMap,K)),i.isSkinnedMesh){E.setOptional(V,i,`bindMatrix`),E.setOptional(V,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(V,`boneTexture`,e.boneTexture,K))}i.isBatchedMesh&&(E.setOptional(V,i,`batchingTexture`),E.setValue(V,`batchingTexture`,i._matricesTexture,K),E.setOptional(V,i,`batchingIdTexture`),E.setValue(V,`batchingIdTexture`,i._indirectTexture,K),E.setOptional(V,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(V,`batchingColorTexture`,i._colorsTexture,K));let O=n.morphAttributes;if((O.position!==void 0||O.normal!==void 0||O.color!==void 0)&&nt.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(V,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=oi()),w){if(E.setValue(V,`toneMappingExposure`,N.toneMappingExposure),v.needsLights&&Gt(D,T),a&&r.fog===!0&&Ze.refreshFogUniforms(D,a),Ze.refreshMaterialUniforms(D,r,xe,be,j.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=re,t=0;for(let n of j.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;D.probesSH.value=e.textures,D.probesMin.value=e.min,D.probesMax.value=e.max,D.probesResolution.value=e.resolution}Un.upload(V,Ht(v),D,K)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Un.upload(V,Ht(v),D,K),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(V,`center`,i.center),E.setValue(V,`modelViewMatrix`,i.modelViewMatrix),E.setValue(V,`normalMatrix`,i.normalMatrix),E.setValue(V,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ft.update(n,S),ft.bind(n,S)}}return S}function Gt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Kt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return fe},this.getActiveMipmapLevel=function(){return pe},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(e,t,n){let r=G.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),G.get(e.texture).__webglTexture=t,G.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=G.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){I=e,fe=t,pe=n;let r=null,i=!1,a=!1;if(e){let o=G.get(e);if(o.__useDefaultFramebuffer!==void 0){W.bindFramebuffer(V.FRAMEBUFFER,o.__webglFramebuffer),L.copy(e.viewport),ge.copy(e.scissor),_e=e.scissorTest,W.viewport(L),W.scissor(ge),W.setScissorTest(_e),me=-1;return}if(o.__webglFramebuffer===void 0)K.setupRenderTarget(e);else if(o.__hasExternalTextures)K.rebindTextures(e,G.get(e.texture).__webglTexture,G.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&G.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);K.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=G.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&K.useMultisampledRTT(e)===!1?G.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,L.copy(e.viewport),ge.copy(e.scissor),_e=e.scissorTest}else L.copy(we).multiplyScalar(xe).floor(),ge.copy(Te).multiplyScalar(xe).floor(),_e=Oe;if(n!==0&&(r=F),W.bindFramebuffer(V.FRAMEBUFFER,r)&&W.drawBuffers(e,r),W.viewport(L),W.scissor(ge),W.setScissorTest(_e),i){let r=G.get(e.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=G.get(e.textures[t]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=G.get(e.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,t.__webglTexture,n)}me=-1};function qt(e){let t=G.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Be.textureFormatReadable(e.format),t.__typeReadable=Be.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){y(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){W.bindFramebuffer(V.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+s);let u=qt(o);if(u.__formatReadable===!1){y(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){y(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&V.readPixels(t,n,r,i,ut.convert(c),ut.convert(l),a)}finally{let e=I===null?null:G.get(I).__webglFramebuffer;W.bindFramebuffer(V.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){W.bindFramebuffer(V.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+s);let d=qt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,f),V.bufferData(V.PIXEL_PACK_BUFFER,a.byteLength,V.STREAM_READ),V.readPixels(t,n,r,i,ut.convert(l),ut.convert(u),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null);let p=I===null?null:G.get(I).__webglFramebuffer;W.bindFramebuffer(V.FRAMEBUFFER,p);let m=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await E(V,m,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,f),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,a),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(f),V.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;K.setTexture2D(e,0),V.copyTexSubImage2D(V.TEXTURE_2D,n,0,0,o,s,i,a),W.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=ut.convert(t.format),_=ut.convert(t.type),v;t.isData3DTexture?(K.setTexture3D(t,0),v=V.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(K.setTexture2DArray(t,0),v=V.TEXTURE_2D_ARRAY):(K.setTexture2D(t,0),v=V.TEXTURE_2D),W.activeTexture(V.TEXTURE0),W.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,t.flipY),W.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),W.pixelStorei(V.UNPACK_ALIGNMENT,t.unpackAlignment);let y=W.getParameter(V.UNPACK_ROW_LENGTH),b=W.getParameter(V.UNPACK_IMAGE_HEIGHT),x=W.getParameter(V.UNPACK_SKIP_PIXELS),S=W.getParameter(V.UNPACK_SKIP_ROWS),C=W.getParameter(V.UNPACK_SKIP_IMAGES);W.pixelStorei(V.UNPACK_ROW_LENGTH,h.width),W.pixelStorei(V.UNPACK_IMAGE_HEIGHT,h.height),W.pixelStorei(V.UNPACK_SKIP_PIXELS,l),W.pixelStorei(V.UNPACK_SKIP_ROWS,u),W.pixelStorei(V.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=G.get(e),r=G.get(t),h=G.get(n.__renderTarget),g=G.get(r.__renderTarget);W.bindFramebuffer(V.READ_FRAMEBUFFER,h.__webglFramebuffer),W.bindFramebuffer(V.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,G.get(e).__webglTexture,i,d+n),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,G.get(t).__webglTexture,a,m+n)),V.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,V.DEPTH_BUFFER_BIT,V.NEAREST);W.bindFramebuffer(V.READ_FRAMEBUFFER,null),W.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||G.has(e)){let n=G.get(e),r=G.get(t);W.bindFramebuffer(V.READ_FRAMEBUFFER,ue),W.bindFramebuffer(V.DRAW_FRAMEBUFFER,de);for(let e=0;e<c;e++)w?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,n.__webglTexture,i),T?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,r.__webglTexture,a),i===0?T?V.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):V.copyTexSubImage2D(v,a,f,p,l,u,o,s):V.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,V.COLOR_BUFFER_BIT,V.NEAREST);W.bindFramebuffer(V.READ_FRAMEBUFFER,null),W.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?V.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?V.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):V.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):V.texSubImage2D(V.TEXTURE_2D,a,f,p,o,s,g,_,h);W.pixelStorei(V.UNPACK_ROW_LENGTH,y),W.pixelStorei(V.UNPACK_IMAGE_HEIGHT,b),W.pixelStorei(V.UNPACK_SKIP_PIXELS,x),W.pixelStorei(V.UNPACK_SKIP_ROWS,S),W.pixelStorei(V.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&V.generateMipmap(v),W.unbindTexture()},this.initRenderTarget=function(e){G.get(e).__webglFramebuffer===void 0&&K.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?K.setTextureCube(e,0):e.isData3DTexture?K.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?K.setTexture2DArray(e,0):K.setTexture2D(e,0),W.unbindTexture()},this.resetState=function(){fe=0,pe=0,I=null,W.reset(),dt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return a}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=U._getDrawingBufferColorSpace(e),t.unpackColorSpace=U._getUnpackColorSpace()}},ci={sodium:0,warm:1,cool:2},li={trunk:{spacing:18,height:10,sides:`alternate`},primary:{spacing:18,height:9,sides:`alternate`},secondary:{spacing:18,height:8,sides:`alternate`},tertiary:{spacing:24,height:7,sides:`alternate`},minor:{spacing:28,height:6,sides:`alternate`},service:{spacing:40,height:5,sides:`one`},pedestrian:{spacing:28,height:5,sides:`alternate`}},ui=.6,di=2;function fi(e,t,n){if(t.modern(n))return e.cls===`pedestrian`||e.cls===`service`?ci.cool:ci.warm;if(e.cls===`pedestrian`)return ci.warm;let r=e.cls===`trunk`||e.cls===`primary`||e.cls===`secondary`?.8:.55;return t.rand(e.id,1)<r?ci.sodium:ci.warm}function pi(e,t){let n=[];for(let r of e){let e=r.rule??li[r.cls],i=r.line;if(!e||i.length<2)continue;let a=[0];for(let e=1;e<i.length;e++){let[t,n]=[i[e-1],i[e]];a.push(a[e-1]+Math.hypot(n[0]-t[0],n[1]-t[1]))}let o=a[a.length-1];if(o<20)continue;let s=r.half+ui,c=e.sides===`one`?t.rand(r.id,2)<.5?1:-1:0,l=1,u=0;for(let d=9+e.spacing*.5*t.rand(r.id,3);d<=o-9;d+=e.spacing*(.9+.2*t.rand(r.id,10+u)),u++){for(;l<i.length-1&&a[l]<d;)l++;let[o,f]=[i[l-1],i[l]],p=a[l]-a[l-1]||1,m=(d-a[l-1])/p,h=[(f[1]-o[1])/p,-(f[0]-o[0])/p],g=c||(u%2==0?1:-1),_=[o[0]+(f[0]-o[0])*m+h[0]*g*s,o[1]+(f[1]-o[1])*m+h[1]*g*s];if(t.blocked(_,r.id))continue;let v=r.y,y=typeof v==`function`?v(_[0],_[1],d,g*s):v,b=[(f[0]-o[0])/p,(f[1]-o[1])/p],[x,S]=typeof v==`function`?[(v(_[0]+b[0]*di,_[1]+b[1]*di,d+di,g*s)-v(_[0]-b[0]*di,_[1]-b[1]*di,d-di,g*s))/4,(v(_[0]+h[0]*di,_[1]+h[1]*di,d,g*s+di)-v(_[0]-h[0]*di,_[1]-h[1]*di,d,g*s-di))/4]:[0,0],C=[x*b[0]+S*h[0],x*b[1]+S*h[1]];n.push({x:_[0],y,z:_[1],yaw:Math.atan2(h[1]*g,-h[0]*g),height:e.height,kind:fi(r,t,_),slope:C})}}return n}var mi=e=>e*2;function hi(e){let t=[];for(let[n,r]of[[!1,e.ways],[!0,e.bridges]])for(let i of Object.keys(r))for(let a of r[i]??[]){let r=[],[o,s]=[0,0];for(let t=0;t+1<a.length;t+=2)o+=a[t],s+=a[t+1],r.push([o*e.unit,s*e.unit]);t.push({cls:i,bridge:n,line:r})}return t}var gi=[[-30,-28],[-10,-28],[10,-28],[30,-30],[50,-28],[68,-28]],_i=.15;function vi(e,t){let n=1/0;for(let r=0;r<t.length;r++){let[i,a]=t[r],[o,s]=t[(r+1)%t.length],c=o-i,l=s-a,u=c*c+l*l,d=u===0?0:Math.min(1,Math.max(0,((e[0]-i)*c+(e[1]-a)*l)/u));n=Math.min(n,Math.hypot(e[0]-(i+c*d),e[1]-(a+l*d)))}return n}function yi(e,t){return t.every(t=>!I(e,t.pts)&&vi(e,t.pts)>=6)}function bi(e,t){let n;try{n=K(e)}catch{return[]}return gi.flatMap(([r,i])=>{let[a,o]=te(n,r+n.westShift,i);if(!yi([a,o],e.buildings))return[];let s=(t(a+di,o)-t(a-di,o))/4,c=(t(a,o+di)-t(a,o-di))/4;return[{x:a,y:t(a,o)+_i,z:o,yaw:0,height:12,kind:ci.cool,slope:[s,c],mast:!0}]})}function xi(e,t,n){let r=[],i=(n,r)=>e[r*t+n];for(let e=0;e<n;e++)for(let n=0;n<t;n++){let t=n?i(n-1,e):e?i(n,e-1):0,a=e?i(n,e-1):t,o=n&&e?i(n-1,e-1):a,s=n&&e?t+a-o:n?t:a,c=i(n,e)-s,l=c>=0?c*2:-c*2-1;for(;l>=128;)r.push(l&127|128),l=Math.floor(l/128);r.push(l)}return Uint8Array.from(r)}function Si(e,t,n){let r=new Int32Array(t*n),i=0;for(let a=0;a<n;a++)for(let n=0;n<t;n++){let o=0,s=1;for(;;){if(i>=e.length)throw Error(`terrain grid data ends early`);let t=e[i++];if(o+=(t&127)*s,t<128)break;s*=128}let c=o%2==0?o/2:-(o+1)/2,l=n?r[a*t+n-1]:a?r[(a-1)*t+n]:0,u=a?r[(a-1)*t+n]:l,d=n&&a?r[(a-1)*t+n-1]:u,f=n&&a?l+u-d:n?l:u;r[a*t+n]=f+c}if(i!==e.length)throw Error(`terrain grid data has trailing bytes`);return r}function Ci(e){let t=``;for(let n=0;n<e.length;n+=32768)t+=String.fromCharCode(...e.subarray(n,n+32768));return btoa(t)}function wi(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function Ti(e,t){let n=new Int32Array(t.nx*t.nz);for(let r=0;r<n.length;r++)n[r]=Math.round(e[r]/t.q);return{step:t.step,x0:t.x0,z0:t.z0,nx:t.nx,nz:t.nz,q:t.q,data:Ci(xi(n,t.nx,t.nz))}}function Ei(e){let t=Si(wi(e.data),e.nx,e.nz),n=new Float32Array(t.length);for(let r=0;r<n.length;r++)n[r]=t[r]*e.q;return{step:e.step,x0:e.x0,z0:e.z0,nx:e.nx,nz:e.nz,x1:e.x0+(e.nx-1)*e.step,z1:e.z0+(e.nz-1)*e.step,h:n}}function Di(e,t,n){let r=(t-e.x0)/e.step,i=(n-e.z0)/e.step,a=Math.max(0,Math.min(e.nx-2,Math.floor(r))),o=Math.max(0,Math.min(e.nz-2,Math.floor(i))),s=Math.max(0,Math.min(1,r-a)),c=Math.max(0,Math.min(1,i-o)),l=o*e.nx+a,u=e.h[l],d=e.h[l+1],f=e.h[l+e.nx],p=e.h[l+e.nx+1];return u*(1-s)*(1-c)+d*s*(1-c)+f*(1-s)*c+p*s*c}function Oi(e){let t=e.grids.map(Ei),n=[...t].sort((e,t)=>e.step-t.step),r=e.groundY;return Ai({extent:e.extent,groundY:r,datumAod:e.datumAod,grids:t},(e,t)=>{for(let r of n)if(e>=r.x0&&e<=r.x1&&t>=r.z0&&t<=r.z1)return Di(r,e,t);return r})}function ki(e,t){return Ai({extent:e.extent,groundY:e.groundY,datumAod:e.datumAod,grids:e.grids},t.heightAt)}function Ai(e,t){let{grids:n,groundY:r}=e,i=(e,t,r,i)=>{let a=1/0;for(let o of n)o.step<a&&r>=o.x0&&e<=o.x1&&i>=o.z0&&t<=o.z1&&(a=o.step);return a},a=(e,t)=>i(e,t,e,t);return{...e,heightAt:t,stepIn:i,normalAt(e,n,r){let i=r??Math.min(4,Math.max(.5,a(e,n)===1/0?4:a(e,n))),o=t(e+i,n)-t(e-i,n),s=t(e,n+i)-t(e,n-i),c=-o/(2*i),l=-s/(2*i),u=Math.hypot(c,1,l);return[c/u,1/u,l/u]},rangeUnder(e,n=4){let i=1/0,a=-1/0,o=0,s=0,c=(e,n)=>{let r=t(e,n);r<i&&(i=r),r>a&&(a=r),o+=r,s++},l=1/0,u=1/0,d=-1/0,f=-1/0;for(let t=0;t<e.length;t++){let n=e[t],r=e[(t+1)%e.length];c(n[0],n[1]),c((n[0]+r[0])/2,(n[1]+r[1])/2),l=Math.min(l,n[0]),d=Math.max(d,n[0]),u=Math.min(u,n[1]),f=Math.max(f,n[1])}for(let t=l+n/2;t<d;t+=n)for(let r=u+n/2;r<f;r+=n)Ni(t,r,e)&&c(t,r);return s?{min:i,max:a,mean:o/s}:{min:r,max:r,mean:r}}}}function ji(e,t,n=2){return e.rangeUnder(t,n).min}function Mi(e,t,n,r={}){let i=r.q??.001,a=Math.round((t.x1-t.x0)/n)+1,o=Math.round((t.z1-t.z0)/n)+1,s=new Float32Array(a*o);for(let r=0;r<o;r++)for(let i=0;i<a;i++)s[r*a+i]=e(t.x0+i*n,t.z0+r*n);return Oi({attribution:`synthetic`,source:`terrainFromFunction`,groundY:r.groundY??-.2,datumAod:r.datumAod??0,extent:t,grids:[Ti(s,{step:n,x0:t.x0,z0:t.z0,nx:a,nz:o,q:i})]})}function Ni(e,t,n){let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i],s=n[a];o[1]>t!=s[1]>t&&e<(s[0]-o[0])*(t-o[1])/(s[1]-o[1])+o[0]&&(r=!r)}return r}var Pi=e=>e<=16?.05:.05+(e-16)*.004,Fi=10;function Ii(e,t={}){let{x0:n,z0:r,x1:i,z1:a}=e.extent,o=t.maxLeaf??64,s=t.tolerance??Pi,c=e.heightAt,l=Math.round((i-n)/o),u=Math.round((a-r)/o);if(l*o!==i-n||u*o!==a-r)throw Error(`terrain extent must be a whole number of maxLeaf blocks`);let d=[];for(let e=0;e<u;e++)for(let t=0;t<l;t++)d.push({x:n+t*o,z:r+e*o,s:o,kids:null,id:-1});let f=(e,t)=>{let i=Math.floor((e-n)/o),a=Math.floor((t-r)/o);if(i<0||a<0||i>=l||a>=u)return null;let s=d[a*l+i];for(;s.kids;){let n=s.s/2;s=s.kids[+(e>=s.x+n)+(t>=s.z+n?2:0)]}return s},p=e=>{let t=e.s/2;e.kids=[{x:e.x,z:e.z,s:t,kids:null,id:-1},{x:e.x+t,z:e.z,s:t,kids:null,id:-1},{x:e.x,z:e.z+t,s:t,kids:null,id:-1},{x:e.x+t,z:e.z+t,s:t,kids:null,id:-1}]},m=e=>{if(e.kids)return;let t=.001,n=e.s/2;for(let[r,i]of[[e.x-t,e.z+n],[e.x+e.s+t,e.z+n],[e.x+n,e.z-t],[e.x+n,e.z+e.s+t]]){let t=f(r,i);t&&t.s>e.s&&m(t)}p(e)},h=e=>{let t=Math.max(2,Math.min(16,Math.round(e.s/2))),n=c(e.x,e.z),r=c(e.x+e.s,e.z),i=c(e.x,e.z+e.s),a=c(e.x+e.s,e.z+e.s),o=0;for(let s=0;s<=t;s++)for(let l=0;l<=t;l++){let u=l/t,d=s/t,f=n*(1-u)*(1-d)+r*u*(1-d)+i*(1-u)*d+a*u*d,p=Math.abs(c(e.x+u*e.s,e.z+d*e.s)-f);p>o&&(o=p)}return o},g=n=>{if(!n.kids){let r=e.stepIn(n.x,n.z,n.x+n.s,n.z+n.s);if(n.s<=r||n.s<=1||!Number.isFinite(r))return;let i=t.toleranceAt?t.toleranceAt(n.x,n.z,n.s,r):s(n.s);if(!(t.detail?.(n.x,n.z,n.s)||h(n)>i))return;m(n)}for(let e of n.kids??[])g(e)};for(let e of d)g(e);let _=[],v=e=>{if(e.kids)for(let t of e.kids)v(t);else _.push(e)};for(let e of d)v(e);let y=i-n+1,b=new Map,x=[],S=(e,t)=>{let i=Math.round(t-r)*y+Math.round(e-n),a=b.get(i);return a===void 0&&(a=x.length/3,b.set(i,a),x.push(e,c(e,t),t)),a},C=[],w=(e,n,r)=>{if(t.exclude){let i=(x[e*3]+x[n*3]+x[r*3])/3,a=(x[e*3+2]+x[n*3+2]+x[r*3+2])/3;if(t.exclude(i,a))return}C.push(e,n,r)},T=new Int32Array(_.length*Fi).fill(-1);for(let e=0;e<_.length;e++){let t=_[e];t.id=e;let n=e*Fi,r=t.s/2,i=.001,a=(e,n)=>{let r=f(e,n);return!!r&&r.s<t.s},o=a(t.x+r,t.z-i),s=a(t.x+r,t.z+t.s+i),c=a(t.x-i,t.z+r),l=a(t.x+t.s+i,t.z+r),u=S(t.x,t.z),d=S(t.x+t.s,t.z),p=S(t.x,t.z+t.s),m=S(t.x+t.s,t.z+t.s);if(T[n]=u,T[n+1]=d,T[n+2]=p,T[n+3]=m,!o&&!s&&!c&&!l){Math.abs(x[u*3+1]-x[m*3+1])<=Math.abs(x[d*3+1]-x[p*3+1])?(T[n+9]=1,w(u,p,m),w(u,m,d)):(T[n+9]=0,w(u,p,d),w(d,p,m));continue}let h=(e,t,r,i)=>{if(!e)return-1;let a=S(r,i);return T[n+t]=a,a},g=[u];o&&g.push(h(o,5,t.x+r,t.z)),g.push(d),l&&g.push(h(l,6,t.x+t.s,t.z+r)),g.push(m),s&&g.push(h(s,7,t.x+r,t.z+t.s)),g.push(p),c&&g.push(h(c,8,t.x,t.z+r));let v=S(t.x+r,t.z+r);T[n+4]=v;for(let e=0;e<g.length;e++)w(v,g[(e+1)%g.length],g[e])}let E=Float32Array.from(x),D=e=>E[e*3+1];return{positions:E,indices:Uint32Array.from(C),leaves:_.length,vertices:x.length/3,triangles:C.length/3,heightAt:(e,t)=>{let n=f(e,t);if(!n)return c(e,t);let r=n.id*Fi,i=Math.max(0,Math.min(1,(e-n.x)/n.s)),a=Math.max(0,Math.min(1,(t-n.z)/n.s)),o=D(T[r]),s=D(T[r+1]),l=D(T[r+2]),u=D(T[r+3]),d=T[r+4];if(d<0)return T[r+9]===1?a>=i?o+a*(l-o)+i*(u-l):o+i*(s-o)+a*(u-s):i+a<=1?o+i*(s-o)+a*(l-o):u+(1-i)*(l-u)+(1-a)*(s-u);let p=D(d),m=i-.5,h=a-.5,g=Math.max(Math.abs(m),Math.abs(h))/.5;if(g<1e-12)return p;let _=.5+m/g,v=.5+h/g,y,b,x,S;Math.abs(m)>=Math.abs(h)?m>0?[y,b,x,S]=[s,u,T[r+6],v]:[y,b,x,S]=[o,l,T[r+8],v]:h>0?[y,b,x,S]=[l,u,T[r+7],_]:[y,b,x,S]=[o,s,T[r+5],_];let C;return C=x<0?y+(b-y)*S:S<.5?y+(D(x)-y)*(S/.5):D(x)+(b-D(x))*((S-.5)/.5),p+g*(C-p)}}}function Li(e,t,n=4,r=600){let i=Math.ceil((t.x1-t.x0)/n)+1,a=Math.ceil((t.z1-t.z0)/n)+1,o=new Float32Array(i*a).fill(r);for(let[r,s,c,l]of e){let e=Math.max(1,Math.ceil(Math.hypot(c-r,l-s)/(n/2)));for(let u=0;u<=e;u++){let d=r+(c-r)*u/e,f=s+(l-s)*u/e,p=(d-t.x0)/n,m=(f-t.z0)/n;for(let e=Math.floor(m)-1;e<=Math.floor(m)+2;e++)for(let r=Math.floor(p)-1;r<=Math.floor(p)+2;r++){if(r<0||e<0||r>=i||e>=a)continue;let s=Math.hypot(t.x0+r*n-d,t.z0+e*n-f);s<o[e*i+r]&&(o[e*i+r]=s)}}}let s=n*Math.SQRT2;for(let e=0;e<a;e++)for(let t=0;t<i;t++){let r=e*i+t,a=o[r];t>0&&(a=Math.min(a,o[r-1]+n)),e>0&&(a=Math.min(a,o[r-i]+n),t>0&&(a=Math.min(a,o[r-i-1]+s)),t<i-1&&(a=Math.min(a,o[r-i+1]+s))),o[r]=a}for(let e=a-1;e>=0;e--)for(let t=i-1;t>=0;t--){let r=e*i+t,c=o[r];t<i-1&&(c=Math.min(c,o[r+1]+n)),e<a-1&&(c=Math.min(c,o[r+i]+n),t<i-1&&(c=Math.min(c,o[r+i+1]+s)),t>0&&(c=Math.min(c,o[r+i-1]+s))),o[r]=c}return(e,s)=>{let c=Math.max(0,Math.min(i-1,(e-t.x0)/n)),l=Math.max(0,Math.min(a-1,(s-t.z0)/n)),u=Math.min(i-2,Math.floor(c)),d=Math.min(a-2,Math.floor(l)),f=c-u,p=l-d,m=d*i+u,h=o[m]*(1-f)*(1-p)+o[m+1]*f*(1-p)+o[m+i]*(1-f)*p+o[m+i+1]*f*p;return Math.min(r,h)}}var Ri={fine:.03,grow:40,cap:1.5};function zi(e,t={}){let{fine:n,grow:r,cap:i}={...Ri,...t};return(t,a,o,s)=>{if(s<4)return s<=1?Math.max(n,.04):Math.max(n,.06);let c=Math.max(0,e(t+o/2,a+o/2)-o/2);return Math.min(i,n*Math.exp(c/r))}}var Bi={bankDeg:28,wallDeg:58,wallKeepDeg:50,wallMinArea:40};function Vi(e,t={}){let{bankDeg:n,wallDeg:r,wallKeepDeg:i,wallMinArea:a}={...Bi,...t},o=e=>Math.cos(e*Math.PI/180),s=o(n),c=o(r),l=o(Math.min(i,r)),u=e.positions,d=e.indices,f=d.length/3,p=new Float64Array(f),m=new Float64Array(f);for(let e=0;e<f;e++){let t=d[e*3]*3,n=d[e*3+1]*3,r=d[e*3+2]*3,i=u[n]-u[t],a=u[n+1]-u[t+1],o=u[n+2]-u[t+2],s=u[r]-u[t],c=u[r+1]-u[t+1],l=u[r+2]-u[t+2],f=a*l-o*c,h=o*s-i*l,g=i*c-a*s,_=Math.hypot(f,h,g);p[e]=_>0?Math.abs(h)/_:1,m[e]=_/2}let h=[],g=new Int32Array(f).fill(-1);for(let e=0;e<f;e++)p[e]<=l&&(g[e]=h.length,h.push(e));let _=Int32Array.from(h,(e,t)=>t),v=e=>{let t=e;for(;_[t]!==t;)t=_[t];for(;_[e]!==t;){let n=_[e];_[e]=t,e=n}return t},y=new Map;for(let e of h)for(let t=0;t<3;t++){let n=d[e*3+t],r=d[e*3+(t+1)%3],i=n<r?n*67108864+r:r*67108864+n,a=y.get(i);if(a===void 0)y.set(i,e);else{let t=v(g[e]),n=v(g[a]);t!==n&&(_[t]=n)}}let b=new Float64Array(h.length),x=new Uint8Array(h.length);for(let e of h){let t=v(g[e]);b[t]=b[t]+m[e],p[e]<=c&&(x[t]=1)}let S=[],C=[],w=[];for(let e=0;e<f;e++){let t=g[e],n=p[e]>=s?S:C;if(t>=0){let e=v(t);x[e]&&b[e]>=a&&(n=w)}n.push(d[e*3],d[e*3+1],d[e*3+2])}return{ground:Uint32Array.from(S),bank:Uint32Array.from(C),wall:Uint32Array.from(w)}}var Hi={trunk:{width:7,lane:3.3,pavement:3,surface:`asphalt`},primary:{width:7,lane:3.1,pavement:2.5,surface:`asphalt`},secondary:{width:6.5,lane:3,pavement:2.5,surface:`asphalt`},tertiary:{width:6,lane:3,pavement:2.2,surface:`asphalt`},minor:{width:5.5,lane:2.8,pavement:2,surface:`asphalt`},service:{width:3.5,lane:3,pavement:0,surface:`asphalt`},pedestrian:{width:6,lane:3,pavement:0,surface:`paving`},path:{width:2,lane:2,pavement:0,surface:`paving`},cycleway:{width:2.5,lane:2.5,pavement:0,surface:`paving`}};function Ui(e){let t=Hi[e.cls];return e.width===void 0?e.lanes!==void 0&&t.surface===`asphalt`?{width:Math.max(t.width*.6,e.lanes*t.lane),basis:`lanes`}:{width:t.width,basis:`class`}:{width:Math.min(40,Math.max(1,e.width)),basis:`tag`}}var Wi={stock:{tile:[2.7,3.3],what:`London stock brick, a sash window with stone cill and lintel`},red:{tile:[3,3.6],what:`red brick, segmental-arched windows, a stone string course`},stone:{tile:[3,3.6],what:`stone or stucco, tall windows with surrounds`},panel:{tile:[3,3],what:`pale cladding panels, a wide casement with dark frame`},glass:{tile:[1.5,3.9],what:`curtain wall: spandrel band and glazing between mullions`},shop:{tile:[3,4],what:`shopfront: stall riser, plate glass, fascia and cornice`}},Gi=.45,Ki=[2.5,4.8],qi=.3,Ji=.3,Yi={minX:-350,maxX:290,minZ:-950,maxZ:-140},Xi=e=>e[0]>=Yi.minX&&e[0]<=Yi.maxX&&e[1]>=Yi.minZ&&e[1]<=Yi.maxZ;function Zi(e,t=0){let n=(Math.trunc(e)^Math.imul(t+1,2654435769))>>>0;return n=Math.imul(n^n>>>16,2246822507),n=Math.imul(n^n>>>13,3266489909),n^=n>>>16,(n>>>0)/4294967296}function Qi(e){let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t}var $i=e=>Math.abs(Qi(e))/2;function ea(e){let t=0,n=0;for(let r of e)t+=r[0],n+=r[1];return[t/e.length,n/e.length]}var ta=e=>Wi[e].tile[1],na={house:3,terrace:4,residential:4,apartments:5,yes:3,retail:2,commercial:4,office:6,hotel:5,school:3,church:3,university:4,warehouse:2,industrial:2,sports_hall:1,service:1,kiosk:1,gatehouse:2,silo:5,civic:4,dormitory:6,construction:3,disused_station:2,train_station:2,air_shaft:1,roof:1},ra=/\b(cafe|caf[eé]|coffee|bar|pub|restaurant|pizza|burger|thai|kebab|barber|beauty|salon|pharmacy|supermarket|deli|bakery|shop|store|market|express|tesco|spar|clinic|laser|bistro|grill|tavern|arms|inn)\b/i,ia=/coal drops|granary|fish and coal|canal museum|lighterman|cruising club|lock cottage|goods|station|pump|gasholder|depot/i;function aa(e,t=$i(e.pts),n=ea(e.pts)){let r=e.levels??0,i=Zi(e.id,3),a=e.name??``;if(ia.test(a))return`red`;switch(e.kind){case`office`:return r>=5||t>1500?`glass`:`panel`;case`commercial`:return r>=5||t>2500?Xi(n)?`glass`:`panel`:r<=4&&t<600?`stock`:`panel`;case`church`:case`hotel`:return`stone`;case`school`:case`warehouse`:case`industrial`:case`silo`:case`service`:case`gatehouse`:case`disused_station`:return`red`;case`university`:return`red`;case`civic`:case`dormitory`:case`construction`:case`train_station`:return`panel`;case`sports_hall`:return`stock`;case`apartments`:return r>=6||t>1800||Xi(n)?`panel`:i<.45?`red`:`stock`}return r>=7||Xi(n)&&(t>450||r>=5)?`panel`:i<.14?`stone`:i<.3&&e.kind!==`terrace`?`red`:`stock`}function oa(e,t=$i(e.pts)){if(e.kind===`retail`)return!0;if([`house`,`terrace`,`church`,`school`,`warehouse`,`industrial`,`service`,`kiosk`,`gatehouse`,`university`,`civic`].includes(e.kind)||t>3e3)return!1;let n=e.name??``;return ra.test(n)?!0:(e.kind===`commercial`||e.kind===`hotel`)&&(e.levels??3)<=5&&t<1500}function sa(e,t,n=$i(e.pts)){let r=ta(t),i,a,o=e.levels!==void 0&&e.levels>=1?Math.round(e.levels):0;if(e.height!==void 0)i=`height`,a=e.height;else if(o>0)i=`levels`,a=o*r+Gi;else{i=`assumed`;let t=na[e.kind]??3;a=(n<25?1:n<60?Math.min(2,t):t)*r+Gi}let s=Math.min(120,Math.max(3,a)),c=s-Gi;return(o<1||c/o<Ki[0]||c/o>Ki[1])&&(o=Math.max(1,Math.round(c/r))),{height:s,basis:i,storeys:o,storeyHeight:c/o}}function ca(e){return Qi(e)<0?e.slice().reverse():e.slice()}function la(e){let t=$i(e.pts),n=ea(e.pts);if(e.kind===`roof`){let n=Math.min(120,Math.max(2.6999999999999997,e.height??3.9));return{id:e.id,ring:ca(e.pts),style:`stock`,shop:!1,area:t,canopy:!0,height:n,basis:e.height===void 0?`assumed`:`height`,storeys:1,storeyHeight:n-qi}}let r=aa(e,t,n),i=sa(e,r,t);return{id:e.id,ring:ca(e.pts),style:r,shop:oa(e,t)&&i.storeys>=1,area:t,canopy:!1,...i}}var ua=[.8,1.45];function da(e,t){let n=Math.max(1,Math.round(e/t)),r=e/(n*t);return r<ua[0]||r>ua[1]?{bays:0,stretch:1}:{bays:n,stretch:r}}function fa(e){let t=[];for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length],a=i[0]-r[0],o=i[1]-r[1],s=Math.hypot(a,o);s<.05||t.push({i:n,a:r,b:i,length:s,normal:[o/s,-a/s],mid:[(r[0]+i[0])/2,(r[1]+i[1])/2]})}return t}var pa=class{positions=[];normals=[];uvs=[];colors=[];indices=[];get vertexCount(){return this.positions.length/3}get triangleCount(){return this.indices.length/3}tri(e,t,n,r,i,a,o,s){let c=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],l=[n[0]-e[0],n[1]-e[1],n[2]-e[2]],u=[c[1]*l[2]-c[2]*l[1],c[2]*l[0]-c[0]*l[2],c[0]*l[1]-c[1]*l[0]],d=Math.hypot(u[0],u[1],u[2]);if(d<1e-12)return;u=[u[0]/d,u[1]/d,u[2]/d];let f=[e,t,n],p=[r,i,a];u[0]*s[0]+u[1]*s[1]+u[2]*s[2]<0&&(u=[-u[0],-u[1],-u[2]],f=[e,n,t],p=[r,a,i]);let m=this.vertexCount;for(let e=0;e<3;e++){let t=f[e],n=p[e];this.positions.push(t[0],t[1],t[2]),this.normals.push(u[0],u[1],u[2]),this.uvs.push(n[0],n[1]),this.colors.push(o[0],o[1],o[2])}this.indices.push(m,m+1,m+2)}quad(e,t,n,r,i,a,o,s,c,l){this.tri(e,t,n,i,a,o,c,l),this.tri(e,n,r,i,o,s,c,l)}},ma=[0,1,0];function ha(e){let t=e.length;if(t<3)return[];let n=Array.from({length:t},(e,t)=>t);Qi(e)<0&&n.reverse();let r=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]),i=(e,t,n,i)=>r(t,n,e)>=0&&r(n,i,e)>=0&&r(i,t,e)>=0,a=[],o=0;for(;n.length>3&&o++<t*t;){let t=!1;for(let o=0;o<n.length;o++){let s=n[(o+n.length-1)%n.length],c=n[o],l=n[(o+1)%n.length],u=e[s],d=e[c],f=e[l];if(r(u,d,f)<=1e-9)continue;let p=!0;for(let t of n){if(t===s||t===c||t===l)continue;let n=e[t];if(!(n[0]===u[0]&&n[1]===u[1]||n[0]===d[0]&&n[1]===d[1]||n[0]===f[0]&&n[1]===f[1])&&i(n,u,d,f)){p=!1;break}}if(p){a.push(s,c,l),n.splice(o,1),t=!0;break}}if(!t){let t=0,i=1/0;for(let a=0;a<n.length;a++){let o=Math.abs(r(e[n[(a+n.length-1)%n.length]],e[n[a]],e[n[(a+1)%n.length]]));o<i&&(i=o,t=a)}n.splice(t,1)}}return n.length===3&&a.push(n[0],n[1],n[2]),a}var ga=[0,-1,0],_a={lift:.1,maxEdge:8,planar:.03};function va(e){let t=1/0,n=-1/0,r=1/0,i=-1/0;for(let a of e)a[0]<t&&(t=a[0]),a[0]>n&&(n=a[0]),a[1]<r&&(r=a[1]),a[1]>i&&(i=a[1]);return e.length?Math.max(n-t,i-r):0}var ya=2e4;function ba(e,t,n){let r=(e,r,i)=>(t[r]-t[e])*(n[i]-n[e])-(n[r]-n[e])*(t[i]-t[e]),i=(e,r,i,a)=>{let o=t[e]-t[a],s=n[e]-n[a],c=t[r]-t[a],l=n[r]-n[a],u=t[i]-t[a],d=n[i]-n[a];return(o*o+s*s)*(c*d-u*l)-(c*c+l*l)*(o*d-u*s)+(u*u+d*d)*(o*l-c*s)};for(let t=0;t<40;t++){let t=new Map;for(let n=0;n<e.length;n+=3)for(let r=0;r<3;r++){let i=e[n+r],a=e[n+(r+1)%3],o=i<a?i*1048576+a:a*1048576+i,s=t.get(o);s?s.push(n):t.set(o,[n])}let n=new Set,a=0;for(let o of t.values()){if(o.length!==2)continue;let t=o[0],s=o[1];if(n.has(t)||n.has(s))continue;let c=0,l=0,u=0;for(let n=0;n<3;n++){let r=e[t+n],i=e[t+(n+1)%3];e[s]!==i&&e[s+1]!==i&&e[s+2]!==i||e[s]!==r&&e[s+1]!==r&&e[s+2]!==r||(c=r,l=i,u=e[t+(n+2)%3])}let d=[e[s],e[s+1],e[s+2]].find(e=>e!==c&&e!==l),f=r(c,l,u);Math.abs(f)<1e-9||Math.abs(r(l,c,d))<1e-9||r(u,d,c)*r(u,d,l)>=0||i(c,l,u,d)*(f>0?1:-1)<=1e-9||(e[t]=u,e[t+1]=c,e[t+2]=d,e[s]=u,e[s+1]=d,e[s+2]=l,n.add(t),n.add(s),a++)}if(a===0)break}}function xa(e,t,n,r,i){let a=[],o=[],s=[];for(let t of e)a.push(t[0]),o.push(t[1]),s.push(n(t[0],t[1]));let c=(e,t)=>e<t?e*1048576+t:t*1048576+e,l=(e,t)=>Math.hypot(a[e]-a[t],o[e]-o[t]),u=(e,t,r,c)=>{let l=Math.max(2,Math.min(20,Math.ceil(c/2)));for(let c=0;c<=l;c++)for(let u=0;c+u<=l;u++){let d=l-c-u;if(c===l||u===l||d===l)continue;let f=c/l,p=u/l,m=d/l,h=a[e]*f+a[t]*p+a[r]*m,g=o[e]*f+o[t]*p+o[r]*m;if(Math.abs(n(h,g)-(s[e]*f+s[t]*p+s[r]*m))>i)return!1}return!0},d=t.slice();ba(d,a,o);for(let e=0;e<16&&d.length/3<ya;e++){let e=new Map,t=(t,r)=>{let i=c(t,r);if(e.has(i))return;let l=(a[t]+a[r])/2,u=(o[t]+o[r])/2;e.set(i,a.length),a.push(l),o.push(u),s.push(n(l,u))};for(let e=0;e<d.length;e+=3){let n=d[e],i=d[e+1],a=d[e+2],o=l(n,i),s=l(i,a),c=l(a,n),f=Math.max(o,s,c);f<=r||u(n,i,a,f)||(f===o?t(n,i):f===s?t(i,a):t(a,n))}if(e.size===0)break;let i=[],f=(e,t,n,r,a)=>{i.push(r,t,a),l(e,a)<=l(r,n)?i.push(e,r,a,e,a,n):i.push(e,r,n,r,a,n)};for(let t=0;t<d.length;t+=3){let n=d[t],r=d[t+1],a=d[t+2],o=e.get(c(n,r)),s=e.get(c(r,a)),l=e.get(c(a,n)),u=(o===void 0?0:1)|(s===void 0?0:2)|(l===void 0?0:4);u===0?i.push(n,r,a):u===1?i.push(n,o,a,o,r,a):u===2?i.push(r,s,n,s,a,n):u===4?i.push(a,l,r,l,n,r):u===3?f(n,r,a,o,s):u===6?f(r,a,n,s,l):u===5?f(a,n,r,l,o):i.push(n,o,l,o,r,s,l,s,a,o,s,l)}d=i}let f=[];for(let e=0;e<d.length;e+=3){let t=e=>[a[e],s[e],o[e]];f.push([t(d[e]),t(d[e+1]),t(d[e+2])])}return f}function Sa(e,t,n,r,i=ma,a={}){let o=ha(t),s=e=>[e[0],e[1]];if(typeof n==`function`){let s=(e,t)=>n(e,t,0,0);for(let[n,c,l]of xa(t,o,s,a.maxEdge??16,a.planar??.02))e.tri(n,c,l,[n[0],n[2]],[c[0],c[2]],[l[0],l[2]],r,i)}else for(let a=0;a<o.length;a+=3){let c=t[o[a]],l=t[o[a+1]],u=t[o[a+2]];e.tri([c[0],n,c[1]],[l[0],n,l[1]],[u[0],n,u[1]],s(c),s(l),s(u),r,i)}}function Ca(e,t,n=2){let r=[];for(let i=0;i<t.length;i++){let a=t[i],o=t[(i+1)%t.length],s=Math.max(1,Math.ceil(Math.hypot(o[0]-a[0],o[1]-a[1])/n));for(let t=0;t<s;t++)r.push(e(a[0]+(o[0]-a[0])*t/s,a[1]+(o[1]-a[1])*t/s))}r.sort((e,t)=>e-t);let i=r.length>>1;return r.length%2?r[i]:(r[i-1]+r[i])/2}function wa(e,t,n=2.5){let r=e.length,i=[];for(let t=0;t+1<r;t++){let n=e[t],r=e[t+1],a=Math.hypot(r[0]-n[0],r[1]-n[1])||1;i.push([(r[1]-n[1])/a,-(r[0]-n[0])/a])}return e.map((e,r)=>{let a=i[r-1],o=i[r],s=a&&o?[a[0]+o[0],a[1]+o[1]]:a??o??[0,0],c=Math.hypot(s[0],s[1])||1,l=[s[0]/c,s[1]/c],u=a??o??l,d=Math.max(1/n,l[0]*u[0]+l[1]*u[1]);return[e[0]+l[0]*t/d,e[1]+l[1]*t/d]})}function Ta(e){let t=[0];for(let n=1;n<e.length;n++){let r=e[n-1],i=e[n];t.push(t[n-1]+Math.hypot(i[0]-r[0],i[1]-r[1]))}return t}function Ea(e,t,n){for(let r=1;r<e.length;r++)if(n<=t[r]||r===e.length-1){let i=e[r-1],a=e[r],o=t[r]-t[r-1]||1,s=Math.min(1,Math.max(0,(n-t[r-1])/o));return[i[0]+(a[0]-i[0])*s,i[1]+(a[1]-i[1])*s]}return e[e.length-1]}function Da(e,t,n,r){let i=[],a=0;for(let o=0;o<n.length&&(i.push({s:n[o],a:e[o],b:t[o]}),o+1!==n.length);o++){let s=n[o],c=n[o+1];for(;a<r.length&&r[a]<=s;)a++;for(;a<r.length&&r[a]<c;){let n=r[a++],l=(n-s)/(c-s),u=e[o],d=e[o+1],f=t[o],p=t[o+1];n>i[i.length-1].s&&i.push({s:n,a:[u[0]+(d[0]-u[0])*l,u[1]+(d[1]-u[1])*l],b:[f[0]+(p[0]-f[0])*l,f[1]+(p[1]-f[1])*l]})}}return i}function Oa(e,t,n,r={}){let i=r.tolerance??.06,a=r.step??1,o=r.maxSpacing??1/0,s=Ta(e),c=t.map(t=>wa(e,t)),l=[];for(let r=0;r+1<e.length;r++){let e=s[r],u=s[r+1]-e,d=Math.round(u/a);if(d<2)continue;let f=c.map((i,a)=>{let o=i[r],s=i[r+1],c=new Float64Array(d+1);for(let r=0;r<=d;r++)c[r]=n(o[0]+(s[0]-o[0])*r/d,o[1]+(s[1]-o[1])*r/d,e+u*r/d,t[a]);return c}),p=new Uint8Array(d+1),m=[[0,d]];for(;m.length;){let[e,t]=m.pop(),n=i,r=-1;for(let i of f){let a=i[e],o=i[t];for(let s=e+1;s<t;s++){let c=Math.abs(i[s]-(a+(o-a)*(s-e)/(t-e)));c>n&&(n=c,r=s)}}r<0&&t-e>=2&&(t-e)*u/d>o&&(r=e+t>>1),r>=0&&(p[r]=1,m.push([e,r],[r,t]))}for(let t=1;t<d;t++)p[t]&&l.push(e+u*t/d)}return l}function ka(e,t,n,r,i,a,o={}){if(t.length<2||n===r)return;let s=wa(t,n),c=wa(t,r),l=Ta(t),u=Math.abs(r-n),d=typeof i==`function`?i:()=>i,f=Da(s,c,l,typeof i==`function`?o.cuts??Oa(t,[n,r],i,o):[]);for(let t=0;t+1<f.length;t++){let i=f[t],o=f[t+1],s=i.a,c=o.a,l=i.b,p=o.b;e.quad([s[0],d(s[0],s[1],i.s,n),s[1]],[l[0],d(l[0],l[1],i.s,r),l[1]],[p[0],d(p[0],p[1],o.s,r),p[1]],[c[0],d(c[0],c[1],o.s,n),c[1]],[i.s,0],[i.s,u],[o.s,u],[o.s,0],a,ma)}}function Aa(e,t,n){let r=Ta(e),i=t=>Ea(e,r,t),a=[i(t)];for(let i=1;i<e.length-1;i++)r[i]>t&&r[i]<n&&a.push(e[i]);return a.push(i(n)),a}var ja=e=>Ta(e).pop()||0;function Ma(e,t,n,r){let i=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]);return i(e,t,n)*i(e,t,r)<0&&i(n,r,e)*i(n,r,t)<0}var Na=class{cells=new Map;cell;constructor(e=40){this.cell=e}add(e){let t=Math.floor(Math.min(e.a[0],e.b[0])/this.cell),n=Math.floor(Math.max(e.a[0],e.b[0])/this.cell),r=Math.floor(Math.min(e.a[1],e.b[1])/this.cell),i=Math.floor(Math.max(e.a[1],e.b[1])/this.cell);for(let a=t;a<=n;a++)for(let t=r;t<=i;t++){let n=`${a},${t}`,r=this.cells.get(n);r?r.push(e):this.cells.set(n,[e])}}crosses(e,t){let n=Math.floor(Math.min(e[0],t[0])/this.cell),r=Math.floor(Math.max(e[0],t[0])/this.cell),i=Math.floor(Math.min(e[1],t[1])/this.cell),a=Math.floor(Math.max(e[1],t[1])/this.cell);for(let o=n;o<=r;o++)for(let n=i;n<=a;n++)for(let r of this.cells.get(`${o},${n}`)??[])if(Ma(e,t,r.a,r.b))return!0;return!1}nearest(e,t){let n=1/0,r=Math.floor((e[0]-t)/this.cell),i=Math.floor((e[0]+t)/this.cell),a=Math.floor((e[1]-t)/this.cell),o=Math.floor((e[1]+t)/this.cell);for(let t=r;t<=i;t++)for(let r=a;r<=o;r++)for(let i of this.cells.get(`${t},${r}`)??[]){let t=i.b[0]-i.a[0],r=i.b[1]-i.a[1],a=t*t+r*r||1,o=Math.min(1,Math.max(0,((e[0]-i.a[0])*t+(e[1]-i.a[1])*r)/a)),s=Math.hypot(e[0]-(i.a[0]+t*o),e[1]-(i.a[1]+r*o))-i.reach;s<n&&(n=s)}return n}};function Pa(e,t,n=18){let r=t.nearest([e.mid[0]+e.normal[0]*4,e.mid[1]+e.normal[1]*4],n),i=t.nearest([e.mid[0]-e.normal[0]*4,e.mid[1]-e.normal[1]*4],n);return r<=n&&r<i}var Fa=[`stock`,`red`,`stone`,`panel`,`glass`,`shop`,`roof`,`asphalt`,`pavement`,`paint`,`plaza`,`grass`,`water`],Ia=.5,La={grass:.02,water:.03,plaza:.05,pavement:.07,asphalt:.09,paint:.1},Ra=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,za=e=>[Ra((e>>16&255)/255),Ra((e>>8&255)/255),Ra((e&255)/255)],Ba=(e,t)=>[Math.min(1,e[0]*t),Math.min(1,e[1]*t),Math.min(1,e[2]*t)];function Va(e){let t=.84+Zi(e,1)*.3,n=Zi(e,2)*2-1;return[Math.min(1.1,t*(1+.05*n)),t,Math.min(1.1,t*(1-.07*n))]}function Ha(e){let t=Zi(e,5);return Ba(za(t<.55?5659232:t<.75?5003108:t<.88?8355707:8014650),.85+Zi(e,4)*.35)}function Ua(e,t,n){let r=n+e.storeys*e.storeyHeight;if(!t)return[{key:e.style,y0:n,y1:r,storeys:e.storeys}];if(e.storeys===1)return[{key:`shop`,y0:n,y1:r,storeys:1}];let i=Wi.shop.tile[1],a=r-n-i,o=e.storeys-1;return a/o<Ki[0]?[{key:e.style,y0:n,y1:r,storeys:e.storeys}]:[{key:`shop`,y0:n,y1:n+i,storeys:1},{key:e.style,y0:n+i,y1:r,storeys:o}]}function Wa(e,t,n,r,i,a,o){let s=a/2,c=[[t-s,n-s],[t+s,n-s],[t+s,n+s],[t-s,n+s]];for(let a=0;a<4;a++){let s=c[a],l=c[(a+1)%4],u=[Math.sign((s[0]+l[0])/2-t),0,Math.sign((s[1]+l[1])/2-n)];e.quad([s[0],r,s[1]],[l[0],r,l[1]],[l[0],i,l[1]],[s[0],i,s[1]],[0,0],[1,0],[1,1],[0,1],o,u)}}function Ga(e,t,n){let r=Ha(t.id),i=n+t.height,a=i-qi;for(let n of fa(t.ring)){let t=[n.normal[0],0,n.normal[1]];e.roof.quad([n.a[0],a,n.a[1]],[n.b[0],a,n.b[1]],[n.b[0],i,n.b[1]],[n.a[0],i,n.a[1]],[0,0],[1,0],[1,1],[0,1],Ba(r,1.45),t)}Sa(e.roof,t.ring,i,r),Sa(e.roof,t.ring,a,Ba(r,.5),ga);for(let i of t.ring)Wa(e.roof,i[0],i[1],n,a,Ji,Ba(r,.8))}function Ka(e,t,n,r,i){if(t.canopy){Ga(e,t,r);return}let a=Va(t.id),o=Ha(t.id),s=Ba(o,1.45),c=r+t.storeys*t.storeyHeight,l=c,u=c+Gi;for(let c of fa(t.ring)){i.walls++;let d=t.shop&&Pa(c,n);d&&i.shopWalls++;let f=[c.normal[0],0,c.normal[1]],p=[-c.normal[0],0,-c.normal[1]];for(let n of Ua(t,d,r)){let t=Wi[n.key],r=da(c.length,t.tile[0]);r.bays===0&&i.blankWalls++;let o=r.bays===0?.05*t.tile[0]:r.bays*t.tile[0],s=r.bays===0?.05*t.tile[0]:0,l=n.storeys*t.tile[1];e[n.key].quad([c.a[0],n.y0,c.a[1]],[c.b[0],n.y0,c.b[1]],[c.b[0],n.y1,c.b[1]],[c.a[0],n.y1,c.a[1]],[s,0],[o,0],[o,l],[s,l],a,f)}e.roof.quad([c.a[0],l,c.a[1]],[c.b[0],l,c.b[1]],[c.b[0],u,c.b[1]],[c.a[0],u,c.a[1]],[0,0],[1,0],[1,1],[0,1],s,f),e.roof.quad([c.a[0],l,c.a[1]],[c.b[0],l,c.b[1]],[c.b[0],u,c.b[1]],[c.a[0],u,c.a[1]],[0,0],[1,0],[1,1],[0,1],o,p)}Sa(e.roof,t.ring,l,o)}var qa=()=>Object.fromEntries(Fa.map(e=>[e,new pa])),Ja=[.78,.78,.76],Ya=[1,1,.96],Xa=[.86,.86,.8];function Za(e,t){return t.some(t=>I(e,t))}function Qa(e,t,n){let r=[],i=null;for(let a=0;a+1<e.length;a++){let o=e[a],s=e[a+1];if(t([(o[0]+s[0])/2,(o[1]+s[1])/2])){i=null;continue}let c=n(o,s);i&&i.lifted===c?i.line.push(s):(i={line:[o,s],lifted:c},r.push(i))}return r}function $a(e,t,n,r,i){if(r){let n=ja(t)||1,r=t[0],i=t[t.length-1],a=e(r[0],r[1]),o=e(i[0],i[1]),s=(e,t,r)=>a+(o-a)*Math.min(n,Math.max(0,r))/n;return{ground:s,cuts:[],centre:e=>s(0,0,e,0)}}let a=(t,n)=>e(t,n),o=Oa(t,[-n,n],a,i),s=null,c=[];return{ground:a,cuts:o,centre:r=>{s||(s=Da(wa(t,-n),wa(t,n),Ta(t),o),c=s.map(t=>(e(t.a[0],t.a[1])+e(t.b[0],t.b[1]))/2));let i=0,a=s.length-1;if(r<=s[0].s)return c[0];if(r>=s[a].s)return c[a];for(;a-i>1;){let e=i+a>>1;s[e].s<=r?i=e:a=e}let l=s[i].s,u=(r-l)/(s[a].s-l||1);return c[i]+(c[a]-c[i])*u}}}function eo(e,t,n={}){let r=n.groundY??-.2,i=n.hidden??new Set,a=n.exclude??[],o=n.terrain,s=o?(e,t)=>o.heightAt(e,t):null,c=s?n.drape?.lift??0:0,l=qa(),u={buildings:0,canopies:0,walls:0,shopWalls:0,blankWalls:0,roads:0,roadsSkipped:0,liftedRuns:0,canals:0,areas:0,byBasis:{height:0,levels:0,assumed:0},byStyle:{stock:0,red:0,stone:0,panel:0,glass:0,shop:0}},d=new Na,f=t.roads.filter(e=>[`trunk`,`primary`,`secondary`,`tertiary`,`minor`,`pedestrian`].includes(e.cls));for(let e of f){let t=Ui(e).width/2+Hi[e.cls].pavement;for(let n=0;n+1<e.pts.length;n++)d.add({a:e.pts[n],b:e.pts[n+1],reach:t})}for(let t of e){if(i.has(t.id)||t.pts.length<3)continue;let e=la(t);u.buildings++,u.byBasis[e.basis]++,e.canopy?u.canopies++:u.byStyle[e.style]++,Ka(l,e,d,o?ji(o,e.ring):r,u)}let p=e=>e===`water`?{key:`water`,color:[1,1,1]}:e===`paved`?{key:`plaza`,color:[1,1,1]}:e===`pitch`?{key:`grass`,color:[.62,.78,.7]}:e===`wood`?{key:`grass`,color:[.62,.78,.55]}:{key:`grass`,color:[1,1,1]};for(let e of t.areas){if(Za(ea(e.pts),a))continue;let t=p(e.kind),i=La[t.key],o=e.kind===`water`&&va(e.pts)<=60,d=s?o?Ca(s,e.pts)+i+c:(e,t)=>s(e,t)+i+c:r+i;Sa(l[t.key],e.pts,d,t.color,ma,n.drape),u.areas++}for(let e of t.canals){let t=e.width??9,i=r+La.water;if(s){let t=Ta(e.pts);i=(n,r,i)=>{let a=Ea(e.pts,t,i);return s(a[0],a[1])+La.water+c}}ka(l.water,e.pts,-t/2,t/2,i,[1,1,1],n.drape),u.canals++}let m=new Na,h=n.rails??[];for(let e=0;e+5<h.length;e+=6)m.add({a:[h[e],h[e+2]],b:[h[e+3],h[e+5]],reach:0});let g=[`path`,`cycleway`,`pedestrian`,`service`,`minor`,`tertiary`,`secondary`,`primary`,`trunk`],_=t.roads.slice().sort((e,t)=>g.indexOf(e.cls)-g.indexOf(t.cls)),v=[];for(let e of _){let t=Qa(e.pts,e=>Za(e,a),(e,t)=>m.crosses(e,t));if(t.length===0){u.roadsSkipped++;continue}let i=Hi[e.cls],{width:o}=Ui(e),d=o/2;for(let a of t){let t=a.lifted?Ia:0;a.lifted&&u.liftedRuns++;let f=a.line,p=s?$a(s,f,d,a.lifted||e.bridge===!0,n.drape):null,m=p?.cuts,h=(e,n=0)=>p?(r,i,a,o)=>p.ground(r,i,a,o)+e+t+n+c:r+e+t+n;if(n.lamps!==!1&&v.push({id:e.id,cls:e.cls,half:d,line:f,y:h(La.pavement)}),i.surface===`paving`)ka(l.pavement,f,-d,d,h(La.pavement),Ya,{cuts:m});else if(ka(l.asphalt,f,-d,d,h(La.asphalt),[1,1,1],{cuts:m}),i.pavement>0&&(ka(l.pavement,f,d,d+i.pavement,h(La.pavement),Ja,{cuts:m}),ka(l.pavement,f,-d-i.pavement,-d,h(La.pavement),Ja,{cuts:m}),ka(l.pavement,f,d,d+.18,h(La.pavement,.002),Ya,{cuts:m}),ka(l.pavement,f,-d-.18,-d,h(La.pavement,.002),Ya,{cuts:m})),!e.oneway&&o>=5.4&&i.pavement>0){let e=ja(f);for(let n=1;n+3<e;n+=9){let e=Aa(f,n,n+3);p?ka(l.paint,e,-.08,.08,(e,r,i)=>p.centre(n+i)+La.paint+t+c,Xa,{cuts:p.cuts.filter(e=>e>n&&e<n+3).map(e=>e-n)}):ka(l.paint,e,-.08,.08,r+La.paint+t,Xa)}}}u.roads++}let y=e.map(e=>{let t=1/0,n=-1/0,r=1/0,i=-1/0;for(let a of e.pts)a[0]<t&&(t=a[0]),a[0]>n&&(n=a[0]),a[1]<r&&(r=a[1]),a[1]>i&&(i=a[1]);return{minX:t,maxX:n,minZ:r,maxZ:i}}),b=t=>e.some((e,n)=>{let r=y[n];return t[0]>=r.minX&&t[0]<=r.maxX&&t[1]>=r.minZ&&t[1]<=r.maxZ&&I(t,e.pts)}),x=[];n.trees!==!1&&t.trees.forEach((e,t)=>{if(Za(e,a)||b(e))return;let n={x:e[0],z:e[1],height:6+Zi(t,7)*6,yaw:Zi(t,8)*Math.PI*2,tone:Zi(t,9)};s&&(n.y=s(e[0],e[1])),x.push(n)});let S=new Na;for(let e of t.roads)if(Hi[e.cls].surface===`asphalt`||e.cls===`pedestrian`)for(let t=0;t+1<e.pts.length;t++)S.add({a:e.pts[t],b:e.pts[t+1],reach:Ui(e).width/2});return{meshes:l,trees:x,lamps:n.lamps===!1?[]:pi(v,{rand:Zi,modern:Xi,blocked:e=>Za(e,a)||b(e)||S.nearest(e,6)<.3}),stats:u}}function to(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new se;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=no(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=no(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function no(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new h(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var ro=.0254,io={brick:{tile:[57*ro,24*ro],px:[579,244],density:[350,450],average:10520922,repeat:!0,source:`Imperial brick 9 x 4.5 x 3 in, four courses to the foot; joint 3/8 in ASSUMED`},brickRed:{tile:[57*ro,24*ro],px:[579,244],density:[350,450],average:11692370,repeat:!0,source:`Imperial brick 9 x 4.5 x 3 in as the stock brick; the red from R-lighting-materials-c (Midland Grand front), shades ASSUMED`},stone:{tile:[1.2,.6],px:[360,180],density:[250,350],average:11115132,repeat:!0,source:`ASSUMED block size 0.6 x 0.3 m`},slate:{tile:[1.2,1],px:[192,160],density:[140,200],average:5397091,repeat:!0,source:`slate 600 x 300 mm, 250 mm gauge (trade size); shade ASSUMED`},asphalt:{tile:[2,2],px:[256,256],density:[100,160],average:7763313,repeat:!0,source:`ASSUMED: tarmac platform surface, grain drawn at 128 texels per metre; the tone about 0.17 reflectance`},platformTop:{tile:[2,2.25],px:[256,288],density:[100,160],average:7763313,repeat:!0,source:`ASSUMED: the asphalt (paintAsphalt) with slab joints every 0.75 m along the platform (R-kx-shed-interior-e)`},platformEdge:{tile:[1.6,.75],px:[320,150],density:[150,250],average:8881273,repeat:!0,clampU:!0,source:`tactile strip about 0.4 m wide (DfT tactile paving guidance); offsets ASSUMED`},ballast:{tile:[2,2],px:[256,256],density:[100,160],average:6249300,repeat:!0,source:`ASSUMED: crushed stone drawn at 128 texels per metre`},roofGlass:{tile:[.9,1.8],px:[90,180],density:[80,120],average:8230312,repeat:!0,source:`ASSUMED pane size 0.9 x 1.8 m`},window:{tile:[1.4,2.6],px:[224,416],density:[140,180],average:5069416,repeat:!1,source:`ASSUMED: 1.4 x 2.6 m window with surround`},windowArch:{tile:[1.4,2.6],px:[224,416],density:[140,180],average:5069416,repeat:!1,source:`ASSUMED: 1.4 x 2.6 m round-headed window with surround`},floorSlab:{tile:[2.4,2.4],px:[288,288],density:[100,140],average:10396328,repeat:!0,source:`ASSUMED: 1.2 m square paving slabs`},lining:{tile:[1.2,1.2],px:[192,192],density:[140,180],average:14474456,repeat:!0,source:`ASSUMED: painted boarding 150 mm wide, butt joints every 1.2 m at most`},shedGlass:{tile:[.9,1.8],px:[90,180],density:[80,120],average:11453395,repeat:!0,source:`ASSUMED pane size 0.9 x 1.8 m; bar colour ASSUMED`}};function ao(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var oo=e=>[e>>16&255,e>>8&255,e&255],so=e=>Math.max(0,Math.min(255,Math.round(e)));function co(e,t,n,r=1){let[i,a,o]=oo(e),[s,c,l]=oo(t);return`rgb(${so((i+(s-i)*n)*r)},${so((a+(c-a)*n)*r)},${so((o+(l-o)*n)*r)})`}function lo(e,t,n,r,i,a){for(let o of n<i?[0,e]:n>e-i?[-e,0]:[0])for(let e of r<i?[0,t]:r>t-i?[-t,0]:[0])a(n+o,r+e)}var uo={mortar:`#b8ae96`,stretcher:[12033900,10783066],header:[9929570,8943974],burnt:[7693658,6378828],wear:{grey:[11311474,9601634]}},fo={mortar:`#b8aa94`,stretcher:[16086870,14181961],header:[13590599,11818560],burnt:[6175280,4862508]};function po(e,t,n,r,i,a,o){if(t()<.6){let n=a*(.15+t()*.3);e.fillStyle=`rgba(52,36,18,${(.06+t()*.08).toFixed(2)})`,e.fillRect(t()<.5?r:r+a-n,i,n,o)}if(t()<.45){let n=a*(.2+t()*.4),s=o*(.3+t()*.5);e.fillStyle=t()<.7?`rgba(40,34,26,${(.04+t()*.06).toFixed(2)})`:`rgba(235,228,205,${(.06+t()*.07).toFixed(2)})`,e.fillRect(r+t()*(a-n),i+t()*(o-s),n,s)}t()<.14&&(e.fillStyle=`rgba(30,22,14,0.4)`,e.fillRect(r+a*(.15+t()*.7),i+o*t()*.3,Math.max(1,o*.05),o*(.45+t()*.4)));let s=Math.max(1.5,o*.14);e.fillStyle=n,t()<.2&&e.fillRect(t()<.5?r:r+a-s,i,s,s),t()<.12&&e.fillRect(t()<.5?r:r+a-s,i+o-s,s,s)}function mo(e,t,n,r=uo){let i=ao(11),a=t/io.brick.tile[0],o=3*ro*a,s=9*ro*a,c=4.5*ro*a,l=.375*ro*a,u=s+c+2*l;e.fillStyle=r.mortar,e.fillRect(0,0,t,n);for(let t=0;t<8;t++){let n=t*o,a=t%2*(u/2);for(let t=-1;t<=4;t++)for(let d of[!1,!0]){let f=t*u+a+(d?s+l:0),p=d?c:s,m=i()<.015,h=!d&&r.wear&&i()<.3?r.wear.grey:d?r.header:r.stretcher,g=r.wear?-.06:0,_=d?co(r.header[0],r.header[1],i(),.95+g+i()*.1):co(h[0],h[1],i(),.95+g+i()*.1);e.fillStyle=m?co(r.burnt[0],r.burnt[1],i()):_;let[v,y,b,x]=[f+.7,n+l+.7,p-1.4,o-l-1.4];e.fillRect(v,y,b,x),e.fillStyle=`rgba(255,245,210,0.13)`,e.fillRect(v,y,b,Math.max(1,l*.35)),e.fillStyle=`rgba(0,0,0,0.14)`,e.fillRect(v,y+x-Math.max(1.2,l*.4),b,Math.max(1.2,l*.4)),r.wear&&!m&&po(e,i,r.mortar,v,y,b,x),e.fillStyle=i()<.5?`rgba(60,45,25,0.12)`:`rgba(255,240,190,0.08)`,e.fillRect(v+i()*b,y+i()*x,1.5+i()*2,1+i()*1.5)}}}function ho(e,t,n){let r=ao(23);e.fillStyle=`#8e8774`,e.fillRect(0,0,t,n);let i=t/2,a=n/2;for(let t=0;t<2;t++)for(let n=-1;n<3;n++){let o=n*i+t%2*(i/2);e.fillStyle=co(11575426,10654583,r(),.96+r()*.08),e.fillRect(o+1,t*a+1,i-2,a-2);for(let n=0;n<14;n++)e.fillStyle=r()<.5?`rgba(90,80,60,0.07)`:`rgba(255,255,240,0.09)`,e.fillRect(o+r()*i,t*a+r()*a,1+r()*2.5,1+r()*1.5)}}function go(e,t,n){let r=ao(37);e.fillStyle=`#343a41`,e.fillRect(0,0,t,n);let i=t/4,a=n/4;for(let t=0;t<4;t++)for(let n=-1;n<5;n++){let o=n*i+t%2*(i/2);e.fillStyle=co(6318709,5068128,r(),.88+r()*.22),e.fillRect(o+.5,t*a,i-1,a-1),e.fillStyle=`rgba(0,0,0,0.28)`,e.fillRect(o+.5,t*a,i-1,2),e.fillStyle=`rgba(255,255,255,0.07)`,e.fillRect(o+.5,(t+1)*a-2,i-1,1)}}function _o(e,t,n){let r=ao(41);e.fillStyle=`#767571`,e.fillRect(0,0,t,n);for(let i=0;i<6;i++){e.fillStyle=r()<.5?`rgba(0,0,0,0.05)`:`rgba(255,255,255,0.03)`;let i=r()*t,a=r()*n,o=30+r()*80,s=20+r()*60;lo(t,n,i,a,100,(t,n)=>e.fillRect(t,n,o,s))}for(let i=0,a=Math.round(5200*t*n/65536);i<a;i++){let i=r()*t,a=r()*n;e.fillStyle=r()<.45?`rgba(24,23,22,${.2+r()*.25})`:`rgba(${160+r()*70},${160+r()*68},${156+r()*64},${.12+r()*.2})`,lo(t,n,i,a,4,(t,n)=>e.fillRect(t,n,1+ +(r()<.2),1+ +(r()<.2)))}}var vo=.75;function yo(e,t,n){e.fillStyle=`rgba(20,20,18,0.42)`,e.fillRect(0,n,t,1.5),e.fillStyle=`rgba(255,255,250,0.06)`,e.fillRect(0,n+1.5,t,1)}function bo(e,t,n){_o(e,t,n);let r=n/io.platformTop.tile[1];for(let n=0;n<io.platformTop.tile[1]-1e-6;n+=vo)yo(e,t,n*r)}function xo(e,t,n){let r=ao(53);e.fillStyle=`#3b3a37`,e.fillRect(0,0,t,n);for(let i=0;i<3600;i++){let i=r()*t,a=r()*n,o=3+r()*5,s=70+r()*90,c=r()*14;lo(t,n,i,a,o+2,(t,n)=>{e.fillStyle=`rgb(${so(s+c)},${so(s+c*.6)},${so(s)})`,e.beginPath(),e.moveTo(t,n+o*.4),e.lineTo(t+o*.5,n),e.lineTo(t+o,n+o*.35),e.lineTo(t+o*.8,n+o*.95),e.lineTo(t+o*.1,n+o*.8),e.closePath(),e.fill(),e.fillStyle=`rgba(0,0,0,0.25)`,e.fillRect(t+o*.2,n+o*.78,o*.7,1.2)})}}function So(e,t,n){let r=t/io.platformEdge.tile[0],i=ao(61),a=(t,i,a)=>{e.fillStyle=a,e.fillRect(t*r,0,(i-t)*r,n)};a(0,.2,`#d4d4ce`),a(.2,1.6,`#767571`),a(.5,.9,`#92886a`);let o=r/128,s=(1.6-.2)*io.platformEdge.tile[1];for(let t=0,a=Math.round(1300*s);t<a;t++){let t=(.2+i()*1.4)*r,a=i()*n,s=i();t>=.5*r&&t<.9*r||(e.fillStyle=s<.45?`rgba(24,23,22,${.2+i()*.25})`:`rgba(${160+i()*70},${160+i()*68},${156+i()*64},${.12+i()*.2})`,e.fillRect(t,a,o*(1+ +(i()<.2)),o*(1+ +(i()<.2))))}e.fillStyle=`rgba(0,0,0,0.35)`,e.fillRect(.2*r-1,0,2,n),e.fillRect(.5*r-.5,0,1,n),e.fillRect(.9*r-.5,0,1,n);for(let t=0;t<n;t+=.25*r)e.fillRect(0,t,.2*r,1.5);let c=.0625*r;for(let t=0;t<7;t++)for(let n=0;n<Math.round(io.platformEdge.tile[1]/.0625);n++){let i=.52*r+(t+.5)*c+n%2*c/2,a=(n+.5)*c;i>.88*r||(e.fillStyle=`rgba(60,52,36,0.4)`,e.beginPath(),e.arc(i+.7,a+.9,2.6,0,Math.PI*2),e.fill(),e.fillStyle=`#9e9476`,e.beginPath(),e.arc(i,a,2.3,0,Math.PI*2),e.fill())}yo(e,t,0)}function Co(e,t,n){e.clearRect(0,0,t,n),e.fillStyle=`rgba(150,190,215,0.30)`,e.fillRect(0,0,t,n),e.fillStyle=`rgba(235,245,255,0.18)`,e.fillRect(0,0,t,n*.35),e.fillStyle=`rgba(48,56,64,0.95)`,e.fillRect(0,0,3,n),e.fillRect(0,0,t,4)}var wo=.14,To=.05,Eo=(()=>{let[e,t]=io.window.tile,n=.19/e;return[n,1-n,.134/t,1-.19/t]})();function Do(e,t,n,r){let i=t/io.window.tile[0];e.clearRect(0,0,t,n);let a=wo*i;e.fillStyle=`#cfc7b0`,e.beginPath(),r?(e.moveTo(0,n),e.lineTo(0,t/2),e.arc(t/2,t/2,t/2,Math.PI,0),e.lineTo(t,n)):e.rect(0,0,t,n),e.closePath(),e.fill();let o=a,s=t-2*a,c=a;e.fillStyle=`#22262c`,e.beginPath(),r?(e.moveTo(o,n-a*.6),e.lineTo(o,t/2),e.arc(t/2,t/2,s/2,Math.PI,0),e.lineTo(o+s,n-a*.6)):e.rect(o,c,s,n-a*1.6),e.closePath(),e.fill();let l=To*i,u=()=>{e.beginPath(),r?(e.moveTo(o+l,n-a*.6-l),e.lineTo(o+l,t/2),e.arc(t/2,t/2,s/2-l,Math.PI,0),e.lineTo(o+s-l,n-a*.6-l)):e.rect(o+l,c+l,s-2*l,n-a*1.6-2*l),e.closePath()},d=e.createLinearGradient(0,0,0,n);d.addColorStop(0,`#93aec4`),d.addColorStop(.45,`#5f7890`),d.addColorStop(1,`#2f3b48`),e.fillStyle=d,u(),e.fill(),e.save(),u(),e.clip();let f=e.createLinearGradient(0,0,t,n*.55);f.addColorStop(0,`rgba(226,238,250,0)`),f.addColorStop(.3,`rgba(226,238,250,0.30)`),f.addColorStop(.5,`rgba(226,238,250,0.04)`),f.addColorStop(.68,`rgba(226,238,250,0.20)`),f.addColorStop(1,`rgba(226,238,250,0)`),e.fillStyle=f,e.fillRect(0,0,t,n);let p=ao(r?97:89),m=[0,1,2,3,4].map(e=>e===0?0:e===4?n:c+(n-a*2.4)*e/4+(r?t/4:0)*(e/4));for(let n=0;n<4;n++)for(let r=0;r<2;r++){let i=.04+p()*.13;e.fillStyle=p()<.55?`rgba(255,255,255,${i.toFixed(3)})`:`rgba(8,14,22,${(i*1.5).toFixed(3)})`,e.fillRect(t/2*r,m[n],t/2,m[n+1]-m[n])}e.fillStyle=`rgba(0,0,0,0.22)`,e.fillRect(0,0,o+l+.07*i,n),e.fillRect(0,0,t,c+l+.07*i),e.restore(),e.strokeStyle=`#e9e6dc`,e.lineWidth=Math.max(2,.03*i),e.beginPath(),e.moveTo(t/2,c),e.lineTo(t/2,n-a*1.2);for(let i=1;i<4;i++){let l=c+(n-a*2.4)*i/4+(r?t/4:0)*(i/4);e.moveTo(o,l),e.lineTo(o+s,l)}e.stroke(),e.fillStyle=`#b9b19b`,e.fillRect(0,n-a,t,a),e.fillStyle=`rgba(255,255,255,0.35)`,e.fillRect(0,n-a,t,2)}function Oo(e,t,n){let r=ao(71);e.fillStyle=`#767a81`,e.fillRect(0,0,t,n);let i=t/2,a=n/2;for(let t=0;t<2;t++)for(let n=0;n<2;n++){e.fillStyle=co(11712188,10659501,r(),.94+r()*.08),e.fillRect(n*i+1.5,t*a+1.5,i-3,a-3);for(let o=0;o<70;o++)e.fillStyle=r()<.5?`rgba(60,64,72,0.10)`:`rgba(255,255,255,0.13)`,e.fillRect(n*i+2+r()*(i-5),t*a+2+r()*(a-5),1+r()*2.5,1+r()*2)}}function ko(e,t,n){let r=ao(83),i=t/8;e.fillStyle=`#d2d3d0`,e.fillRect(0,0,t,n);for(let t=0;t<8;t++){let a=t*i;e.fillStyle=co(15527661,14803679,r(),.98+r()*.04),e.fillRect(a+1.5,0,i-3,n);for(let t=0;t<10;t++)e.fillStyle=r()<.5?`rgba(96,100,104,0.05)`:`rgba(250,252,255,0.10)`,e.fillRect(a+2+r()*(i-5),r()*n,1,8+r()*40);let o=r()*n;e.fillStyle=`rgba(60,64,68,0.22)`,e.fillRect(a+1.5,o,i-3,1.2)}e.fillStyle=`rgba(52,56,60,0.32)`;for(let t=0;t<8;t++)e.fillRect(t*i-.75,0,1.5,n);e.fillRect(t-.75,0,.75,n)}function Ao(e,t,n){e.clearRect(0,0,t,n),e.fillStyle=`rgba(178,208,230,0.88)`,e.fillRect(0,0,t,n),e.fillStyle=`rgba(244,250,255,0.28)`,e.fillRect(0,0,t,n*.35),e.fillStyle=`rgba(66,74,82,1)`,e.fillRect(0,0,3,n),e.fillRect(0,0,t,4)}var jo={brick:(e,t,n)=>mo(e,t,n),brickRed:(e,t,n)=>mo(e,t,n,fo),stone:ho,slate:go,asphalt:_o,platformTop:bo,platformEdge:So,ballast:xo,roofGlass:Co,window:(e,t,n)=>Do(e,t,n,!1),windowArch:(e,t,n)=>Do(e,t,n,!0),floorSlab:Oo,lining:ko,shedGlass:Ao},Mo=new Map;function No(t){if(Mo.has(t))return Mo.get(t);let n=null;if(typeof document<`u`){let r=io[t],i=document.createElement(`canvas`);[i.width,i.height]=r.px;let a=i.getContext(`2d`,{willReadFrequently:!0});a&&(jo[t](a,i.width,i.height),n=new le(i),n.colorSpace=Ve,n.anisotropy=8,r.repeat?(n.wrapS=n.wrapT=we,r.clampU&&(n.wrapS=e),n.repeat.set(1/r.tile[0],1/r.tile[1])):(n.wrapS=n.wrapT=e,n.repeat.set(1/r.tile[0],1/r.tile[1])))}return Mo.set(t,n),n}var Po=(e,t=`0.08`)=>(e.defines={...e.defines,FOOT_SHADE:t},e),Fo=(e,t,n,r,i=0)=>(e.defines={...e.defines,FLOOD:`vec4( ${Q(t)}, ${Q(n)}, ${Q(r)}, ${Q(i)} )`},e),Io=`0.32`,Lo={brick:[.25,14,.35],stone:[.14,14,.35]};function Z(e,t={}){let n=No(e);return new r({map:n,color:n?16777215:io[e].average,...t})}var Ro=12762022,zo=15129792,Bo={color:5002330,sheen:922134,share:.8,night:921876},Vo={color:13158074,night:3025960};function Ho(e,t,n,r){let i=e.onBeforeCompile.bind(e),a=new R(t),o=`vec3( ${Q(a.r)}, ${Q(a.g)}, ${Q(a.b)} )`;return e.onBeforeCompile=(e,t)=>{i(e,t),e.uniforms.uWinNight=Xo,r||(e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uWinNight;`)),e.fragmentShader=e.fragmentShader.replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>\n${r?`if ( vWinUv.y < -0.5 ) `:``}totalEmissiveRadiance = max( totalEmissiveRadiance, ${o} * uWinNight );`)},e.customProgramCacheKey=()=>n,e}var Uo={floor:5921365,band:.2},Wo=13948110;function Go(e){let t=e.onBeforeCompile.bind(e),n=e.customProgramCacheKey(),r=new R(Uo.floor),i=Uo.band/io.platformEdge.tile[0],a=new R(Wo);return e.onBeforeCompile=(e,n)=>{t(e,n),e.uniforms.uWinNight=Xo,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float kxCover;
varying float vKxCover;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vKxCover = kxCover;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uWinNight;`).replace(`#include <common>`,`#include <common>
varying float vKxCover;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>\n#ifdef USE_MAP\nif ( vMapUv.x < ${Q(i)} ) totalEmissiveRadiance = max( totalEmissiveRadiance, vec3( ${Q(r.r)}, ${Q(r.g)}, ${Q(r.b)} ) * diffuseColor.rgb / vec3( ${Q(a.r)}, ${Q(a.g)}, ${Q(a.b)} ) * vKxCover * uWinNight );\n#endif`)},e.customProgramCacheKey=()=>`${n}+coping-night`,e}function Ko(e=Ro){let t=Z(`stone`);if(t.map){let n=new R(e),r=new R(io.stone.average);t.color.setRGB(n.r/r.r,n.g/r.g,n.b/r.b)}else t.color.set(e);return Fo(Po(t,Io),...Lo.stone)}var qo=(e,t)=>`
float gShare = smoothstep( 0.08, 0.2, ( diffuseColor.b - diffuseColor.r ) / ( diffuseColor.b + diffuseColor.r + 0.02 ) );
vec3 gTint = mix( vec3( 1.10, 1.03, 0.92 ), vec3( 0.82, 0.92, 1.08 ), gk );
diffuseColor.rgb *= mix( vec3( 1.0 ), gTint * mix( ${e}, ${t}, gk ), gShare );
`,Jo=qo(.55,1.55),Yo=`
float gBlind = smoothstep( 0.37, 0.43, gk ) * ( 1.0 - smoothstep( 0.57, 0.63, gk ) );
float gDrop = 0.3 + 0.6 * gq;
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.70, 0.62, 0.46 ) * ( 1.0 - 0.2 * gq ), gShare * gBlind * smoothstep( 0.97 - gDrop, 1.03 - gDrop, vMapUv.y ) );
`,Xo={value:0},Zo={value:0},Qo=new WeakMap;function $o(e,t){return Qo.set(e,{day:e.material,night:t}),e}function es(e){return Qo.get(e)}var ts=`
float winHash( vec2 c, float seed, float salt ) {
return fract( sin( dot( c, vec2( 12.9898, 78.233 ) ) + seed * 2.713 + salt * 19.19 ) * 43758.5453 );
}
float winUni( float a ) {
return 0.63662 * asin( sqrt( clamp( a, 0.0, 1.0 ) ) );
}
float winPane( vec2 f, vec4 r, vec2 w ) {
vec2 e = max( w, vec2( 0.002 ) );
vec2 lo = smoothstep( r.xz - e, r.xz + e, f );
vec2 hi = smoothstep( -r.yw - e, -r.yw + e, -f );
return lo.x * lo.y * hi.x * hi.y;
}
vec3 winLight( vec4 h, float night, float share, float off, float cool ) {
float on = step( h.x, share ) * step( off, h.y ) * smoothstep( 0.04 + 0.6 * h.z, 0.26 + 0.6 * h.z, night );
vec3 warm = mix( vec3( 1.0, 0.58, 0.26 ), vec3( 1.0, 0.82, 0.54 ), fract( h.w * 5.3 ) );
vec3 col = mix( warm, vec3( 0.66, 0.82, 1.0 ), step( 1.0 - cool, fract( h.w * 9.7 + 0.37 ) ) );
return col * on * ( 0.5 + 0.5 * fract( h.w * 3.1 + 0.2 ) );
}
vec3 winMean( float night, float share, float off, float cool ) {
return mix( vec3( 1.0, 0.70, 0.40 ), vec3( 0.66, 0.82, 1.0 ), cool ) * ( 0.75 * share * ( 1.0 - off ) * clamp( ( night - 0.15 ) / 0.6, 0.0, 1.0 ) );
}
float winRoom( float y, vec4 r ) {
return mix( 0.72, 1.0, smoothstep( r.z, r.w, y ) );
}
vec3 winTile( vec2 v, vec2 w, float seed, float night, vec4 rect, vec4 mode, float glass ) {
vec2 cell = floor( v );
vec2 f = v - cell;
float share = mode.x + mode.y * fract( seed * 3.71 + 0.29 );
vec4 h = vec4( winHash( cell, seed, 1.0 ), winHash( vec2( 0.0, cell.y ), seed, 2.0 ), winHash( cell, seed, 3.0 ), winHash( cell, seed, 4.0 ) );
float span = max( w.x, w.y );
float far = smoothstep( 0.25, 0.6, span );
float near = 1.0 - smoothstep( 0.03, 0.1, span );
vec3 own = winLight( h, night, share, mode.z, mode.w ) * ( winPane( f, rect, w ) * winRoom( f.y, rect ) * mix( 1.0, 0.3 + 0.7 * glass, near ) );
return mix( own, winMean( night, share, mode.z, mode.w ) * ( ( rect.y - rect.x ) * ( rect.w - rect.z ) * 0.86 ), far );
}
vec3 winDecal( vec2 v, vec2 w, vec4 g, float night, vec4 rect, float glass, float blind ) {
float share = 0.3 + 0.4 * g.w;
vec4 h = vec4( winUni( g.x ), 1.0, winUni( g.y ), winUni( g.z ) );
float span = max( w.x, w.y );
float far = smoothstep( 0.25, 0.6, span );
float near = 1.0 - smoothstep( 0.03, 0.1, span );
vec3 own = winLight( h, night, share, 0.0, 0.1 ) * ( winPane( v, rect, w ) * winRoom( v.y, rect ) * mix( 1.0, 0.3 + 0.7 * glass, near ) * mix( 0.55, 1.0, blind ) );
return mix( own, winMean( night, share, 0.0, 0.1 ) * ( ( rect.y - rect.x ) * ( rect.w - rect.z ) * 0.7 ), far );
}
vec3 winPaneLit( vec2 v, vec2 w, float night, float share ) {
float id = floor( v.x );
vec2 c = vec2( id, 0.0 );
vec4 h = vec4( winHash( c, 0.0, 1.0 ), 1.0, winHash( c, 0.0, 3.0 ), winHash( c, 0.0, 4.0 ) );
float far = smoothstep( 0.25, 0.6, max( w.x, w.y ) );
vec3 own = winLight( h, night, share, 0.0, 0.1 ) * winRoom( -1.0 - v.y, vec4( 0.0, 1.0, 0.0, 1.0 ) );
return mix( own, winMean( night, share, 0.0, 0.1 ) * 0.7, far );
}
`,ns={house:[.14,.5,.12,.18],curtain:[1,0,.44,.9],shop:[.3,.35,0,.15],londonFrontage:[.23,.1,.08,.08]},rs=[[36,[0,1,5,6]],[72,[0,1,4,5,6]],[108,[0,4,5,6]],[147,[2,3,4,7,8]],[186,[0,3,4,5,7,8]],[225,[0,1,4,5,7,9]],[258,[1,2,5,6,9,10]],[1/0,[0,1,4,5,6,10]]],is=128,as=e=>{let t=e!==`ordinary`,n=t?`officeHash`:`winHash`,r=e=>`dot(vec3(${Va(e).join(`, `)}), vec3(37.1, 91.7, 53.3))`;return`
uniform float uOfficeFog;
${t?`
// Quantise the building tint and avoid a transcendental hash. Small GPU
// rounding differences in the seed should not switch the whole floor.
float officeHash( vec2 cell, float seed, float salt ) {
  float building = floor( seed * 16.0 + 0.5 );
  float h = fract( ( cell.x * 3.17 + cell.y * 0.87 + building * 1.27 + salt * 5.31 ) * 0.1031 );
  return fract( h * ( h + 33.33 ) * ( h + 11.73 ) );
}

// Pick one closed room in each group. Vary its position independently
// so there is no repeating dark column and each row still reads as lit.
float officeRoomOpen( vec2 cell, float seed, float rooms ) {
  float group = floor( cell.x / rooms );
  float room = cell.x - group * rooms;
  float vacancy = floor( rooms * officeHash( vec2( group, cell.y ), seed, 17.0 ) );
  return step( 0.5, abs( room - vacancy ) );
}
`:``}
vec3 winOffice( vec2 v, vec2 w, float seed, float night, vec4 rect, float off, float coolShare, float depth ) {
vec2 cell = floor( v );${e===`kx-modelled`?`
  float section = floor( cell.x / ${is}.0 );
  cell.x -= section * ${is}.0;`:``}
vec2 row = vec2( 0.0, cell.y );
float start = 0.08 + 0.53 * ${n}( row, seed, 3.0 );
${t?`// Schedule neighbouring storeys together, with a different phase
  // per building and group. Each schedule wraps around the envelope.
  float group = floor( cell.y / 5.0 );
  float phase = floor( 5.0 * officeHash( vec2( 0.0, group ), seed, 2.0 ) );
  float floorSlot = cell.y + phase;
  float darkSlots = 2.0${e===`kx-city`?` + step( officeHash( vec2( 0.0, group ), seed, 9.0 ), 0.22 )`:``};
  float scheduled = step( darkSlots, floorSlot - 5.0 * floor( floorSlot / 5.0 ) );
  ${e===`kx-city`?`// The south-front offices share their schedule around each
  // corner. Match the baked tint within the merged curtain-wall batch.
  float wholeOfficeFloor = 0.0;
  float eastOffice = step( abs(seed - ${r(375735261)}), 0.01 );
  if (abs(seed - ${r(265720685)}) < 0.01 && cell.y >= 5.0 && cell.y <= 10.0) {
    wholeOfficeFloor = (cell.y == 6.0 || cell.y >= 8.0) ? 1.0 : 0.0;
    scheduled = wholeOfficeFloor;
  }
  if (eastOffice > 0.0 && cell.y >= 2.0 && cell.y <= 7.0) {
    // Move the occupied sixth storey down to the third. The upper dark
    // band stays legible from the shed and the block keeps four lit floors.
    wholeOfficeFloor = (cell.y >= 3.0 && cell.y != 6.0) ? 1.0 : 0.0;
    scheduled = wholeOfficeFloor;
  }
  if (abs(seed - ${r(260722156)}) < 0.01 && cell.y >= 1.0 && cell.y <= 5.0) {
    wholeOfficeFloor = (cell.y == 1.0 || cell.y == 3.0 || cell.y == 4.0) ? 1.0 : 0.0;
    scheduled = wholeOfficeFloor;
  }
  if (abs(seed - ${r(137827419)}) < 0.01 && cell.y >= 1.0 && cell.y <= 5.0) {
    wholeOfficeFloor = (cell.y == 1.0 || cell.y == 2.0 || cell.y == 5.0) ? 1.0 : 0.0;
    scheduled = wholeOfficeFloor;
  }`:e===`kx-crick`?`// Two occupied runs on the main envelope and a
  // separate floor under the barrel vaults.
  if (cell.y >= 0.0 && cell.y <= 10.0) {
    scheduled = ((cell.y >= 1.0 && cell.y <= 2.0)
      || (cell.y >= 4.0 && cell.y <= 6.0) || cell.y == 8.0) ? 1.0 : 0.0;
  }`:`// Platform 37's tiered envelope uses absolute storey UVs, including
  // the setbacks. The tenancy groups carry through corners and roof steps.
  if (cell.y >= 0.0 && cell.y <= 10.0) {
${rs.map(([,e],t)=>`    ${t?`else `:``}if (section == ${t}.0) scheduled = (${e.map(e=>`cell.y == ${e}.0`).join(` || `)}) ? 1.0 : 0.0;`).join(`
`)}
  }`}
  float occupied = scheduled * smoothstep( start, start + 0.24, night );
  `:`float cutoff = off + 0.46 * ( ${n}( vec2( 0.0 ), seed, 9.0 ) - 0.5 );
  float occupied = step( cutoff, ${n}( row, seed, 2.0 ) ) * smoothstep( start, start + 0.24, night );
  `}${t?`// Fittings serve a whole tenancy. Keep the room variation
  // smaller than the warm-to-cool shift from one storey to the next.
  float floorTone = officeHash( row, seed, 15.0 );
  float roomTone = officeHash( cell, seed, 4.0 );
  float warmth = smoothstep( 0.20, 0.68, floorTone ) * ${e===`kx-modelled`?`0.92`:`0.74`} + 0.12 * roomTone;${e===`kx-city`?``:`
  // Keep conventional cool fittings in circulation at the strip ends
  // and on fallback storeys outside the surveyed envelope.
  float surveyed = 1.0 - step( 11.0, cell.y );
  float tenancy = smoothstep( 0.0, 3.0, cell.x ) * surveyed;
  warmth *= mix( 0.07, 1.0, tenancy );`}
  vec3 colour = mix( vec3( 0.92, 0.97, 1.0 ), vec3( 1.0, 0.83, 0.58 ), warmth );${e===`kx-city`?`
  // Outlying offices keep predominantly cool-white fittings. The
  // surveyed whole floors carry the larger differences between tenants.
  float neutralWarmth = mix( 0.12 * floorTone, 1.0, step( roomTone, 1.0 - coolShare ) );
  vec3 neutral = mix( vec3( 0.92, 0.97, 1.0 ), vec3( 1.0, 0.83, 0.58 ), neutralWarmth );
  colour = mix( neutral, colour, wholeOfficeFloor );`:``}`:`vec3 white = vec3( 1.0, 0.86, 0.71 );
  vec3 warm = vec3( 1.0, 0.72, 0.47 );
  vec3 colour = mix( warm, white, step( 1.0-coolShare, winHash( row, seed, 4.0 ) ) );`}
vec2 f = fract( v );


float jamb = ${t?`0.105 + 0.065`:`0.15 + 0.08`} * ${n}( cell, seed, 6.0 );
vec4 aperture = vec4( max( rect.x, jamb ), min( rect.y, 1.0-jamb ), rect.z+${t?`0.015`:`0.035`}, rect.w-${t?`0.015`:`0.035`} );
vec2 edge = clamp( w * 0.40, vec2( 0.003 ), vec2( 0.10 ) );
float pane = winPane( f, aperture, edge );
float blinds = ${n}( cell, seed, 7.0 );
${t?`// Most bays share the floor's brightness. A few closed blinds
  // interrupt the run without turning the facade into scattered pinpoints.
  ${e===`kx-city`?`float pitch = 16.0 + floor( 8.0 * officeHash( row, seed, 10.0 ) );
  float lengthLit = floor( mix( 0.58, 1.04, officeHash( row, seed, 11.0 ) ) * pitch );
  float offset = floor( pitch * officeHash( row, seed, 12.0 ) );
  float suite = max(wholeOfficeFloor,step( pitch * fract( ( cell.x + offset ) / pitch ) + 0.5, lengthLit ));
  float floorLight = mix( mix( 0.76, 1.05, officeHash( row, seed, 13.0 ) ),
    mix( 1.20, 1.47, officeHash( row, seed, 16.0 ) ), wholeOfficeFloor );
  // Broad street-facing offices keep occupied runs. Smaller rooms on
  // the wings break them up. The east block fills its replacement floor.
  float open = cell.x < 20.0 ? officeRoomOpen( cell, seed, 20.0 )
    : officeRoomOpen( cell - vec2(20.0, 0.0), seed, 6.0 );
  float bay = mix( mix(0.66,0.80,wholeOfficeFloor), 1.13, officeHash( cell, seed, 5.0 ) ) * floorLight
    * mix( 0.035, 1.0, mix( step( 0.055, blinds ), max( eastOffice, open ), wholeOfficeFloor ) ) * suite;`:e===`kx-crick`?`// Lift the rooms when a pixel covers a material part of a pane.
  float distantRoom = smoothstep( 0.08, 0.30, max( w.x, w.y ) );
  float floorLight = mix( 0.86, 1.14, officeHash( row, seed, 16.0 ) ) + 0.13 * distantRoom;
  // At overview scale each bay spans roughly two pixels. Give vacant
  // suites 15 to 16 consecutive bays and stagger them around both vaults.
  float suiteLength = cell.y == 5.0 ? 56.0 : 58.0;
  float suiteOffset = cell.y == 1.0 ? 38.0 : cell.y == 2.0 ? 29.0 : cell.y == 4.0 ? 23.0 : cell.y == 5.0 ? 56.0 : cell.y == 6.0 ? 22.0 : 17.0+9.0*cell.y;
  float suiteBay = 72.0*fract((cell.x + suiteOffset)/72.0);
  float suite = mix(0.035,1.0,step(suiteBay+0.5,suiteLength));
  float open = step( 0.012, blinds );
  if (cell.x >= 72.0 && suiteBay > 1.0 && suiteBay < suiteLength - 2.0) {
    open = officeRoomOpen( cell, seed, 14.0 );
  }
  float bay = ( mix( 0.83, 1.10, officeHash( cell, seed, 5.0 ) ) + 0.04 * distantRoom ) * floorLight
    * mix( 0.035, 1.0, open ) * suite;`:`// Timber fins mask the rooms separately in officeFacade.
  float distantRoom = smoothstep( 0.08, 0.30, max( w.x, w.y ) );
  float floorLight = mix( 1.0, mix( 0.90, 1.20, officeHash( row, seed, 16.0 ) ), surveyed );
  // The south end is more continuously occupied. Keep corner panes
  // lit where adjoining strips restart their bay UV.
  float rooms = section == 0.0 ? 11.0 : section <= 2.0 ? 5.0 : 7.0;
  float open = max( 1.0 - step( 1.0, cell.x ), officeRoomOpen( cell - vec2(1.0, 0.0), seed + section, rooms ) );
  float roomLight = officeHash( cell, seed, 5.0 );
  float bay = ( mix( mix( 0.59, 0.93, roomLight ), mix( 0.72, 1.05, roomLight ), surveyed ) + 0.13 * distantRoom ) * floorLight
    * mix( 0.035, 1.0, open );`}`:`float bay = ( 0.55 + 0.33 * winHash( cell, seed, 5.0 ) ) * mix( 0.035, 1.0, step( 0.17, blinds ) );`}
float detail = 1.0 - smoothstep( 0.45, 1.08, max( w.x, w.y ) );
float fog = 1.0 - smoothstep( 0.12, 0.82, uOfficeFog ) * smoothstep( 28.0, 300.0, depth );
return colour * ( occupied * pane * bay * detail * fog * winRoom( f.y, rect ) );
}
`},os=as(`ordinary`),ss=as(`kx-city`),cs=as(`kx-modelled`),ls=as(`kx-crick`),us=`
float glassLuma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( glassLuma * 0.58 ), 0.76 * uWinNight );
`,Q=e=>Number.isInteger(e)?e.toFixed(1):String(e),ds=e=>`vec4( ${e.map(Q).join(`, `)} )`,fs=(e,t)=>`
float gSeed = 0.0;
#ifdef USE_COLOR
gSeed = dot( vColor.rgb, vec3( 37.1, 91.7, 53.3 ) );
#endif
float gk = fract( sin( dot( floor( vMapUv ), vec2( 12.9898, 78.233 ) ) + gSeed ) * 43758.5453 );
${e?`gk = mix( gk, 0.5 + 0.5 * sin( dot( floor( vMapUv ), vec2( 0.41, 0.23 ) ) + 3.1 * gSeed + 1.7 * sin( dot( floor( vMapUv ), vec2( 0.17, 0.31 ) ) ) ), 0.75 );
gk = clamp( gk + 0.07 + 0.6 * fract( gSeed ) - exp( -0.2 * vMapUv.y ), 0.0, 1.0 );`:``}
${e?qo(.8,1.3):Jo}
diffuseColor.rgb *= 1.0 - 0.22 * exp( -vMapUv.y ) - 0.30 * exp( -8.0 * vMapUv.y );
if ( uWinNight > 0.003 ) {
${e?`${t?us:``}  totalEmissiveRadiance += WIN_GAIN * winOffice( vMapUv, fwidth( vMapUv ), gSeed, uWinNight, WIN_RECT, WIN_MODE.z, WIN_MODE.w, vViewPosition.z );`:`  vec4 tileMode = WIN_MODE;
#ifdef USE_COLOR
  // The round forecourt retail pavilion is occupied as in the original
  // schedule. Its baked building tint keeps this within the shared batch.
  if ( WIN_MODE.x == ${ns.londonFrontage[0]} && length( vColor.rgb - vec3( ${Va(234296717).join(`, `)} ) ) < 0.000025 ) {
    tileMode = ${ds(ns.house)};
  }
#endif
  totalEmissiveRadiance += WIN_GAIN * winTile( vMapUv, fwidth( vMapUv ), gSeed, uWinNight, WIN_RECT, tileMode, gShare );`}
}
`,ps={a:[2.37,3.11,1.73],b:[1.13,2.71,3.37],k:1.9},ms=`
vec3 gDx = dFdx( vWinPos ), gDy = dFdy( vWinPos );
vec2 gUx = dFdx( vMapUv ), gUy = dFdy( vMapUv );
float gDet = gUx.x * gUy.y - gUy.x * gUx.y;
float gk = 0.5;
float gq = 0.5;
float gLit = 0.5;
float gHour = 0.5;
float gArea = 0.5;
if ( abs( gDet ) > 1e-12 ) {
vec3 gA = ( gDx * gUy.y - gDy * gUx.y ) / gDet;
vec3 gB = ( gDy * gUx.x - gDx * gUy.x ) / gDet;
vec3 gO = vWinPos - vMapUv.x * gA - vMapUv.y * gB;
gk = 0.5 + 0.5 * sin( dot( gO, vec3( ${ps.a.join(`, `)} ) ) + ${ps.k} * sin( dot( gO, vec3( ${ps.b.join(`, `)} ) ) ) );
gq = 0.5 + 0.5 * sin( dot( gO, vec3( 4.3, 2.9, 5.1 ) ) );
if ( uWinNight > 0.003 ) {
gLit = 0.5 + 0.5 * sin( dot( gO, vec3( 3.7, 2.3, 4.9 ) ) + 2.1 * sin( dot( gO, vec3( 1.7, 3.1, 2.3 ) ) ) );
gHour = 0.5 + 0.5 * sin( dot( gO, vec3( 5.3, 4.1, 2.9 ) ) );
gArea = 0.5 + 0.5 * sin( dot( gO.xz, vec2( 0.052, 0.043 ) ) );
}
}
${Jo}${Yo}
if ( uWinNight > 0.003 ) totalEmissiveRadiance += WIN_GAIN * winDecal( vMapUv, fwidth( vMapUv ), vec4( gLit, gHour, gk, gArea ), uWinNight, WIN_RECT, gShare, gBlind * smoothstep( 0.97 - gDrop, 1.03 - gDrop, vMapUv.y ) );`,hs={house:.8,shop:.45,curtain:.35,decal:.8};function gs(e,t,n=Eo,r=ns.house,i=hs.decal,a=!1){return e.defines={...e.defines,WIN_RECT:ds(n),WIN_GAIN:Q(i),...t===`quad`?{}:{WIN_MODE:ds(r)}},e.onBeforeCompile=e=>{e.uniforms.uWinNight=Xo,t===`curtain`&&(e.uniforms.uOfficeFog=Zo),t===`quad`&&(e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vWinPos;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vWinPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;`)),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${t===`quad`?`varying vec3 vWinPos;
`:``}uniform float uWinNight;${ts}${t===`curtain`?a?ss:os:``}`).replace(`#include <map_fragment>`,`#include <map_fragment>\n${t===`quad`?ms:fs(t===`curtain`,a)}`)},e.customProgramCacheKey=()=>`glassVaries-${t}${a?`-suites`:``}`,e}function _s(e){return gs(e.clone(),`curtain`,tc.glass,ns.curtain,hs.curtain,!0)}function vs(e,t,n,r,i){let a=e.clone();a.defines={...e.defines};let o=t===`timber`?`vMapUv * vec2( 0.5, 1.0 )`:`vMapUv`,s=t===`timber`?`
        // Project along the envelope: the local UV restarts at corners
        // and setbacks. The axis and south end follow landscraperPlan.
        float officeAlong = dot(vPlatform37Position,vec2(0.148665,-0.988888))-154.69;
        // End each tenancy on a different bay. Floors carry across the
        // nominal join, with changes spread over up to 24 m of the facade.
        // Keep the lower dark row together just beyond the next seam.
        float officeFloor = floor(officeUv.y);
        float officePhase = officeHash(vec2(0.0,officeFloor),${Q(r)},14.0);
        float officeSection = ${rs.slice(0,-1).map(([e],t)=>`step(${e}.0+24.0*(fract(officePhase+${(t*.37).toFixed(2)})-0.5)${e===108?`+(officeFloor == 2.0 ? 5.0 : 0.0)`:``},officeAlong)`).join(`+`)};
        officeUv.x += ${is}.0 * officeSection;`:``,c=t===`timber`?`
        float finGap = 1.0 - smoothstep( 0.09, 0.15, abs( fract( vMapUv.x * 10.0 + 0.5 ) - 0.5 ) );
        officeLight *= mix( 1.0, 0.12 + 0.88 * finGap, 1.0 - smoothstep( 0.003, 0.015, officeSpan.x ) );`:``;return a.onBeforeCompile=(a,l)=>{a.uniforms.uWinNight=Xo,a.uniforms.uOfficeFog=Zo,t===`timber`&&(a.vertexShader=a.vertexShader.replace(`#include <common>`,`#include <common>
varying vec2 vPlatform37Position;`).replace(`#include <project_vertex>`,`#include <project_vertex>
vPlatform37Position = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;`)),a.fragmentShader=a.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform float uWinNight;${t===`timber`?`
varying vec2 vPlatform37Position;`:``}${ts}${t===`curtain`?ls:cs}`).replace(`#include <map_fragment>`,`#include <map_fragment>
#ifdef USE_MAP
      if ( uWinNight > 0.003 ) {${t===`curtain`?us:``}
        vec2 officeUv = ${o};
        vec2 officeSpan = fwidth( officeUv );${s}
        vec3 officeLight = winOffice( officeUv, officeSpan, ${Q(r)}, uWinNight, ${ds(n)},
          ${Q(ns.curtain[2])}, ${Q(ns.curtain[3])}, vViewPosition.z );${c}
        totalEmissiveRadiance += ${Q(i)} * officeLight;
      }
#endif`),e.onBeforeCompile(a,l)},a.customProgramCacheKey=()=>`${e.customProgramCacheKey()}+kx-office-${t}`,a}var ys={numbers:2048,margin:.1,share:.3},bs=`
vec3 midlandPaneLight( vec2 uv, vec2 span, float night ) {
  if ( floor(uv.x) < ${Q(ys.numbers)} ) {
    // Keep four fifths of the previously lit rooms. The separate gate
    // preserves each retained room's dusk timing, colour and intensity.
    float keepShare = 0.80;
    float room = step(fract(floor(uv.x)*0.618034+0.75),keepShare);
    float far = smoothstep(0.25,0.6,max(span.x,span.y));
    return vec3(0.56,0.40,0.18) * winPaneLit(uv,span,night,0.2) * mix(room,keepShare,far);
  }
  float room = 0.65 + 0.35 * winHash(vec2(floor(uv.x),0.0),0.0,3.0);
  float height = winRoom(-1.0-uv.y,vec4(0.0,1.0,0.0,1.0));
  return vec3(0.20,0.103,0.033) * room * height * smoothstep(0.12,0.8,night);
}
`,xs=e=>`
vec3 midlandVisiblePaneLight( vec2 uv, vec2 span, float night ) {
float id = floor(uv.x);
if ( id >= ${Q(ys.numbers)} ) return midlandPaneLight(uv,span,night);
float occupied = step(fract(id*0.75487767+0.19),0.20);
float start = 0.07 + 0.56 * fract(id*0.618034+0.31);
float lamp = fract(id*0.56984029+0.27);
${e?`vec3 tint = mix(vec3(0.49,0.213,0.047),vec3(0.79,0.494,0.148),lamp);
  float brightness = mix(0.19,1.34,pow(fract(id*0.41421356+0.34),1.18));`:`vec3 amber = mix(vec3(0.40,0.172,0.048),vec3(0.70,0.39,0.15),smoothstep(0.055,0.82,lamp));
  vec3 ivory = vec3(0.80,0.60,0.345);
  vec3 cool = vec3(0.43,0.57,0.66);
  vec3 tint = mix(mix(amber,ivory,smoothstep(0.79,1.0,lamp)),cool,1.0-step(0.055,lamp));
  float brightness = 0.65 + 0.35 * fract(id*0.41421356+0.34);`}
float room = winRoom(-1.0-uv.y,vec4(0.0,1.0,0.0,1.0));
return tint * (occupied * smoothstep(start,start+0.24,night) * brightness * room);
}
`;function Ss(e,t,n){return[e+ys.margin+(1-2*ys.margin)*t,-1-n]}function Cs(e,t=!1,n=ys.share){let r=t?`midlandVisiblePaneLight( vWinUv, wSpan, uWinNight )`:`winPaneLit( vWinUv, wSpan, uWinNight, ${Q(n)} )`;return e.defines={...e.defines,WIN_GAIN:Q(hs.decal)},e.onBeforeCompile=e=>{e.uniforms.uWinNight=Xo,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec2 vWinUv;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vWinUv = uv;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\nvarying vec2 vWinUv;\nuniform float uWinNight;${ts}${t?bs+xs(t===`amber`):``}`).replace(`#include <map_fragment>`,`#include <map_fragment>\nvec2 wSpan = fwidth( vec2( vWinUv.x / ${Q(1-2*ys.margin)}, vWinUv.y ) );\nif ( vWinUv.y < -0.5 && uWinNight > 0.003 ) totalEmissiveRadiance += WIN_GAIN * ${r};`)},e.customProgramCacheKey=()=>t===`amber`?`midlandLitPane-amber`:t?`midlandLitPane`:n===ys.share?`litPane`:`litPane-${Q(n)}`,e}var ws=[3,3.3],Ts=[.3,.7,.25,.82],Es=e=>`
#if defined( WALL_WIN ) && defined( USE_MAP )
if ( uWinNight > 0.003 ) {
vec2 wv = vMapUv * WALL_TILE;
#ifdef WALL_SHIFT
wv += WALL_SHIFT;
#endif
vec2 ww = fwidth( wv );
float wrow = 1.0;
#ifdef WALL_ROWS
wrow = step( WALL_ROWS.x, floor( wv.y ) ) * step( floor( wv.y ), WALL_ROWS.y - 1.0 );
#endif
#ifdef USE_COLOR
float wseed = fract( floor( vColor.r * 100.0 + 0.5 ) * 0.6180339 );
#else
float wseed = 0.5;
#endif
totalEmissiveRadiance += ( WIN_GAIN * wrow * ( 1.0 - smoothstep( 0.2, 0.4, abs( dot( normal, viewMatrix[ 1 ].xyz ) ) ) ) ) * ${e};
}
#endif
`;function Ds(e,t,n={}){let[r,i,a]=[e.defines,e.onBeforeCompile,e.customProgramCacheKey()],{cell:o=ws,shift:s,rows:c,rect:l=Ts,mode:u=ns.house,profile:d}=n,f=d?`
varying vec2 vWallWindowData;
`:``,p=Es(d?.light??`winTile( wv, ww, wseed, uWinNight, WIN_RECT, WIN_MODE, 1.0 )`),m=e=>`vec2( ${e.map(Q).join(`, `)} )`;return e.defines={...r,WALL_WIN:``,WALL_TILE:m([t[0]/o[0],t[1]/o[1]]),...s?{WALL_SHIFT:m(s)}:{},...c?{WALL_ROWS:m(c)}:{},WIN_RECT:ds(l),WIN_GAIN:Q(hs.house),WIN_MODE:ds(u)},e.onBeforeCompile=(t,n)=>{i.call(e,t,n);let r=t.uniforms.uWinNight!==void 0;t.uniforms.uWinNight=Xo,d&&(t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>${f}attribute vec2 wallWindowData;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vWallWindowData = wallWindowData;`)),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>${r?``:`
uniform float uWinNight;`}${ts}${f}${d?.fragment??``}`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>\n${p}`)},e.customProgramCacheKey=()=>`${a}+litWalls${d?`-`+d.key:``}`,e.needsUpdate=!0,()=>{e.defines=r,e.onBeforeCompile=i,e.customProgramCacheKey=()=>a,e.needsUpdate=!0}}var Os={spacing:(1/2+Oe)/10,tier:Oe/3,springing:5.6388},ks=.3,As={value:0},js={value:0},Ms={thicken:.57,straight:.98,aslant:.8},$={tone:[53/255,66/255,78/255],pane:.07,apart:.25,graze:.25,row:Os.tier/2,cloud:{lift:.2,waves:[.28,.1,-.05,.2],drift:.02,core:[.06,.8],phase:[.8,4.95]},tint:.18,f0:.05,haze:.3,bar:{width:.05,soft:.06,shade:0}};function Ns(){let e=e=>`( 2.0 * fract( sin( dot( ${e}, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 1.0 )`,t=[`vec2( 1.0, 0.0 )`,`vec2( -1.0, 0.0 )`,`vec2( 0.0, 1.0 )`,`vec2( 0.0, -1.0 )`].map(t=>e(`gi + ${t}`)).join(` + `);return`0.5 * ( ${e(`gi`)} - ${Q($.apart)} * ( ${t} ) )`}var Ps={spacing:Os.spacing/3,width:.02,shade:.55},Fs={amp:.28,waves:[.22,.05,.06,.11],blotch:{waves:[.61,.23,-.37,.47],weight:.2}},Is=`
#if defined( USE_FOG ) && ! defined( FLIP_SIDED )
vec2 gm = ( floor( vec2( ( vGlassPos.x - uPaneX ) / ${Os.spacing}, ( vGlassPos.y - uPaneY.x ) / uPaneY.y ) ) + 0.5 ) * vec2( ${Os.spacing}, uPaneY.y ) + vec2( uPaneX, uPaneY.x );
float gp = dot( gm, vec2( 0.9, 0.5 ) );
float gb = sin( gp ) + 0.8 * sin( 0.37 * gp + 1.3 ) + 0.5 * sin( 2.3 * gp + 4.0 ) + 0.35 * sin( dot( gm, vec2( -0.45, 0.8 ) ) + 0.7 );
float gs = gl_FrontFacing ? smoothstep( 0.55, 0.8, fogColor.g ) : 0.0;
float gc = smoothstep( 0.04, 0.25, fogColor.b - fogColor.r );
float gf = min( ( 0.45 + 0.4 * ( 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ) ) ) * mix( 1.0, 0.075 + 0.875 * mix( smoothstep( -0.6, 0.9, gb ), ${ks}, uGlintEven ), gc ), 0.8 ) * gs;
gl_FragColor.rgb = mix( gl_FragColor.rgb * ( 1.0 - 0.45 * gs ), mix( fogColor, vec3( 1.0 ), 0.7 * gs ), gf );
gl_FragColor.a = mix( gl_FragColor.a, 1.0, 0.8 * gf );
vec2 gi = floor( vec2( ( vGlassPos.x - uPaneX ) / ${Os.spacing}, ( vGlassPos.y - ${Os.springing} ) / ${Q($.row)} ) );
float go = ${Ns()};
vec3 gt = mix( vec3( ${$.tone.map(Q).join(`, `)} ), mix( fogColor, vec3( 1.0 ), ${Q($.haze)} ), ${Q($.cloud.lift)} * smoothstep( ${Q($.cloud.core[0])}, ${Q($.cloud.core[1])}, sin( ${Q($.cloud.waves[0])} * ( vGlassPos.x - uPaneX ) + ${Q($.cloud.waves[1])} * vGlassPos.y + ${Q($.cloud.phase[0])} + ${Q($.cloud.drift)} * ( cameraPosition.x + cameraPosition.z ) ) * sin( ${Q($.cloud.waves[2])} * ( vGlassPos.x - uPaneX ) + ${Q($.cloud.waves[3])} * vGlassPos.y + ${Q($.cloud.phase[1])} + ${Q($.cloud.drift)} * ( cameraPosition.x - cameraPosition.z ) ) ) );
float gq = abs( fract( ( vGlassPos.x - uPaneX ) / ${Q(Os.spacing)} ) - 0.5 ) * ${Q(Os.spacing)};
gt *= 1.0 - ${Q($.bar.shade)} * ( 1.0 - smoothstep( ${Q($.bar.width/2)}, ${Q($.bar.width/2+$.bar.soft)}, gq ) );
float gr = max( ${Q($.f0)} + ${Q(1-$.f0)} * pow( 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ), 5.0 ), ${Q($.tint)} * ( 1.0 - smoothstep( ${Q(Ms.aslant)}, ${Q(Ms.straight)}, abs( dot( normal, normalize( vViewPosition ) ) ) ) ) ) * gs;
gl_FragColor.rgb = mix( gl_FragColor.rgb, mix( gt, mix( fogColor, vec3( 1.0 ), ${Q($.haze)} ), gr ) * ( 1.0 + ${Q($.pane)} * ( 1.0 + ${Q($.graze)} * ( 1.0 - smoothstep( ${Q(Ms.aslant)}, ${Q(Ms.straight)}, abs( dot( normal, normalize( vViewPosition ) ) ) ) ) ) * go ), uGlintEven );
gl_FragColor.a = mix( gl_FragColor.a, gl_FragColor.a + ( 1.0 - gl_FragColor.a ) * ${Q(Ms.thicken)} * ( 1.0 - smoothstep( ${Q(Ms.aslant)}, ${Q(Ms.straight)}, abs( dot( normal, normalize( vViewPosition ) ) ) ) ), uGlintEven );
#endif
#if defined( USE_FOG ) && ! defined( FLIP_SIDED )

float gz = sin( ${Q(Fs.waves[0])} * ( vGlassPos.x - uPaneX ) + ${Q(Fs.waves[1])} * vGlassPos.y + 0.3 + ${Q($.cloud.drift)} * ( cameraPosition.x + cameraPosition.z ) ) * sin( ${Q(Fs.waves[2])} * ( vGlassPos.x - uPaneX ) + ${Q(Fs.waves[3])} * vGlassPos.y + 2.1 + ${Q($.cloud.drift)} * ( cameraPosition.x - cameraPosition.z ) );
gz += ${Q(Fs.blotch.weight)} * sin( ${Q(Fs.blotch.waves[0])} * ( vGlassPos.x - uPaneX ) + ${Q(Fs.blotch.waves[1])} * vGlassPos.y + 1.1 + ${Q($.cloud.drift)} * ( cameraPosition.x + cameraPosition.z ) ) * sin( ${Q(Fs.blotch.waves[2])} * ( vGlassPos.x - uPaneX ) + ${Q(Fs.blotch.waves[3])} * vGlassPos.y + 0.4 + ${Q($.cloud.drift)} * ( cameraPosition.x - cameraPosition.z ) );
gl_FragColor.rgb *= 1.0 + ${Q(Fs.amp)} * gz * uGlintEven;
float gfw = fwidth( vGlassPos.x );
float gfd = abs( fract( ( vGlassPos.x - uPaneX ) / ${Q(Ps.spacing)} + 0.5 ) - 0.5 ) * ${Q(Ps.spacing)};
float gfk = mix( max( 0.0, min( gfd + 0.5 * gfw, ${Q(Ps.width/2)} ) - max( gfd - 0.5 * gfw, ${Q(-Ps.width/2)} ) ) / max( gfw, 0.00001 ), ${Q(Ps.width/Ps.spacing)}, smoothstep( ${Q(Ps.spacing/8)}, ${Q(Ps.spacing/2)}, gfw ) ) * ${Q(Ps.shade)} * uGableBars;
gl_FragColor.rgb *= 1.0 - gfk;
gl_FragColor.a = mix( gl_FragColor.a, 1.0, gfk );
#endif
`,Ls={value:0},Rs={value:new b(Os.springing,Os.tier)};function zs(e){return e.onBeforeCompile=e=>{e.uniforms.uPaneX=Ls,e.uniforms.uGlintEven=As,e.uniforms.uGableBars=js,e.uniforms.uPaneY=Rs,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec2 vGlassPos;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vGlassPos = position.xy;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec2 vGlassPos;
uniform float uPaneX;
uniform float uGlintEven;
uniform float uGableBars;
uniform vec2 uPaneY;`).replace(`#include <fog_fragment>`,`${Is}#include <fog_fragment>`)},e.onBeforeRender=(e,t,n,r,i)=>{let a=r.boundingBox??(r.computeBoundingBox(),r.boundingBox);a&&(Ls.value=(a.min.x+a.max.x)/2);let o=i?.userData.paneRows;Rs.value.set(o?.[0]??Os.springing,o?.[1]??Os.tier)},e.customProgramCacheKey=()=>`skyGlint`,e}function Bs(e){return e.polygonOffset=!0,e.polygonOffsetFactor=-2,e.polygonOffsetUnits=-2,e}var Vs={brick:()=>Z(`brick`),stone:()=>Z(`stone`),slate:()=>Z(`slate`),asphalt:()=>Z(`asphalt`),platformTop:()=>Z(`platformTop`),platformEdge:()=>Z(`platformEdge`),ballast:()=>Z(`ballast`),roofGlass:()=>Z(`roofGlass`,{transparent:!0,side:2,depthWrite:!1}),glass:()=>zs(new ye({color:8825284,specular:12571364,shininess:80,transparent:!0,opacity:.42,side:2,depthWrite:!1})),window:()=>gs(Z(`window`,{transparent:!0,alphaTest:.05}),`quad`),windowArch:()=>gs(Z(`windowArch`,{transparent:!0,alphaTest:.05}),`quad`),concrete:()=>new r({color:9342602}),steel:()=>new r({color:4015696}),whiteSteel:()=>new r({color:15133422}),ribPaint:()=>new r({color:3423042,emissive:1382685}),lining:()=>Z(`lining`,{side:1,emissive:7830141,emissiveMap:No(`lining`)}),valleyLining:()=>Z(`lining`,{emissive:7830141,emissiveMap:No(`lining`)}),shedGlass:()=>Z(`shedGlass`,{transparent:!0,side:2,depthWrite:!1,emissive:7571354,emissiveMap:No(`shedGlass`)}),panel:()=>new r({color:14936302,transparent:!0,opacity:.88,side:2,depthWrite:!1}),concourseFloor:()=>Z(`floorSlab`),brickRed:()=>Z(`brickRed`),slateBothSides:()=>Z(`slate`,{side:2}),sash:()=>gs(Bs(Z(`window`,{transparent:!0,alphaTest:.05})),`quad`),sashArch:()=>gs(Bs(Z(`windowArch`,{transparent:!0,alphaTest:.05})),`quad`),pane:()=>Bs(new r({color:2305080})),platformEdgeStrip:()=>Bs(Z(`platformEdge`)),platformEdgeStripShed:()=>Go(Bs(Z(`platformEdge`))),brickFoot:()=>Fo(Po(Z(`brick`),Io),...Lo.brick),stoneFoot:()=>Fo(Po(Z(`stone`),Io),...Lo.stone),stoneDressing:Ko,stoneImpost:()=>Ko(zo),arcadeGlass:()=>Ho(Cs(Bs(new r({color:Bo.color,emissive:Bo.sheen})),!1,Bo.share),Bo.night,`arcadeGlass`,!0),arcadeFrame:()=>Ho(new r({color:Vo.color}),Vo.night,`arcadeFrame`,!1)},Hs=new Map;function Us(e){let t=Hs.get(e);return t||(t=Vs[e](),t.name=e,Hs.set(e,t)),t}var Ws=e=>{let t=new R(e);return[t.r,t.g,t.b]},Gs=[1,1,1],Ks=class{positions=[];normals=[];uvs=[];indices=[];colors=[];colored;textured;constructor(e={}){this.colored=e.colored??!1,this.textured=e.uv??!0}get count(){return this.positions.length/3}get triangles(){return this.indices.length/3}poly(e,t,n={}){let r=e.length,i=0,a=0,o=0;for(let t=0;t<r;t++){let n=e[t],s=e[(t+1)%r];i+=(n[1]-s[1])*(n[2]+s[2]),a+=(n[2]-s[2])*(n[0]+s[0]),o+=(n[0]-s[0])*(n[1]+s[1])}let s=Math.hypot(i,a,o)||1,c=[i/s,a/s,o/s],l=e.map((e,t)=>t),u=n.normals,d=n.normal??n.facing??(u?u.reduce((e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],[0,0,0]):void 0);d&&i*d[0]+a*d[1]+o*d[2]<0&&(l=[0,...l.slice(1).reverse()],c=[-c[0],-c[1],-c[2]]),n.normal&&(c=n.normal);let f=n.color??Gs,p=this.count;for(let r of l){let i=e[r],a=u?u[r]:c;if(this.positions.push(i[0],i[1],i[2]),this.normals.push(a[0],a[1],a[2]),this.textured){let e=t?.[r];this.uvs.push(e?e[0]:0,e?e[1]:0)}if(this.colored){let e=n.colors?.[r]??f;this.colors.push(e[0],e[1],e[2])}}for(let e=1;e+1<r;e++)this.indices.push(p,p+e,p+e+1)}quad(e,t,n,r,i,a,o,s,c={}){this.poly([e,t,n,r],[i,a,o,s],c)}quadUV(e,t,n,r,i,a){this.poly([e,t,n,r],i,a?{facing:a}:{})}tri(e,t,n,r,i){let a=(t[1]-e[1])*(n[2]-e[2])-(t[2]-e[2])*(n[1]-e[1]),o=(t[2]-e[2])*(n[0]-e[0])-(t[0]-e[0])*(n[2]-e[2]),s=(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]);Math.hypot(a,o,s)<1e-12||this.poly([e,t,n],r,i?{facing:i}:{})}fan(e,t,n){for(let r=1;r+1<e.length;r++){let i=e[0],a=e[r],o=e[r+1];this.tri(i,a,o,n?[n(i),n(a),n(o)]:void 0,t)}}box(e,t,n={}){let r=t[0]/2,i=t[1]/2,a=t[2]/2,o=Math.cos(n.rotZ??0),s=Math.sin(n.rotZ??0),c=Math.cos(n.rotY??0),l=Math.sin(n.rotY??0),u=(t,n,r)=>{let i=t*o-n*s,a=t*s+n*o;return[e[0]+i*c+r*l,e[1]+a,e[2]-i*l+r*c]},d=[[`+z`,u(-r,-i,a),u(r,-i,a),u(r,i,a),u(-r,i,a),[0,0],[t[0],0],[t[0],t[1]],[0,t[1]]],[`-z`,u(r,-i,-a),u(-r,-i,-a),u(-r,i,-a),u(r,i,-a),[0,0],[t[0],0],[t[0],t[1]],[0,t[1]]],[`+x`,u(r,-i,a),u(r,-i,-a),u(r,i,-a),u(r,i,a),[0,0],[t[2],0],[t[2],t[1]],[0,t[1]]],[`-x`,u(-r,-i,-a),u(-r,-i,a),u(-r,i,a),u(-r,i,-a),[0,0],[t[2],0],[t[2],t[1]],[0,t[1]]],[`+y`,u(-r,i,a),u(r,i,a),u(r,i,-a),u(-r,i,-a),[0,0],[t[0],0],[t[0],t[2]],[0,t[2]]],[`-y`,u(-r,-i,-a),u(r,-i,-a),u(r,-i,a),u(-r,-i,a),[0,0],[t[0],0],[t[0],t[2]],[0,t[2]]]],f=n.color?{color:n.color}:{};for(let[e,t,r,i,a,o,s,c,l]of d)n.skip?.includes(e)||this.quad(t,r,i,a,o,s,c,l,f)}aabb(e,t,n,r,i,a,o,s=!1){this.box([(e+r)/2,(t+i)/2,(n+a)/2],[Math.abs(r-e),Math.abs(i-t),Math.abs(a-n)],{...o?{color:o}:{},...s?{skip:[`-y`]}:{}})}append(e){let t=this.count,n=(e,t)=>{for(let n=0;n<e.length;n++)t.push(e[n])};if(n(e.positions,this.positions),n(e.normals,this.normals),this.textured){if(e.textured)n(e.uvs,this.uvs);else for(let t=0;t<e.count;t++)this.uvs.push(0,0)}if(this.colored){if(e.colored)n(e.colors,this.colors);else for(let t=0;t<e.count;t++)this.colors.push(1,1,1)}for(let n=0;n<e.indices.length;n++)this.indices.push(e.indices[n]+t)}build(){let e=new se;return e.setAttribute(`position`,new G(this.positions,3)),e.setAttribute(`normal`,new G(this.normals,3)),this.textured&&e.setAttribute(`uv`,new G(this.uvs,2)),this.colored&&e.setAttribute(`color`,new G(this.colors,3)),e.setIndex(this.indices),e}};function qs(e,t){return e[t]??=new Ks}function Js(e,t,n,r={}){let i=new ne;i.name=n;let a=0;for(let o of Object.keys(t)){let s=e.map(e=>e[o]).filter(e=>!!e&&e.triangles>0).map(e=>e.build());if(!s.length)continue;let c;if(s.length===1)c=s[0];else{c=to(s,!1);for(let e of s)e.dispose()}let l=new N(c,t[o]);l.name=`${n}-${o}`;let u=r[o];u!==void 0&&(l.renderOrder=u),a+=c.index.count/3,i.add(l)}return{group:i,triangles:a}}var Ys=(e,t,n)=>{let r=Wi[e].tile;return{tile:[r[0],r[1]],px:[Math.round(r[0]*100),Math.round(r[1]*100)],density:[95,105],average:t,repeat:!0,source:n}},Xs={stock:{ww:105,wh:175,sill:85},red:{ww:120,wh:215,sill:90},stone:{ww:110,wh:230,sill:90},panel:{ww:190,wh:145,sill:85}},Zs=.2,Qs={side:2,top:10,spandrel:90},$s={side:14,fascia:90,riser:55},ec={stock:Ys(`stock`,11048042,`metric brick 215 x 65 mm with 10 mm joints; window 1.05 x 1.75 m, sill 0.85 m: ASSUMED`),red:Ys(`red`,9654330,`brick as stock; round-headed window 1.2 x 2.15 m, sill 0.9 m, stone string course 0.15 m: ASSUMED`),stone:Ys(`stone`,13814192,`ashlar blocks 0.6 x 0.3 m; window 1.1 x 2.3 m with surround: ASSUMED`),panel:Ys(`panel`,11841442,`cladding panels 1.5 m square; casement 1.9 x 1.45 m, sill 0.85 m: ASSUMED`),glass:Ys(`glass`,5666699,`curtain wall on a 1.5 m module, spandrel 0.9 m, floor to floor 3.9 m: ASSUMED`),shop:Ys(`shop`,7170656,`stall riser 0.55 m, plate glass to 3.15 m, fascia 0.7 m, cornice 0.15 m: ASSUMED`),grass:{tile:[4,4],px:[128,128],density:[28,36],average:5862719,repeat:!0,source:`ASSUMED: mown grass drawn at 32 texels per metre`},water:{tile:[8,8],px:[128,128],density:[14,18],average:3099989,repeat:!0,source:`ASSUMED: canal water, ripples drawn at 16 texels per metre`}},tc=(()=>{let e=e=>{let[t,n]=ec[e].px;if(e===`glass`)return[Qs.side/t,1-Qs.side/t,Qs.spandrel/n,1-Qs.top/n];if(e===`shop`)return[$s.side/t,1-$s.side/t,$s.riser/n,1-$s.fascia/n];let r=Xs[e],i=e===`red`?r.ww*Zs:0;return[(t-r.ww)/2/t,(t+r.ww)/2/t,r.sill/n,(r.sill+r.wh-i/2)/n]};return{stock:e(`stock`),red:e(`red`),stone:e(`stone`),panel:e(`panel`),glass:e(`glass`),shop:e(`shop`)}})(),nc=e=>e*100,rc=e=>[e>>16&255,e>>8&255,e&255];function ic(e,t,n,r=1){let[i,a,o]=rc(e),[s,c,l]=rc(t),u=e=>Math.max(0,Math.min(255,Math.round(e)));return`rgb(${u((i+(s-i)*n)*r)},${u((a+(c-a)*n)*r)},${u((o+(l-o)*n)*r)})`}function ac(e,t,n,r,i,a,o){let s=ao(r),c=Math.max(1,Math.round(t/nc(.225))),l=t/c,u=Math.max(1,Math.round(n/nc(.075))),d=n/u,f=Math.max(1,d*.18);e.fillStyle=o,e.fillRect(0,0,t,n);for(let t=0;t<u;t++){let n=t*d,r=t%2*(l/2);for(let t=-1;t<=c;t++){let o=t*l+r;e.fillStyle=s()<.04?ic(4998464,6182480,s()):ic(i,a,s(),.92+s()*.16),e.fillRect(o+f/2,n+f/2,l-f,d-f),e.fillStyle=`rgba(0,0,0,0.10)`,e.fillRect(o+f/2,n+d-f/2-1,l-f,1)}}}function oc(e,t,n,r){let i=t-r.ww/2,a=n-r.sill,o=a-r.wh;e.fillStyle=`#23272c`,e.fillRect(i-4,o-4,r.ww+8,r.wh+8);let s=e.createLinearGradient(0,o,0,a);s.addColorStop(0,`#93aec4`),s.addColorStop(.45,`#5f7890`),s.addColorStop(1,`#2f3b48`),e.fillStyle=s,e.fillRect(i,o,r.ww,r.wh);let c=e.createLinearGradient(i,o,i+r.ww,o+r.wh*.55);c.addColorStop(0,`rgba(226,238,250,0)`),c.addColorStop(.3,`rgba(226,238,250,0.26)`),c.addColorStop(.5,`rgba(226,238,250,0.04)`),c.addColorStop(.68,`rgba(226,238,250,0.18)`),c.addColorStop(1,`rgba(226,238,250,0)`),e.fillStyle=c,e.fillRect(i,o,r.ww,r.wh);let l=ao(Math.round(t*7+r.ww*13+r.wh*3+r.sill));for(let t=0;t<r.rows;t++)for(let n=0;n<r.cols;n++){let a=.04+l()*.13;e.fillStyle=l()<.55?`rgba(255,255,255,${a.toFixed(3)})`:`rgba(8,14,22,${(a*1.5).toFixed(3)})`,e.fillRect(i+r.ww*n/r.cols,o+r.wh*t/r.rows,r.ww/r.cols,r.wh/r.rows)}e.fillStyle=`rgba(0,0,0,0.30)`,e.fillRect(i,o,5,r.wh),e.fillRect(i,o,r.ww,5),e.fillStyle=r.frame;let u=2.4;for(let t=1;t<r.cols;t++)e.fillRect(i+r.ww*t/r.cols-u/2,o,u,r.wh);for(let t=1;t<r.rows;t++)e.fillRect(i,o+r.wh*t/r.rows-u/2,r.ww,u);e.fillRect(i,o+r.wh/2-2.2,r.ww,4.4),e.strokeStyle=r.frame,e.lineWidth=3,e.strokeRect(i+1.5,o+1.5,r.ww-3,r.wh-3),e.fillStyle=r.surround;let d=r.hood??10;e.fillRect(i-11,o-d-3,r.ww+22,d),e.fillRect(i-11,a+3,r.ww+22,8),e.fillStyle=`rgba(0,0,0,0.28)`,e.fillRect(i-11,a+11,r.ww+22,2),e.fillRect(i-11,o-3,r.ww+22,2)}function sc(e,t,n){ac(e,t,n,101,12560500,10192736,`#9a978a`),oc(e,t/2,n,{ww:Xs.stock.ww,wh:Xs.stock.wh,sill:Xs.stock.sill,cols:2,rows:6,surround:`#d2cab4`,frame:`#e8e5da`}),e.fillStyle=`rgba(0,0,0,0.10)`,e.fillRect(0,n-3,t,3)}function cc(e,t,n){ac(e,t,n,113,11097919,8863535,`#8c867a`),e.fillStyle=`#cfc7b3`,e.fillRect(0,n-15,t,15),e.fillStyle=`rgba(0,0,0,0.25)`,e.fillRect(0,n-17,t,2);let r=t/2,i=Xs.red.ww,a=Xs.red.wh,o=n-Xs.red.sill,s=o-a,c=i*Zs,l=t=>{e.beginPath(),e.moveTo(r-i/2+t,o-t),e.lineTo(r-i/2+t,s+c),e.quadraticCurveTo(r,s-c+t*2,r+i/2-t,s+c),e.lineTo(r+i/2-t,o-t),e.closePath()};e.fillStyle=`#d4cbb5`,l(-9),e.fill(),e.fillRect(r-i/2-12,o,i+24,8),e.fillStyle=`#1f2327`,l(0),e.fill();let u=e.createLinearGradient(0,s,0,o);u.addColorStop(0,`#7f98ab`),u.addColorStop(1,`#36424e`),e.save(),l(3),e.clip(),e.fillStyle=u,e.fillRect(r-i/2,s-c,i,a+c),e.fillStyle=`#1d2226`,e.fillRect(r-1.2,s-c,2.4,a+c);for(let t=1;t<6;t++)e.fillRect(r-i/2,s+a*t/6,i,2.2);e.restore()}function lc(e,t,n){let r=ao(127);e.fillStyle=`#a8a392`,e.fillRect(0,0,t,n);let i=t/5,a=n/12;for(let t=0;t<12;t++)for(let n=-1;n<=5;n++){let o=n*i+t%2*(i/2);e.fillStyle=ic(14472381,13222054,r(),.95+r()*.08),e.fillRect(o+1,t*a+1,i-2,a-2)}oc(e,t/2,n,{ww:Xs.stone.ww,wh:Xs.stone.wh,sill:Xs.stone.sill,cols:2,rows:6,surround:`#efe9d8`,frame:`#f1eee4`,hood:16}),e.fillStyle=`rgba(0,0,0,0.10)`,e.fillRect(0,n-3,t,3)}function uc(e,t,n){let r=ao(131);e.fillStyle=`#8e8a80`,e.fillRect(0,0,t,n);let i=nc(1.5);for(let a=0;a<n;a+=i)for(let n=0;n<t;n+=i)e.fillStyle=ic(12433578,11183511,r(),.96+r()*.07),e.fillRect(n+1,a+1,i-2,i-2);let a=t/2,o=Xs.panel.ww,s=Xs.panel.wh,c=n-Xs.panel.sill,l=c-s;e.fillStyle=`#2d3338`,e.fillRect(a-o/2-5,l-5,o+10,s+10);let u=e.createLinearGradient(0,l,0,c);u.addColorStop(0,`#7e9bb0`),u.addColorStop(1,`#34495a`),e.fillStyle=u,e.fillRect(a-o/2,l,o,s),e.fillStyle=`#2d3338`,e.fillRect(a-2,l,4,s),e.fillStyle=`rgba(255,255,255,0.10)`,e.fillRect(a-o/2,l,o,s*.3),e.fillStyle=`#d6d2c6`,e.fillRect(0,n-11,t,11),e.fillStyle=`rgba(0,0,0,0.22)`,e.fillRect(0,n-13,t,2)}function dc(e,t,n){e.fillStyle=`#46525c`,e.fillRect(0,0,t,n);let r=e.createLinearGradient(0,0,0,n);r.addColorStop(0,`#9db4c4`),r.addColorStop(1,`#4f6a7c`),e.fillStyle=r,e.fillRect(Qs.side,Qs.top,t-2*Qs.side,n-Qs.top-Qs.spandrel),e.fillStyle=`rgba(255,255,255,0.12)`,e.beginPath(),e.moveTo(t*.15,10),e.lineTo(t*.65,10),e.lineTo(t*.35,n-90),e.lineTo(t*-.15,n-90),e.closePath(),e.fill(),e.fillStyle=`#2b3238`,e.fillRect(0,0,3,n),e.fillRect(t-3,0,3,n),e.fillRect(0,0,t,10),e.fillStyle=`#6b7a85`,e.fillRect(0,n-92,t,3)}function fc(e,t,n){e.fillStyle=`#6d6a60`,e.fillRect(0,0,t,n),e.fillStyle=`#d3ccb8`,e.fillRect(0,0,t,15),e.fillStyle=`rgba(0,0,0,0.25)`,e.fillRect(0,15,t,3),e.fillStyle=`#3a4a43`,e.fillRect(14,18,t-28,66),e.fillStyle=`#d8d4c4`,e.fillRect(t*.22,40,t*.56,22);let{side:r,fascia:i,riser:a}=$s,o=e.createLinearGradient(0,i,0,n-a);o.addColorStop(0,`#a9b9c4`),o.addColorStop(.45,`#b8a77c`),o.addColorStop(1,`#6b5a3c`),e.fillStyle=o,e.fillRect(r,i,t-2*r,n-i-a),e.fillStyle=`#25292d`,e.fillRect(r,i-4,t-2*r,5),e.fillRect(r+(t-2*r)*.62,i,4,n-i-a),e.fillRect(t-r-3,i,3,n-i-a),e.fillRect(r,i,3,n-i-a),e.fillStyle=`#33383d`,e.fillRect(r,n-a,t-2*r,a),e.fillStyle=`#4d535a`,e.fillRect(r,n-a,t-2*r,3)}function pc(e,t,n){let r=ao(137);e.fillStyle=`#587843`,e.fillRect(0,0,t,n);for(let i=0;i<900;i++){let i=r()*t,a=r()*n;e.fillStyle=r()<.5?`rgba(${40+r()*30},${70+r()*40},${30+r()*20},0.45)`:`rgba(${110+r()*40},${140+r()*40},${70+r()*30},0.35)`;for(let o of i>t-4?[-t,0]:[0])for(let t of a>n-4?[-n,0]:[0])e.fillRect(i+o,a+t,1+r()*2,1+r()*3)}}function mc(e,t,n){let r=ao(139);e.fillStyle=`#2d4c54`,e.fillRect(0,0,t,n);for(let i=0;i<140;i++){let i=r()*t,a=r()*n,o=6+r()*18;e.fillStyle=r()<.6?`rgba(170,200,205,0.10)`:`rgba(10,25,30,0.18)`;for(let r of i>t-o?[-t,0]:[0])for(let t of a>n-2?[-n,0]:[0])e.fillRect(i+r,a+t,o,1)}}var hc={stock:sc,red:cc,stone:lc,panel:uc,glass:dc,shop:fc,grass:pc,water:mc},gc=new Map;function _c(e){if(gc.has(e))return gc.get(e);let t=null;if(typeof document<`u`){let n=ec[e],r=document.createElement(`canvas`);[r.width,r.height]=n.px;let i=r.getContext(`2d`,{willReadFrequently:!0});i&&(hc[e](i,r.width,r.height),t=new le(r),t.colorSpace=Ve,t.anisotropy=8,t.wrapS=t.wrapT=we,t.repeat.set(1/n.tile[0],1/n.tile[1]))}return gc.set(e,t),t}var vc={grass:-1,water:-2,plaza:-3,pavement:-4,asphalt:-5,paint:-6},yc={stock:()=>bc(`stock`),red:()=>bc(`red`),stone:()=>bc(`stone`),panel:()=>bc(`panel`),shop:()=>bc(`shop`),glass:()=>{let e=_c(`glass`);return gs(new ye({map:e,color:e?16777215:ec.glass.average,vertexColors:!0,specular:7307148,shininess:55}),`curtain`,tc.glass,ns.curtain,hs.curtain)},roof:()=>new r({color:16777215,vertexColors:!0}),paint:()=>new r({color:16777215,vertexColors:!0}),grass:()=>{let e=_c(`grass`);return new r({map:e,color:e?16777215:ec.grass.average,vertexColors:!0})},water:()=>{let e=_c(`water`);return new ye({map:e,color:e?16777215:ec.water.average,vertexColors:!0,specular:2569274,shininess:25})},asphalt:()=>xc(`asphalt`,11382966),pavement:()=>xc(`concourseFloor`,11579048),plaza:()=>xc(`concourseFloor`,14210510)};function bc(e){let t=_c(e),n=e===`shop`?ns.shop:e===`panel`?ns.house:ns.londonFrontage;return gs(new r({map:t,color:t?16777215:ec[e].average,vertexColors:!0}),`tile`,tc[e],n,e===`shop`?hs.shop:hs.house)}function xc(e,t){let n=Us(e).clone();return n.vertexColors=!0,n.color.setHex(t),e===`concourseFloor`&&(n.defines={MOTTLE:``}),n}var Sc=new Map;function Cc(e){let t=Sc.get(e);if(!t){t=yc[e](),t.name=`city-${e}`;let n=vc[e];n!==void 0&&(t.polygonOffset=!0,t.polygonOffsetFactor=n,t.polygonOffsetUnits=n),Sc.set(e,t)}return t}var wc={ground:6448488,bank:4147765},Tc=9407106,Ec=new Map;function Dc(){let e=Us(`brick`).clone();return e.color.multiply(new R(Tc)),e}function Oc(e){let t=Ec.get(e);return t||(t=e===`wall`?Dc():new r({color:wc[e]}),t.polygonOffset=!0,t.polygonOffsetFactor=1,t.polygonOffsetUnits=1,t.name=`terrain-${e}`,Ec.set(e,t)),t}var kc=[`shed-roof-cladding`,`shed-roof-glass`,`shed-aisle-roofs`,`concourse-glass`,`concourse-panels`,`canopy-glass`,`canopy-steel`,`waverley-mapped-roofs`,`waverley-building-tops`,`perth-station-roof`,`perth-mapped-roofs`,`perth-city-roofs`,`perth-tite-roof`,`landmarks-roofGlass`,`landmarks-slate`],Ac=[`concourse-glass`,`concourse-panels`],jc=.5,Mc=.15,Nc=1e6,Pc=.6,Fc=.05,Ic=[1,4,6,4,1],Lc=e=>Math.min(1,Math.max(0,e));function Rc(e,t,n){let r=Lc((n-e)/(t-e));return r*r*(3-2*r)}function zc(e){let t=new Set(kc),n=[];return e.traverse(e=>{let r=e;r.isMesh&&t.has(r.name)&&n.push(r)}),n}function Bc(e){let t=e.geometry.getAttribute(`position`);if(!t)return null;let n=e.matrixWorld.elements,r=new Float64Array(t.count*3);for(let e=0;e<t.count;e++){let i=t.getX(e),a=t.getY(e),o=t.getZ(e);r[3*e]=n[0]*i+n[4]*a+n[8]*o+n[12],r[3*e+1]=n[1]*i+n[5]*a+n[9]*o+n[13],r[3*e+2]=n[2]*i+n[6]*a+n[10]*o+n[14]}let i=e.geometry.getIndex();return{xyz:r,corners:i?i.array:Uint32Array.from({length:t.count},(e,t)=>t)}}function Vc(e,t=zc(e)){e.updateMatrixWorld(!0);let n=t.map(e=>({...Bc(e),room:Ac.includes(e.name)?255:0})).filter(e=>e.corners!==void 0&&e.corners.length>=3);if(n.length===0)return null;let r=1/0,i=-1/0,a=1/0,o=-1/0;for(let{xyz:e}of n)for(let t=0;t<e.length;t+=3){let n=e[t],s=e[t+2];n<r&&(r=n),n>i&&(i=n),s<a&&(a=s),s>o&&(o=s)}if(!Number.isFinite(r)||!Number.isFinite(a))return null;let s=jc,c=e=>Math.ceil((i-r+2)/e)*Math.ceil((o-a+2)/e);for(;c(s)>Nc;)s+=jc/2;let l=r-1,u=a-1,d=Math.ceil((i-r+2)/s),f=Math.ceil((o-a+2)/s),p=new Uint8Array(d*f),m=new Uint8Array(d*f),h=0,g=Mc,_=(e,t,n,r,i,a,o,c,_)=>{let v=(r-e)*(_-n)-(o-e)*(a-n);if(Math.abs(v)<1e-9)return;let y=((i-t)*(_-n)-(c-t)*(a-n))/v,b=((r-e)*(c-t)-(o-e)*(i-t))/v,x=Math.max(0,Math.ceil((Math.min(n,a,_)-u)/s-.5)),S=Math.min(f-1,Math.floor((Math.max(n,a,_)-u)/s-.5));for(let i=x;i<=S;i++){let c=u+(i+.5)*s,f=1/0,v=-1/0,x=(e,t,n,r)=>{if(t===r||c<Math.min(t,r)||c>Math.max(t,r))return;let i=e+(c-t)/(r-t)*(n-e);i<f&&(f=i),i>v&&(v=i)};if(x(e,n,r,a),x(r,a,o,_),x(o,_,e,n),v<f)continue;let S=Math.max(0,Math.ceil((f-l)/s-.5-1e-9)),C=Math.min(d-1,Math.floor((v-l)/s-.5+1e-9));for(let r=S;r<=C;r++){let a=t+y*(l+(r+.5)*s-e)+b*(c-n),o=Math.min(255,Math.round(a/g));o>p[i*d+r]&&(p[i*d+r]=o,m[i*d+r]=h)}}};for(let{xyz:e,corners:t,room:r}of n){h=r;let n=t=>[e[3*t],e[3*t+1],e[3*t+2]];for(let e=0;e+2<t.length;e+=3){let r=n(t[e]),i=n(t[e+1]),a=n(t[e+2]);_(r[0],r[1],r[2],i[0],i[1],i[2],a[0],a[1],a[2])}}return{x0:l,z0:u,cell:s,nx:d,nz:f,step:g,heights:p,soft:Hc(p,d,f),rooms:m}}function Hc(e,t,n){let r=(Ic.length-1)/2,i=Ic.reduce((e,t)=>e+t,0),a=new Uint8Array(t*n);for(let i=0;i<n;i++)for(let n=0;n<t;n++){let o=0;for(let a=-r;a<=r;a++)n+a>=0&&n+a<t&&e[i*t+n+a]&&(o+=Ic[a+r]);a[i*t+n]=o}let o=new Uint8Array(t*n);for(let e=0;e<n;e++)for(let s=0;s<t;s++){let c=0;for(let i=-r;i<=r;i++)e+i>=0&&e+i<n&&(c+=Ic[i+r]*a[(e+i)*t+s]);o[e*t+s]=Math.round(c*255/(i*i))}return o}function Uc(e,t,n){let r=Math.floor((t-e.x0)/e.cell),i=Math.floor((n-e.z0)/e.cell);return r<0||i<0||r>=e.nx||i>=e.nz?0:e.heights[i*e.nx+r]*e.step}function Wc(e,t,n,r){if(!e)return 0;let i=Uc(e,t,r);return i>0?1-Rc(i-Pc,i-Fc,n):0}var Gc=`
uniform sampler2D uCoverMap;
uniform sampler2D uCoverSoft;
uniform sampler2D uCoverRooms;
uniform vec4 uCoverRect;
uniform float uCoverScale;
uniform float uCoverCell;
float coverAt(vec3 p) {
if (uCoverRect.z <= 0.0) return 0.0;
vec2 uv = (p.xz - uCoverRect.xy) * uCoverRect.zw;
if (uv.x < 0.0 || uv.y < 0.0 || uv.x >= 1.0 || uv.y >= 1.0) return 0.0;
float roof = texture2D(uCoverMap, uv).r * 255.0 * uCoverScale;
return roof > 0.0 ? 1.0 - smoothstep(roof - ${Pc.toFixed(2)}, roof - ${Fc.toFixed(2)}, p.y) : 0.0;
}
float coverGroundAt(vec3 p) {
if (uCoverRect.z <= 0.0) return 0.0;
vec2 uv = (p.xz - uCoverRect.xy) * uCoverRect.zw;
if (uv.x < 0.0 || uv.y < 0.0 || uv.x >= 1.0 || uv.y >= 1.0) return 0.0;
float roof = texture2D(uCoverMap, uv).r * 255.0 * uCoverScale;
float over = roof > 0.0 ? smoothstep(roof - ${Pc.toFixed(2)}, roof - ${Fc.toFixed(2)}, p.y) : 0.0;
return texture2D(uCoverSoft, uv).r * (1.0 - over);
}
float coverRoomAt(vec3 p) {
if (uCoverRect.z <= 0.0) return 0.0;
vec2 uv = (p.xz - uCoverRect.xy) * uCoverRect.zw;
return uv.x >= 0.0 && uv.y >= 0.0 && uv.x < 1.0 && uv.y < 1.0 ? texture2D(uCoverRooms, uv).r : 0.0;
}
`;function Kc(e,t,n,r){let i=new Ae(e,t,n,Ne,De);return i.minFilter=i.magFilter=r,i.generateMipmaps=!1,i.unpackAlignment=1,i.needsUpdate=!0,i}var qc=Kc(new Uint8Array(1),1,1,Le),Jc=Kc(new Uint8Array(1),1,1,Je),Yc=Kc(new Uint8Array(1),1,1,Le),Xc={uCoverMap:{value:qc},uCoverSoft:{value:Jc},uCoverRooms:{value:Yc},uCoverRect:{value:new qe(0,0,0,0)},uCoverScale:{value:Mc},uCoverCell:{value:jc}};function Zc(e){let t=[Xc.uCoverMap.value,Xc.uCoverSoft.value,Xc.uCoverRooms.value];e?(Xc.uCoverMap.value=Kc(e.heights,e.nx,e.nz,Le),Xc.uCoverSoft.value=Kc(e.soft,e.nx,e.nz,Je),Xc.uCoverRooms.value=Kc(e.rooms,e.nx,e.nz,Le),Xc.uCoverRect.value.set(e.x0,e.z0,1/(e.nx*e.cell),1/(e.nz*e.cell)),Xc.uCoverScale.value=e.step,Xc.uCoverCell.value=e.cell):(Xc.uCoverMap.value=qc,Xc.uCoverSoft.value=Jc,Xc.uCoverRooms.value=Yc,Xc.uCoverRect.value.set(0,0,0,0),Xc.uCoverScale.value=Mc,Xc.uCoverCell.value=jc);for(let e of t)e!==qc&&e!==Jc&&e!==Yc&&e.dispose()}var Qc=e=>Math.min(1,Math.max(0,e)),$c=(e,t,n)=>{let r=Qc((n-e)/(t-e));return r*r*(3-2*r)},el={length:30,width:7.5,y:.02,day:.05,night:.45,hex:Ze.headOn},tl={scale:5,min:.35,max:.8,lift:.03,night:.85},nl={from:.1,to:.35},rl=e=>el.day+(el.night-el.day)*Qc(e),il=e=>tl.night*Qc(e);function al(e,t){let n=.3+.7*t;return(1-$c(0,1,Math.abs(e)/n))*($c(0,.18,t)*(1-$c(.12,1,t)))}var ol=e=>$c(0,.35,e)*(1-$c(.3,1,e))**2;function sl(e,t,n){let r=new Uint8Array(e*t*4);for(let i=0;i<t;i++)for(let a=0;a<e;a++){let o=Math.round(255*Qc(n((a+.5)/e,(i+.5)/t)));r.set([o,o,o,255],4*(i*e+a))}let i=new Ae(r,e,t,me,De);return i.minFilter=Je,i.magFilter=Je,i.generateMipmaps=!1,i.needsUpdate=!0,i}var cl=()=>sl(32,64,(e,t)=>al(2*e-1,1-t)),ll=()=>sl(64,64,(e,t)=>ol(Math.hypot(2*e-1,2*t-1))),ul=new WeakMap;function dl(e,t,n){let r=ul.get(e);if(r)return r;let i=e.geometry.getAttribute(`position`),a=e.geometry.getAttribute(`normal`),o=new Map;for(let e of t.lenses){if(!(e.v1>e.v0)||e.role===`upperMarker`)continue;let t=0;for(let n=e.v0;n<e.v1;n++)t+=i.getX(n);t/=e.v1-e.v0;let n=Math.abs(t)<.05?0:t>0?1:-1,r=`${e.role}:${n}`,s=o.get(r);s||o.set(r,s={role:e.role,side:n,sum:new O,count:0,min:new O(1/0,1/0,1/0),max:new O(-1/0,-1/0,-1/0),normal:new O});let c=new O;for(let t=e.v0;t<e.v1;t++)c.fromBufferAttribute(i,t),s.sum.add(c),s.min.min(c),s.max.max(c),s.normal.add(new O().fromBufferAttribute(a,t)),s.count++}let s=[...o.values()].map(e=>({role:e.role,side:e.side,centre:e.sum.clone().multiplyScalar(1/e.count),normal:e.normal.lengthSq()>1e-12?e.normal.clone().normalize():new O(0,0,n),radius:Math.max(e.max.x-e.min.x,e.max.y-e.min.y)/2})),c={z:s.length?s.reduce((e,t)=>e+t.centre.z,0)/s.length:0,sites:s};return ul.set(e,c),c}var fl=new WeakMap;function pl(e){let t=fl.get(e);if(!t){let n=[];e.traverse(e=>{let t=e;t.isMesh&&t.name===`body-detail`&&t.userData.lamps&&n.push(t)}),fl.set(e,t=n)}return t}var ml=e=>{for(let t=e;t;t=t.parent)if(!t.visible)return!1;return!0},hl=e=>{for(let t=e;t;t=t.parent)if(!t.visible&&!t.parent?.isLOD)return!1;return!0};function gl(e){let t=e.userData.lampState??Ye,n=[];for(let r of pl(e)){let e=r.userData.lamps,i=r.parent;if(e.interior||!i||!hl(r))continue;let a=e.end===`front`?-1:1,o=ml(r),s=o?void 0:i.parent?.getObjectByName(`car-far`),c=s?.isMesh?s.userData.lamps:void 0,{z:l,sites:u}=dl(s&&c?s:r,s&&c?c:e,a);n.push({end:e.end,mode:t[e.end],car:i,z:l,dir:a,sites:u,ownHalo:r.children.some(e=>e.name===`lamp-halo`)&&o})}return n}function _l(e){let t=[],n=new O,r=new O;for(let{group:i,opacity:a=1}of e)if(a>0)for(let e of gl(i))e.mode===`head`&&(e.car.updateWorldMatrix(!0,!1),n.set(0,0,e.z).applyMatrix4(e.car.matrixWorld),r.set(0,0,e.dir).transformDirection(e.car.matrixWorld),r.y=0,r.lengthSq()<1e-12||(r.normalize(),t.push({end:e.end,position:[n.x+r.x*el.length/2,el.y,n.z+r.z*el.length/2],headingRad:Math.atan2(r.x,r.z),length:el.length,width:el.width,opacity:a})));return t}var vl=new O(0,0,1);function yl(e){let t=[],n=new O,r=new O,i=new je;for(let{group:a,opacity:o=1}of e)if(o>0)for(let e of gl(a)){if(e.mode===`off`||e.ownHalo)continue;e.car.updateWorldMatrix(!0,!1);let a=e.sites.map(t=>({s:t,look:Qe(t.role,e.mode)})).filter(({look:e})=>e.glow===2);for(let{s,look:c}of a){n.copy(s.centre).addScaledVector(s.normal,tl.lift).applyMatrix4(e.car.matrixWorld),r.copy(s.normal).transformDirection(e.car.matrixWorld),i.setFromUnitVectors(vl,r);let l=1/a.filter(e=>e.s.side===s.side).length;t.push({end:e.end,role:s.role,position:[n.x,n.y,n.z],quaternion:[i.x,i.y,i.z,i.w],radius:Math.min(tl.max,Math.max(tl.min,tl.scale*s.radius)),hex:c.hex,opacity:o,share:l})}}return t}var bl={pool:128,halo:512},xl=e=>Number.isInteger(e)?e.toFixed(1):String(e),Sl={declare:`varying float vHaloFacing;`,vertex:[`vec3 haloAt = ( modelMatrix * ( instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ) ).xyz;`,`vec3 haloFace = normalize( ( modelMatrix * ( instanceMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ) ).xyz );`,`vHaloFacing = smoothstep( ${xl(nl.from)}, ${xl(nl.to)}, dot( haloFace, normalize( cameraPosition - haloAt ) ) );`].join(`
`),fragment:`diffuseColor.a *= vHaloFacing;`};function Cl(e){e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\n${Sl.declare}`).replace(`#include <project_vertex>`,`#include <project_vertex>\n${Sl.vertex}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\n${Sl.declare}`).replace(`#include <color_fragment>`,`#include <color_fragment>\n${Sl.fragment}`)}var wl=class{group=new ne;pool;halo;dropped=0;pools=[];halos=[];capacity;constructor(e={}){this.capacity={pool:e.pool??bl.pool,halo:e.halo??bl.halo};let t=(e,t,n)=>new oe({map:e,color:16777215,transparent:!0,opacity:0,blending:2,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1,side:n,polygonOffset:!0,polygonOffsetFactor:-t,polygonOffsetUnits:-t}),n=new L(1,1).rotateX(-Math.PI/2);this.pool=new i(n,t(cl(),2,0),this.capacity.pool),this.pool.name=`lamp-pool`,this.pool.renderOrder=1,this.halo=new i(new L(1,1),t(ll(),1,2),this.capacity.halo),this.halo.name=`lamp-glow`,this.halo.renderOrder=2,this.halo.material.onBeforeCompile=Cl,this.halo.material.customProgramCacheKey=()=>`lamp-halo-facing-${nl.from}-${nl.to}`;for(let e of[this.pool,this.halo])e.frustumCulled=!1,e.raycast=()=>{},e.count=0,e.visible=!1,e.setColorAt(0,new R(1,1,1)),e.onBeforeRender=()=>this.strengthen(),this.group.add(e);this.group.name=`train-lamp-lights`}begin(){this.pools.length=0,this.halos.length=0}add(e,t=1){let n=[{group:e,opacity:t}];this.pools.push(..._l(n)),this.halos.push(...yl(n))}commit(){let e=new _,t=new je,n=new O,r=new O,i=new R,a=new R(el.hex),o=new O(0,1,0),s=this.pools.slice(0,this.capacity.pool),c=this.halos.slice(0,this.capacity.halo);this.dropped=this.pools.length-s.length+(this.halos.length-c.length),s.forEach((s,c)=>{t.setFromAxisAngle(o,s.headingRad),e.compose(n.set(...s.position),t,r.set(s.width,1,s.length)),this.pool.setMatrixAt(c,e),this.pool.setColorAt(c,i.copy(a).multiplyScalar(s.opacity))}),c.forEach((a,o)=>{e.compose(n.set(...a.position),t.set(...a.quaternion),r.set(2*a.radius,2*a.radius,1)),this.halo.setMatrixAt(o,e),this.halo.setColorAt(o,i.setHex(a.hex).multiplyScalar(a.opacity*a.share))}),this.pool.count=s.length,this.halo.count=c.length;for(let e of[this.pool,this.halo])e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0);this.strengthen()}update(e){this.begin();for(let t of e)this.add(t.group,t.opacity);this.commit()}strengthen(e=Xe.value){this.pool.material.opacity=rl(e),this.halo.material.opacity=il(e),this.pool.visible=this.pool.count>0,this.halo.visible=this.halo.count>0&&this.halo.material.opacity>.004}dispose(){this.group.removeFromParent();for(let e of[this.pool,this.halo])e.dispose(),e.geometry.dispose(),e.material.map?.dispose(),e.material.dispose()}};function Tl(e,t){let n=al(0,e),r=0,i=1;for(let a=0;a<40;a++){let a=(r+i)/2;al(a,e)>t*n?r=a:i=a}return(r+i)/2}var El=e=>e*180/Math.PI;function Dl(e,t){let n=e/el.length,r=el.width/2;return[El(Math.atan(r*Tl(n,.5)/e)),El(Math.atan(t*r*Tl(n,0)/e))]}var Ol=2,kl=17.5,Al={wide:Dl(kl,Ol),poolAt:kl,spill:Ol,aspect:.5,aimAt:el.length,overRail:[1.5,4.5],range:45,level:1.6,ref:10,near:8,floorOver:[.35,.6],fade:.25,hysteresis:.8},jl={value:0},Ml={uHeadlampCount:{value:0},uHeadlampPos:{value:Array.from({length:8},()=>new qe)},uHeadlampAim:{value:Array.from({length:8},()=>new qe)}},Nl=e=>{let t=e.toFixed(6).replace(/0+$/,``);return t.endsWith(`.`)?`${t}0`:t},Pl=e=>Math.tan(e*Math.PI/180),Fl=new R(Ze.headOn),Il={declare:`uniform int uHeadlampCount;
uniform vec4 uHeadlampPos[ 8 ];
uniform vec4 uHeadlampAim[ 8 ];`,one:`vec3 headlampOne( vec3 p, vec3 n, vec4 lamp, vec4 aim ) {
  vec3 toLamp = lamp.xyz - p;
  float d = length( toLamp );
  if ( d >= ${Nl(Al.range)} ) return vec3( 0.0 );
  vec3 l = toLamp / max( d, 0.001 );
  vec3 axis = normalize( aim.xyz * ${Nl(Al.aimAt)} - vec3( 0.0, lamp.y - lamp.w, 0.0 ) );
  float c = max( length( axis.xz ), 0.001 );
  float ahead = dot( - l, axis );
  if ( ahead <= 0.0 ) return vec3( 0.0 );
  float across = dot( - l, vec3( - axis.z, 0.0, axis.x ) ) / ( c * ahead * ${Nl(Pl(Al.wide[1]))} );
  float up = dot( - l, vec3( - axis.x * axis.y, c * c, - axis.z * axis.y ) ) / ( c * ahead * ${Nl(Pl(Al.wide[1])*Al.aspect)} );
  float cone = 1.0 - smoothstep( ${Nl(Pl(Al.wide[0])/Pl(Al.wide[1]))}, 1.0, sqrt( across * across + up * up ) );
  float facing = max( dot( n, l ), 0.0 );
  float x = d / ${Nl(Al.range)};
  float edge = 1.0 - x * x * x * x;
  float held = max( d, ${Nl(Al.near)} );
  float fall = ${Nl(Al.ref*Al.ref)} / ( held * held );
  float floorMask = 1.0 - smoothstep( ${Nl(Al.floorOver[0])}, ${Nl(Al.floorOver[1])}, p.y - lamp.w );
  float low = 1.0 - smoothstep( ${Nl(Al.overRail[0])}, ${Nl(Al.overRail[1])}, p.y - lamp.w );
  return vec3( ${Nl(Fl.r)}, ${Nl(Fl.g)}, ${Nl(Fl.b)} ) * ( ${Nl(Al.level)} * aim.w * cone * facing * edge * edge * fall * ( 1.0 - floorMask ) * low );
}`,sum:`vec3 headlampsAt( vec3 p, vec3 n ) {
  vec3 sum = vec3( 0.0 );
  for ( int i = 0; i < 8; i ++ ) {
    if ( i >= uHeadlampCount ) break;
    sum += headlampOne( p, n, uHeadlampPos[ i ], uHeadlampAim[ i ] );
  }
  return sum;
}`},Ll=`${Il.declare}\n${Il.one}\n${Il.sum}`;function Rl(e){let t=[];for(let{group:n,opacity:r=1}of e)if(r>0)for(let e of gl(n)){if(e.mode!==`head`||e.sites.length===0)continue;let n=e.sites.filter(e=>e.role===`head`),i=n.length?n:e.sites,a=new O;for(let e of i)a.add(e.centre);a.multiplyScalar(1/i.length),e.car.updateWorldMatrix(!0,!1);let o=new O(0,0,e.z).applyMatrix4(e.car.matrixWorld),s=new O(0,0,e.dir).transformDirection(e.car.matrixWorld);t.push({key:`${e.car.uuid}:${e.end}`,position:a.applyMatrix4(e.car.matrixWorld),aim:s,floorY:o.y,opacity:r})}return t}var zl=new He;function Bl(e,t){return zl.center.copy(e.aim).multiplyScalar(Al.range/2).add(e.position),zl.radius=Al.range/2,t.intersectsSphere(zl)}function Vl(e,t,n,r,i){let a=Al.fade>0?Math.max(0,i)/Al.fade:1,o=e.filter(e=>Bl(e,n)).map(e=>{let n=e.position.distanceTo(t);return{c:e,rank:(r.get(e.key)??0)>0?n*Al.hysteresis:n}}).sort((e,t)=>e.rank-t.rank||(e.c.key<t.c.key?-1:+(e.c.key>t.c.key))),s=new Set(o.slice(0,8).map(e=>e.c.key)),c=new Map,l=[],u=new Map(e.map(e=>[e.key,e]));for(let[e,t]of r){let n=u.get(e);if(!n||!(t>0))continue;let r=s.has(e)?Math.min(1,t+a):t-a;r<=0||(c.set(e,r),l.push({candidate:n,strength:r*n.opacity}))}for(let{c:e}of o){if(l.length>=8)break;if(!s.has(e.key)||c.has(e.key)||(r.get(e.key)??0)>0)continue;let t=Math.min(1,a);t>0&&(c.set(e.key,t),l.push({candidate:e,strength:t*e.opacity}))}let d=e=>e.candidate.position.distanceTo(t);return l.sort((e,t)=>d(e)-d(t)),{slots:l,fades:c}}function Hl(e,t,n=Ml){let r=Math.min(1,Math.max(0,t)),i=0;if(r>0)for(let t of e){if(i>=8)break;let e=t.strength*r;if(!(e>0))continue;let{position:a,aim:o,floorY:s}=t.candidate;n.uHeadlampPos.value[i].set(a.x,a.y,a.z,s),n.uHeadlampAim.value[i].set(o.x,o.y,o.z,e),i++}n.uHeadlampCount.value=i}var Ul=class{fades=new Map;frustum=new Ge;matrix=new _;slots=[];update(e,t,n,r=jl.value){if(!(r>0)){this.fades.clear(),this.slots=[],Hl(this.slots,0);return}t.updateMatrixWorld(),this.frustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse));let i=new O().setFromMatrixPosition(t.matrixWorld),{slots:a,fades:o}=Vl(Rl(e),i,this.frustum,this.fades,n);this.fades=o,this.slots=a,Hl(a,r)}},Wl={declare:`varying vec3 vHeadlampView;`,vertex:`vHeadlampView = - mvPosition.xyz;`,fragment:e=>`if ( uHeadlampCount > 0 ) {
  vec3 headlampP = cameraPosition - vHeadlampView * mat3( viewMatrix );
  vec3 headlampN = normalize( cross( dFdx( headlampP ), dFdy( headlampP ) ) );
  if ( dot( headlampN, cameraPosition - headlampP ) < 0.0 ) headlampN = - headlampN;
  outgoingLight += headlampsAt( headlampP, headlampN ) * ${e};
}`},Gl=new WeakSet;function Kl(e,t){if(Gl.has(e))return;Gl.add(e);let n=e.onBeforeCompile,r=e.customProgramCacheKey(),i=t===void 0?`diffuseColor.rgb`:`vec3( ${Nl(t)} )`;e.onBeforeCompile=(t,r)=>{n.call(e,t,r),Object.assign(t.uniforms,Ml),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>\n${Wl.declare}`).replace(`#include <project_vertex>`,`#include <project_vertex>\n${Wl.vertex}`);let a=t.fragmentShader.replace(`#include <common>`,`#include <common>\n${Wl.declare}`);a.includes(`vec3 headlampOne(`)||(a=a.replace(`#include <common>`,`#include <common>\n${Ll}`)),t.fragmentShader=a.replace(`#include <opaque_fragment>`,`${Wl.fragment(i)}\n#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`${r}+headlampBasic${t===void 0?``:`-${t}`}`,e.needsUpdate=!0}var ql=e=>{let t=e.material;return t?Array.isArray(t)?t:[t]:[]};function Jl(e,t,n,r=0,i=0,a=!0){let o=t?4:0;e.toneMapping!==o&&(e.toneMapping=o),e.toneMappingExposure=t?n:1,wu.uRoofShade.value.set(...t?du:fu),hu(t?r:0,i,wu.uInteriorFill.value);let s=t&&r>0&&a;wu.uShedDiffuse.value=s?gu.fill:0,Tu.uCrownBelow.value=+!!s}function Yl(e){let t=e;return(t.isLineBasicMaterial||t.isPointsMaterial||t.isSpriteMaterial)&&e.toneMapped?(e.toneMapped=!1,e.needsUpdate=!0,!0):!1}function Xl(){let e=new WeakSet;return t=>{let n=0;return t.traverse(t=>{if(!e.has(t)){e.add(t);for(let e of ql(t))Yl(e)&&n++}}),n}}function Zl(){let e=new WeakSet,t=!0,n=null,r=()=>{t=!0};return i=>i===n&&!t?!1:(n=i,t=!1,i.traverse(t=>{e.has(t)||(e.add(t),t.addEventListener(`childadded`,r))}),!0)}var Ql=2048,$l=[48,72,108,160,240,360,540,800],eu=new Set(`shed-roof-cladding.shed-aisle-roofs.shed-ribs.shed-front.shed-front-porch-arches.shed-brick.shed-stone.shed-arch-rings.shed-rib-shoes.range-brick.range-stone.range-roof.tower-brick.tower-stone.tower-cap.concourse-lattice.concourse-panels.concourse-column.landmarks-brick.landmarks-brickRed.landmarks-brickDeep.landmarks-stone.landmarks-slate.kxcentral-brick.kxcentral-brickRed.kxcentral-stone.kxcentral-slate.kxcentral-iron.kxcentral-drum.kxcentral-timber.kxcentral-alu.kxcentral-curtain.city-stock.city-red.city-stone.city-panel.city-glass.city-shop.city-roof.city-trees.canopy-steel`.split(`.`)),tu=new Map([[`concourse-lattice`,0],[`concourse-column`,0],[`shed-rib-shoes`,1],[`shed-ribs`,1]]),nu=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ru=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],iu=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};function au(e){let t=iu(e),n=iu(ru(Math.abs(t[1])>.99?[1,0,0]:[0,1,0],t));return{dir:t,x:n,y:ru(t,n)}}function ou(e,t,n,r=Ql){let i=Math.min($l[$l.length-1],Math.max($l[0],t*1.6)),a=$l.find(e=>e>=i),o=2*a/r,{dir:s,x:c,y:l}=au(n),u=nu(e,c),d=nu(e,l),f=Math.round(u/o)*o-u,p=Math.round(d/o)*o-d,m=[e[0]+c[0]*f+l[0]*p,e[1]+c[1]*f+l[1]*p,e[2]+c[2]*f+l[2]*p],h=Math.max(Math.asin(Math.min(1,Math.max(-1,s[1]))),10*Math.PI/180),g=a*1.2+150,_=g+a/Math.tan(h)+200;return{half:a,texel:o,target:m,position:[m[0]+s[0]*g,m[1]+s[1]*g,m[2]+s[2]*g],near:1,far:_,bias:-(.02+o*.25)/_,normalBias:Math.min(.3,Math.max(.03,o*.8))}}function su(e){let t=new ie(e,e,{format:Ne,type:De}),n=new z(e,e,x);return n.name=`sun.shadowMap`,n.format=W,n.compareFunction=515,n.minFilter=Je,n.magFilter=Je,t.depthTexture=n,t}function cu(e,t,n){let r=q,i=r[e];if(i.includes(n))return;let a=i.replace(t,n);if(a===i)throw Error(`lighting.ts: three's ${e} chunk has changed`);r[e]=a}cu(`lights_fragment_begin`,`directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]`,`directLight.color *= ( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow( directionalShadowMap[ i ]`),cu(`shadowmap_pars_fragment`,/shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( 0, 5, phi \)[\s\S]*?\) \* 0\.2;/,`shadow = ( ${Array.from({length:3},(e,t)=>`texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( ${t}, 3, phi ) * radius, shadowCoord.z ) )`).join(` + `)} ) * ${(1/3).toFixed(8)};`);function lu(e,t){t.castShadow=!0,t.shadow.mapSize.set(Ql,Ql),t.shadow.radius=1.6,t.shadow.autoUpdate=!1,t.shadow.needsUpdate=!0,t.shadow.map=su(Ql),e.add(t.target);let n=t.shadow.camera,r=[],i=[0,1].map(()=>({box:new v,meshes:[]})),a=[],o=new WeakSet,s=``,c=0,l=0;return{tag:()=>{let t=!1;return e.traverse(e=>{if(o.has(e))return;o.add(e);let n=e;if(!n.isMesh)return;let s=ql(e);if(s.some(e=>e.isMeshLambertMaterial||e.isMeshPhongMaterial)&&!s.some(e=>e.transparent)&&(n.receiveShadow=!0),eu.has(n.name)){n.castShadow=!0;let e=es(n);for(let t of e?[e.day,e.night].flat():s)t.shadowSide=2;r.push(n);let o=i[tu.get(n.name)??-1];o?(n.updateWorldMatrix(!0,!1),o.box.expandByObject(n),o.meshes.push(n)):n.name===`city-trees`&&a.push(n),t=!0}}),t},casters:()=>r,update(e,o,u){let d=ou([o.x,o.y,o.z],e.position.distanceTo(o),u),f=!1;for(let{box:t,meshes:n}of i){let r=t.distanceToPoint(e.position)<10;for(let e of n)e.castShadow=r;f||=r}for(let e of a)e.castShadow=!f;let p=``;for(let e of r)p+=e.visible&&e.castShadow?`1`:`0`;let{x:m,y:h}=au(u),g=`${Math.round(nu(d.target,m)/d.texel)},${Math.round(nu(d.target,h)/d.texel)}`,_=`${d.half}|${g}|${u.map(e=>e.toFixed(4)).join(`,`)}|${p}|${r.length}`;return t.target.position.set(...d.target),t.position.set(...d.position),t.target.updateMatrixWorld(),(d.half!==c||d.far!==l)&&(c=d.half,l=d.far,n.left=-c,n.right=c,n.top=c,n.bottom=-c,n.near=d.near,n.far=d.far,n.updateProjectionMatrix()),t.shadow.bias=d.bias,t.shadow.normalBias=d.normalBias,_!==s&&(s=_,t.shadow.needsUpdate=!0,!0)},dispose(){e.remove(t.target),t.castShadow=!1,t.shadow.map?.dispose()}}}var uu={ambient:[.2,.36,.6],direct:.15},du=[...uu.ambient,uu.direct],fu=[0,0,0,0],pu=`
vec4 roofShade( vec3 p, vec4 loss ) {
float under = coverGroundAt( p );
return vec4( 1.0 ) - loss * under;
}
`,mu={level:1.5,cloud:.5,tint:[1,.94,.84],down:.5,pale:.6};function hu(e,t,n=new O){let r=mu.level*e*(1-mu.cloud*t)/uu.ambient[2];return n.set(mu.tint[0]*r,mu.tint[1]*r,mu.tint[2]*r)}var gu={fill:.25},_u={gain:2.4,vertical:[.5,.9]},vu={ends:[1.3,1.5]},yu={bounce:1.6,wall:.8,reach:[2,6],height:[3,6],crown:.22,band:[0,.38],up:[.5,.9]},bu=`NO_SHED_LIGHT`,xu=`if ( uShedDiffuse > 0.0 ) {
    vec3 shedP = cameraPosition - vViewPosition * mat3( viewMatrix );
    vec3 shedQ = ( uShedFrame * vec4( shedP, 1.0 ) ).xyz;
    float shedR = 0.25 * ( uShedSize.y - uShedSize.x );
    float shedOff = abs( abs( shedQ.x - 0.5 * ( uShedSize.x + uShedSize.y ) ) - shedR );
    float shedNear = ( 1.0 - smoothstep( ${yu.reach[0].toFixed(2)}, ${yu.reach[1].toFixed(2)}, shedR - shedOff ) ) * ( 1.0 - smoothstep( ${yu.height[0].toFixed(2)}, ${yu.height[1].toFixed(2)}, shedQ.y ) );
    float shedUp = smoothstep( ${yu.up[0].toFixed(2)}, ${yu.up[1].toFixed(2)}, ( normal * mat3( viewMatrix ) ).y );
    shedOff = abs( abs( shedQ.x - 0.5 * ( uShedSize.x + uShedSize.y ) ) - shedR - ${(1/4).toFixed(4)} );
    shedR = shedR - ${(1/4).toFixed(4)};
    float shedCrown = ( 1.0 - smoothstep( ${yu.band[0].toFixed(2)}, ${yu.band[1].toFixed(2)}, shedOff / shedR ) ) * shedUp;
    float shedK = shedUnder( shedP );
    float shedC = shedK * ${yu.crown.toFixed(4)} * shedCrown;
    reflectedLight.directDiffuse *= 1.0 + shedC;
    reflectedLight.indirectDiffuse *= 1.0 + shedK * mix( ${yu.wall.toFixed(4)}, ${yu.bounce.toFixed(4)}, shedUp ) * shedNear + shedC;
  }`,Su=`if ( uShedDiffuse > 0.0 ) reflectedLight.directDiffuse *= 1.0 + ${(_u.gain-1).toFixed(4)} * shedUnder( cameraPosition - vViewPosition * mat3( viewMatrix ) ) * ( 1.0 - smoothstep( ${_u.vertical[0].toFixed(2)}, ${_u.vertical[1].toFixed(2)}, abs( ( normal * mat3( viewMatrix ) ).y ) ) );`,Cu=`
float shedInside( vec3 p ) {
if ( uShedSize.w <= 0.0 ) return 0.0;
vec3 q = ( uShedFrame * vec4( p, 1.0 ) ).xyz;
float e = min( min( q.x - uShedSize.x, uShedSize.y - q.x ), min( -q.z, uShedSize.w + q.z ) );
return smoothstep( -0.05, 0.0, e ) * ( 1.0 - smoothstep( uShedSize.z - 0.1, uShedSize.z, q.y ) );
}
float shedUnder( vec3 p ) {
vec3 q = ( uShedFrame * vec4( p, 1.0 ) ).xyz;
return shedInside( p ) * smoothstep( ${vu.ends[0].toFixed(2)}, ${vu.ends[1].toFixed(2)}, min( -q.z, uShedSize.w + q.z ) );
}
`,wu={uRoofShade:{value:new qe(...du)},uInteriorFill:{value:new O(0,0,0)},uShedDiffuse:{value:0},uShedFrame:{value:new _},uShedSize:{value:new qe(0,0,0,0)}},Tu={uCrownBelow:{value:0}};function Eu(e,t,n,r,i){wu.uShedFrame.value.copy(e.matrixWorld).invert(),wu.uShedSize.value.set(t,n,r,i)}var Du={pane:3,bar:.6,bars:[.1,.05],tint:[.97,.99,1],amount:.85,full:.35},Ou=`
float crownPane( vec2 uv, vec2 fw ) {
vec2 hw = vec2( ${Du.bars.map(e=>e.toFixed(3)).join(`, `)} );
vec2 d = abs( fract( uv + 0.5 ) - 0.5 );
vec2 f = max( fw, vec2( 0.0001 ) );
vec2 k = mix( smoothstep( hw - f, hw + f, d ), vec2( 1.0 ) - 2.0 * hw, smoothstep( hw, 4.0 * hw, f ) );
return k.x * k.y;
}
vec3 crownBelow( vec3 c, float w, float pane ) {
float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
return mix( c, vec3( ${Du.tint.map(e=>e.toFixed(2)).join(`, `)} ) * ( l * mix( ${Du.bar.toFixed(2)}, ${Du.pane.toFixed(2)}, pane ) ), w );
}
`;function ku(e){let t=e.onBeforeCompile,n=e.customProgramCacheKey();e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.uniforms.uCrownBelow=Tu.uCrownBelow,n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform float uCrownBelow;\n${Ou}`).replace(`#include <opaque_fragment>`,`#ifdef USE_MAP\nfloat crownPaneK = crownPane( vMapUv, fwidth( vMapUv ) );\n#else\nfloat crownPaneK = 1.0 - 2.0 * ${Du.bars[0].toFixed(3)};\n#endif\nif ( uCrownBelow > 0.0 ) outgoingLight = crownBelow( outgoingLight, uCrownBelow * ${Du.amount.toFixed(2)} * smoothstep( 0.0, ${Du.full.toFixed(2)}, clamp( dot( normal, -viewMatrix[ 1 ].xyz ), 0.0, 1.0 ) ), crownPaneK );\n#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`${n}+crownBelow`,e.needsUpdate=!0}var Au={pane:.75,share:.9,paneLuma:.602,barLuma:.0667,max:.83,full:.35,sky:[.5,.56,.64],f0:.04,reflect:.35},ju=.85,Mu=`
vec3 crownAbove( vec3 c, float w, float texel, float ndv ) {
float bar = clamp( ( ${Au.paneLuma.toFixed(4)} - texel ) / ${(Au.paneLuma-Au.barLuma).toFixed(4)}, 0.0, 1.0 );
float f = ${Au.pane.toFixed(2)} * ( 1.0 - bar + ${Au.share.toFixed(2)} * bar ) / ( 1.0 - bar + ${(Au.barLuma/Au.paneLuma).toFixed(4)} * bar );
float fresnel = ${Au.f0.toFixed(2)} + ${(1-Au.f0).toFixed(2)} * pow( 1.0 - clamp( ndv, 0.0, 1.0 ), 5.0 );
vec3 lifted = mix( c * f, vec3( ${Au.sky.map(e=>e.toFixed(2)).join(`, `)} ), ${Au.reflect.toFixed(2)} * fresnel );
return min( mix( c, lifted, w ), max( c, vec3( ${Au.max.toFixed(2)} ) ) );
}
`;function Nu(e,t,n,r={value:0}){let i=e.onBeforeCompile,a=e.customProgramCacheKey();e.onBeforeCompile=(a,o)=>{i.call(e,a,o),a.uniforms.uCrownAbove=t,a.uniforms.uCrownAlpha=n,a.uniforms.uCrownTint=r,a.fragmentShader=a.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform float uCrownAbove;\nuniform float uCrownAlpha;\nuniform float uCrownTint;\n${Mu}${zu}`).replace(`#include <opaque_fragment>`,`${Pu}\n${Bu}\n#include <opaque_fragment>`)},e.customProgramCacheKey=()=>`${a}+crownAbove`,e.needsUpdate=!0}var Pu=`#ifdef USE_MAP\nfloat crownTexel = dot( sampledDiffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );\n#else\nfloat crownTexel = ${Au.paneLuma.toFixed(4)};\n#endif\nif ( uCrownAbove * uCrownBelow > 0.0 ) outgoingLight = crownAbove( outgoingLight, uCrownAbove * uCrownBelow * smoothstep( 0.0, ${Au.full.toFixed(2)}, clamp( dot( normal, viewMatrix[ 1 ].xyz ), 0.0, 1.0 ) ), crownTexel, dot( normal, normalize( vViewPosition ) ) );\nif ( uCrownAlpha * uCrownBelow > 0.0 ) diffuseColor.a = mix( max( diffuseColor.a, uCrownAlpha ), diffuseColor.a * ( 1.0 - uCrownAbove ), smoothstep( 0.0, ${Au.full.toFixed(2)}, clamp( dot( normal, -viewMatrix[ 1 ].xyz ), 0.0, 1.0 ) ) );`,Fu={alpha:.9,tint:11122370,weight:.7,bars:{pitch:1.2,width:.06,shade:.45},lightDay:.5},Iu=new R(Fu.tint),Lu=e=>`vec3( ${e.r.toFixed(4)}, ${e.g.toFixed(4)}, ${e.b.toFixed(4)} )`,Ru=(e,t,n)=>`
float ${e}Run( float x ) {
return floor( x / ${t.toFixed(4)} ) * ${n.toFixed(4)} + min( x - ${t.toFixed(4)} * floor( x / ${t.toFixed(4)} ), ${n.toFixed(4)} );
}
float ${e}( float s, float fw ) {
float h = 0.5 * max( fw, 0.00001 );
float cover = ( ${e}Run( s + h ) - ${e}Run( s - h ) ) / ( 2.0 * h );
return mix( cover, ${(n/t).toFixed(5)}, smoothstep( ${(t/8).toFixed(4)}, ${(t/2).toFixed(4)}, fw ) );
}
`,zu=Ru(`crownBar`,Fu.bars.pitch,Fu.bars.width)+`
vec3 crownOutsideTone( vec3 c, float k, float bar, float ndv, float light ) {
float fresnel = ${Au.f0.toFixed(2)} + ${(1-Au.f0).toFixed(2)} * pow( 1.0 - clamp( ndv, 0.0, 1.0 ), 5.0 );
vec3 t = mix( ${Lu(Iu)}, vec3( ${Au.sky.map(e=>e.toFixed(2)).join(`, `)} ), ${Au.reflect.toFixed(2)} * fresnel );
vec3 toned = mix( c, t * clamp( light, 0.0, 1.0 ), ${Fu.weight.toFixed(2)} ) * ( 1.0 - ${Fu.bars.shade.toFixed(2)} * bar );
return mix( c, toned, k );
}
`,Bu=`#ifdef USE_MAP\nfloat crownAlong = vMapUv.y * 1.8;\n#else\nfloat crownAlong = 0.0;\n#endif\nif ( uCrownTint * uCrownAbove * uCrownBelow > 0.0 ) outgoingLight = crownOutsideTone( outgoingLight, uCrownTint * uCrownAbove * uCrownBelow * smoothstep( 0.0, ${Au.full.toFixed(2)}, clamp( dot( normal, viewMatrix[ 1 ].xyz ), 0.0, 1.0 ) ), crownBar( crownAlong, fwidth( crownAlong ) ), dot( normal, normalize( vViewPosition ) ), dot( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3( 0.2126, 0.7152, 0.0722 ) ) / max( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.001 ) / ${Fu.lightDay.toFixed(2)} );`,Vu={color:6449523,pitch:.5,width:.03,shade:.35},Hu=Ru(`slateSeam`,Vu.pitch,Vu.width)+`
vec3 slateFlank( vec3 c, float k, float seam ) {
return mix( c, ${Lu(new R(Vu.color))} * ( 1.0 - ${Vu.shade.toFixed(2)} * seam ), k );
}
`;function Uu(e,t){let n=e.onBeforeCompile,r=e.customProgramCacheKey();e.onBeforeCompile=(r,i)=>{n.call(e,r,i),r.uniforms.uSlateFlank=t,r.fragmentShader=r.fragmentShader.replace(`#include <common>`,`#include <common>\nuniform float uSlateFlank;\n${Hu}`).replace(`#include <map_fragment>`,`#include <map_fragment>
#ifdef USE_MAP
if ( uSlateFlank > 0.0 ) diffuseColor.rgb = slateFlank( diffuseColor.rgb, uSlateFlank, slateSeam( vMapUv.y, fwidth( vMapUv.y ) ) );
#endif`)},e.customProgramCacheKey=()=>`${r}+slateFlank`,e.needsUpdate=!0}function Wu(){let e=q.lights_fragment_begin,t=e.replace(/directLight\.color \*= (\( directLight\.visible && receiveShadow && dot\( geometryNormal, directLight\.direction \) > 0\.0 \) \? getShadow\( directionalShadowMap\[ i \][^;]*);/,`directLight.color *= mix( $1, 1.0, shedSoft );`);if(t===e)throw Error(`lighting.ts: three's lights_fragment_begin chunk has changed`);return`float shedSoft = uShedDiffuse > 0.0 ? uShedDiffuse * shedInside( cameraPosition - vViewPosition * mat3( viewMatrix ) ) : 0.0;\n${t}`}var Gu=`GLOW_BELOW`,Ku=`FOOT_SHADE`,qu=`FLOOD`,Ju=`MOTTLE`,Yu=new WeakSet,Xu=`if ( uHeadlampCount > 0 ) reflectedLight.directDiffuse += headlampsAt( cameraPosition - vViewPosition * mat3( viewMatrix ), inverseTransformDirection( normal, viewMatrix ) ) * material.diffuseColor;`;function Zu(e){if(Yu.has(e))return;Yu.add(e);let t=e.onBeforeCompile,n=e.customProgramCacheKey();e.onBeforeCompile=(n,r)=>{t.call(e,n,r),Object.assign(n.uniforms,Xc,wu,Ml);let i=e.defines?.[qu]!==void 0,a=n.uniforms.uWinNight!==void 0;i&&(n.uniforms.uWinNight=Xo);let o=n.fragmentShader;o.includes(`float coverGroundAt`)||(o=o.replace(`#include <common>`,`#include <common>\n${Gc}`)),i&&!a&&(o=o.replace(`#include <common>`,`#include <common>
uniform float uWinNight;`)),o.includes(`vec3 headlampOne(`)||(o=o.replace(`#include <common>`,`#include <common>\n${Ll}`)),o=o.replace(`#include <lights_lambert_pars_fragment>`,`#include <lights_lambert_pars_fragment>\nuniform vec4 uRoofShade;\nuniform vec3 uInteriorFill;\nuniform float uShedDiffuse;\nuniform mat4 uShedFrame;\nuniform vec4 uShedSize;\n${pu}${Cu}`).replace(`#include <lights_fragment_begin>`,Wu()).replace(`#include <color_fragment>`,`#include <color_fragment>
#ifdef ${Ju}
  vec2 slab = vMapUv * 2.0;
  diffuseColor.rgb *= mix( 0.8 + 0.4 * fract( sin( dot( floor( slab ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ), 1.0, smoothstep( 0.125, 0.5, length( fwidth( slab ) ) ) );
#endif`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
{
  vec4 roofK = roofShade( cameraPosition - vViewPosition * mat3( viewMatrix ), uRoofShade );
  float looksDown = max( -dot( normal, viewMatrix[ 1 ].xyz ), 0.0 );
  reflectedLight.indirectDiffuse *= roofK.rgb;
  reflectedLight.directDiffuse *= roofK.a;
#ifndef ${bu}
  ${Su}
  ${xu}
#endif
#ifdef ${Ku}
  float h = max( vMapUv.y, 0.0 );
  float foot = 1.0 - ${Ku} * exp( -0.3 * h ) - 0.40 * exp( -2.5 * h );
  reflectedLight.directDiffuse *= foot;
  reflectedLight.indirectDiffuse *= foot;
#endif
  if ( roofK.b < 1.0 ) reflectedLight.indirectDiffuse += uInteriorFill * ( ( 1.0 - roofK.b ) * coverRoomAt( cameraPosition - vViewPosition * mat3( viewMatrix ) + 0.6 * inverseTransformDirection( normal, viewMatrix ) ) * ( 1.0 - ${mu.down.toFixed(2)} * looksDown ) * ( 1.0 - ${mu.pale.toFixed(2)} * material.diffuseColor.g * material.diffuseColor.g ) ) * material.diffuseColor * RECIPROCAL_PI;
#ifdef ${Gu}
  totalEmissiveRadiance *= 1.0 + ${30 .toFixed(1)} * looksDown;
#endif
#ifdef ${qu}
  totalEmissiveRadiance += diffuseColor.rgb * ${e.defines?.FLOOD_COLOUR??`vec3( 1.0, 0.82, 0.5 )`} * uWinNight * ${qu}.x * mix( ${qu}.z, 1.0, exp( -max( ( cameraPosition - vViewPosition * mat3( viewMatrix ) ).y - ${qu}.w, 0.0 ) / ${qu}.y ) );
#endif
}
${Xu}`),n.fragmentShader=o},e.customProgramCacheKey=()=>`${n}+roofShade`,e.needsUpdate=!0}export{to as $,io as A,Ds as B,zc as C,Os as D,tc as E,Fo as F,Ss as G,Js as H,Po as I,ao as J,qs as K,js as L,es as M,Cc as N,bs as O,_s as P,$o as Q,As as R,Xc as S,si as St,ec as T,vs as U,Us as V,Zo as W,No as X,Oc as Y,Xo as Z,Gc as _,hi as _t,Zu as a,$i as at,Vc as b,mi as bt,lu as c,Oi as ct,Jl as d,ki as dt,Fa as et,Eu as f,ji as ft,wl as g,ci as gt,jl as h,zi as ht,ku as i,Zi as it,ts as j,ys as k,Xl as l,Li as lt,Kl as m,Mi as mt,Fu as n,Na as nt,Uu as o,Ui as ot,Ul as p,Vi as pt,Ws as q,Nu as r,eo as rt,Zl as s,Ii as st,ju as t,_a as tt,Tu as u,Ti as ut,kc as v,bi as vt,Ks as w,Wc as x,q as xt,Zc as y,pi as yt,Cs as z};