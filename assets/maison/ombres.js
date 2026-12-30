import * as T from 'three';

// Ombres de contact à partir de la profondeur orthographique, en mètres.
// Une seule passe par changement de vue. Rendu direct sur les machines sans WebGL 2.
export function ombres(renderer, scene, camera) {
  if (!renderer.capabilities.isWebGL2 || renderer.capabilities.maxSamples < 2)
    return () => renderer.render(scene, camera);
  const cible = new T.WebGLRenderTarget(1, 1, {
    samples: Math.min(4, renderer.capabilities.maxSamples),
    colorSpace: T.SRGBColorSpace,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const uniforms = {
    img: { value: cible.texture },
    prof: { value: cible.depthTexture },
    inverse: { value: new T.Vector2() },
    pas: { value: 1 },
    profondeur: { value: camera.far - camera.near },
    rayon: { value: 1 },
  };
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `
      varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
      fragmentShader: `
      varying vec2 coord;
      uniform sampler2D img,prof;
      uniform vec2 inverse;
      uniform float pas,profondeur,rayon;
      float z(vec2 d){return texture2D(prof,coord+inverse*d).x;}
      float pente(vec2 d,float ref){
        float a=ref-z(d),b=z(-d)-ref;
        return abs(a)<abs(b)?a:b;
      }
      void main(){
        vec4 c=texture2D(img,coord);
        float centre=z(vec2(0.));
        if(centre<.99999 && c.a>.6){
          vec3 n=normalize(vec3(-profondeur*pente(vec2(1.,0.),centre),
                                -profondeur*pente(vec2(0.,1.),centre),pas));
          float tour=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          vec2 axe=vec2(cos(tour),sin(tour));
          float r=min(55.,rayon/pas);
          float occ=0.;
          for(int i=0;i<24;i++){
            float u=(float(i)+.5)/24.;
            vec2 d=floor(.5+axe*(1.+r*u*u));
            vec3 v=vec3(d*pas,(centre-z(d))*profondeur);
            float L=length(v);
            float a=max(0.,dot(v,n)/max(L,.0001)-.055);
            occ+=a*(1.-smoothstep(.0,rayon,L));
            axe=mat2(-.737369,.67549,-.67549,-.737369)*axe;
          }
          c.rgb*=exp(-occ*vec3(.132,.141,.15));
        }
        gl_FragColor=c;
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  const post = new T.Scene(),
    cameraQuad = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad.frustumCulled = false;
  post.add(quad);
  return (niveau) => {
    const w = renderer.domElement.width,
      h = renderer.domElement.height;
    cible.setSize(w, h);
    uniforms.inverse.value.set(1 / w, 1 / h);
    uniforms.pas.value = 1 / (camera.zoom * renderer.getPixelRatio());
    uniforms.rayon.value = niveau === 0 ? 1.7 : 0.72;
    renderer.setRenderTarget(cible);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(post, cameraQuad);
  };
}
