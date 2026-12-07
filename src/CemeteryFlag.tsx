import { useEffect, useRef, useState } from 'react';

// A still photograph with a localized travelling fabric wave; the cemetery stays fixed.
export default function CemeteryFlag() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const vertex = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(vertex, 'attribute vec2 p; varying vec2 uv; void main(){uv=(p+1.0)*0.5;gl_Position=vec4(p,0.0,1.0);}');
    gl.compileShader(vertex);
    const fragment = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(fragment, `precision mediump float;
      varying vec2 uv; uniform sampler2D photo; uniform float time;
      void main(){
        vec2 q=vec2(uv.x,1.0-uv.y);
        float anchored=smoothstep(.312,.47,q.x)*(1.0-smoothstep(.70,.75,q.x));
        float band=smoothstep(.065,.115,q.y)*(1.0-smoothstep(.445,.50,q.y));
        float area=anchored*band;
        float phase=(q.x-.312)*21.0-time*1.65;
        float wave=sin(phase)+.28*sin(phase*1.8+q.y*7.0-time*.35);
        q.y+=wave*.009*area;
        q.x+=cos(phase)*.0025*area;
        vec3 color=texture2D(photo,vec2(q.x,1.0-q.y)).rgb;
        gl_FragColor=vec4(color,1.0);
      }`);
    gl.compileShader(fragment);
    const program=gl.createProgram()!;
    gl.attachShader(program,vertex); gl.attachShader(program,fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) { gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment); return; }
    gl.useProgram(program);
    const buffer=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(program,'p'); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const timeLocation=gl.getUniformLocation(program,'time');
    let raf=0, disposed=false, visible=false, elapsed=0, previous=0;
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;}); observer.observe(canvas);
    const image=new Image();
    image.onload=()=>{
      if(disposed) return;
      canvas.width=900;canvas.height=600;gl.viewport(0,0,900,600);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
      const draw=(now:number)=>{
        raf=requestAnimationFrame(draw);
        if(now-previous<33) return;
        const delta=Math.min((now-previous)/1000,.05);previous=now;
        if(!visible || document.hidden || !canvas.closest('dialog')?.open) return;
        if(!motion.matches && !pausedRef.current) elapsed+=delta;
        gl.uniform1f(timeLocation,elapsed);gl.drawArrays(gl.TRIANGLES,0,6);canvas.style.opacity='1';
      };raf=requestAnimationFrame(draw);
    };
    image.src='./images/cemetery-russian-flag.webp';
    return ()=>{disposed=true;image.onload=null;cancelAnimationFrame(raf);observer.disconnect();gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);};
  }, []);
  return <figure className="cemetery-scene">
    <div className="cemetery-scene-media"><img src="./images/cemetery-russian-flag.webp" width="1200" height="800" alt="Российский флаг над памятниками и цветами на кладбище" /><canvas ref={canvasRef} aria-hidden="true" /></div>
    <button type="button" className="cemetery-motion-toggle" onClick={()=>setPaused(!paused)} aria-pressed={paused}>{paused ? 'Продолжить анимацию' : 'Приостановить анимацию'}</button>
  </figure>;
}
