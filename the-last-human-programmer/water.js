function atmosphere() {
  const surface = document.createElement('canvas')
  surface.width = 1280
  surface.height = 720
  const gl = surface.getContext('webgl2', {alpha:false, antialias:false})
  if (!gl) return null
  const program = gl.createProgram()
  function compile(stage, source) {
    const shader = gl.createShader(stage)
    gl.shaderSource(shader, '#version 300 es\n' + source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program, shader)
  }
  compile(gl.VERTEX_SHADER, `
  void main(){
    vec2 corner=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(corner*2.-1.,0.,1.);
  }`)
  compile(gl.FRAGMENT_SHADER, `
  precision highp float;
  uniform float time,phase,mode,seed,pan;
  out vec4 pixel;
  float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float field(vec2 p){
    vec2 cell=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),
               mix(hash(cell+vec2(0,1)),hash(cell+1.),f.x),f.y);
  }
  float cloud(vec2 p){
    float sum=0.;
    for(int layer=0;layer<6;layer++){
      sum+=field(p)*exp2(-float(layer)-1.);
      p=mat2(1.63,1.21,-1.21,1.63)*p+3.73;
    }
    return sum;
  }
  vec3 night(vec2 p){
    float fog=cloud(p*vec2(2.,3.)+vec2(time*.013,seed));
    float dust=cloud(vec2(p.x*4.,p.y*13.+p.x*5.-time*.04));
    float belt=exp(-abs(p.y+.36*p.x+.05-fog*.18)*5.);
    vec3 col=vec3(.007,.026,.045)+vec3(.08,.28,.36)*fog*fog;
    col+=belt*dust*dust*mix(vec3(.24,.46,.53),vec3(.76,.25,.09),smoothstep(-.3,.6,p.x));
    return col;
  }
  vec3 harbour(vec2 p){
    p.xy-=pan*vec2(.22,.055);
    float horizon=-.086;
    float depth=max(.0,horizon-p.y);
    float water=step(.00001,depth);
    float wave=field(vec2(p.x*34.,18./(.13+depth)-time*1.8))-.5;
    float swell=field(vec2(p.x*12.+time*.65,p.y*43.-time*.71))-.5;
    vec2 sky=vec2(p.x+water*(wave*.24+swell*.17),max(p.y,2.*horizon-p.y)+water*wave*.2);
    vec2 centre=vec2(.39-.14*phase,.17+.06*sin(seed));
    float dist=length(sky-centre);
    float clouds=cloud(sky*vec2(1.7,5.)+vec2(.017*time,seed));
    float haze=exp(-max(0.,sky.y-horizon)*4.3);
    vec3 amber=vec3(1.,.39,.15);
    vec3 col=mix(vec3(.015,.05,.10),vec3(.23,.47,.55),haze);
    col+=amber*(.85*haze+.53)*exp(-dist*3.4);
    float radius=mode==2.?.18:.102;
    col+=vec3(1.4,1.,.58)*(1.-smoothstep(radius-.002,radius,dist));
    col=mix(col,vec3(.035,.10,.15)+.26*amber*haze,smoothstep(.37,.76,clouds)*.84);
    col+=vec3(.95,.40,.22)*pow(clouds,4.)*haze;
    for(int layer=0;layer<4;layer++){
      float level=float(layer);
      float ridge=cloud(vec2((sky.x-.026*level*pan)*(2.+level*.4)+seed+.022*phase*level,level*1.71));
      float height=(ridge*.44-.063)*(.52+.61*abs(sky.x-.27))*(1.-.19*level);
      float foot=horizon+height-.021*level;
      col=mix(col,vec3(.027,.096,.145)*(.6+2.7*haze)*(1.-.23*level)+.17*amber*haze*(1.-level/3.),
        1.-smoothstep(foot,foot+.002,sky.y));
    }
    float town=hash(vec2(floor(sky.x*204.),seed));
    float shore=abs(sky.y-horizon-.014-.023*town);
    col+=vec3(1.,.63,.24)*step(.81,town)*exp(-shore*250.);
    if(water>.5){
      float path=abs(sky.x-centre.x);
      float ripple=field(vec2(p.x*97.,p.y*570.+time*2.));
      col=col*vec3(.38,.53,.69)*(.6+wave*.68+ripple*.42);
      col+=vec3(.07,.16,.21)*max(0.,wave+swell);
      col+=amber*(.32+2.5*smoothstep(.52,.77,ripple+wave*.48))*exp(-path*15.)*(.65+wave);
    }
    return col;
  }
  void main(){
    vec2 p=(gl_FragCoord.xy-vec2(640.,360.))/720.;
    vec3 col=mode>0.?harbour(p):night(p);
    float grain=hash(gl_FragCoord.xy+floor(time*15.));
    col*=1.-.59*dot(p,p);
    pixel=vec4(col+(grain-.5)*.032,1.);
  }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const uniforms = ['time','phase','mode','seed','pan'].map(name => gl.getUniformLocation(program,name))
  return (time,phase,mode,seed,pan=0) => {
    const values=[time,phase,mode,seed,pan]
    values.forEach((value,index) => gl.uniform1f(uniforms[index],value))
    gl.drawArrays(gl.TRIANGLES,0,3)
    return surface
  }
}
