import { Camera, SpotLight, Vector3 } from 'three'
import type { PbrFactory } from '../textures/pbrFactory'

// Integrate along the visible part of the eye ray in view space. Each surface is
// its own depth stop, so the light shaft cannot draw across Kerem's silhouette.
export class LampHaze {
  private foot = { value: new Vector3() }
  private origin = { value: new Vector3() }
  private direction = { value: new Vector3() }
  private level = { value: 0 }
  constructor(p: PbrFactory) {
    for (const material of p.materials()) {
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, {
          uFoot: this.foot,
          uOrigin: this.origin,
          uAxis: this.direction,
          uLight: this.level,
        })
        shader.fragmentShader =
          `
          uniform vec3 uOrigin, uAxis, uFoot;
          uniform float uLight;
        ` +
          shader.fragmentShader.replace(
            '#include <fog_fragment>',
            `
          #include <fog_fragment>
          vec3 offset=-vViewPosition-uFoot;
          float ao=exp(-dot(offset,offset)*6.8);
          gl_FragColor.rgb*=1.-.73*ao;
          if(uLight>0.0){
            float stepSize=min(length(vViewPosition),11.)/12.;
            vec3 ray=-normalize(vViewPosition);
            float beam=0.;
            for(int i=0;i<12;i++){
              vec3 v=ray*(float(i)+.5)*stepSize-uOrigin;
              float h=dot(v,uAxis);
              float falloff=1.-smoothstep(.5,6.6,h);
              float r2=max(.001,h*h*.27);
              float cone=1.-smoothstep(.0,r2,dot(v,v)-h*h);
              beam+=cone*falloff*smoothstep(.0,.75,h);
            }
            gl_FragColor.rgb+=vec3(1.,.85,.61)*beam*stepSize*uLight;
          }
        `,
          )
      }
    }
  }
  update(lamp: SpotLight, camera: Camera, feet: Vector3) {
    camera.updateMatrixWorld()
    this.foot.value.copy(feet).applyMatrix4(camera.matrixWorldInverse)
    lamp.getWorldPosition(this.origin.value).applyMatrix4(camera.matrixWorldInverse)
    lamp.target
      .getWorldPosition(this.direction.value)
      .applyMatrix4(camera.matrixWorldInverse)
      .sub(this.origin.value)
      .normalize()
    this.level.value = lamp.visible ? lamp.intensity * 0.00083 : 0
  }
}
