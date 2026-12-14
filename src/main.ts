import {Stage} from './scene'
import {loadMap,height} from './map'
async function main(){
 await loadMap()
 const stage=new Stage()
 stage.configure(1,1)
 stage.camera.position.set(0,height(0,0)+4,0);stage.camera.lookAt(-12,height(0,0)+1,-5)
 stage.world.update(0,0,1,false,true)
 stage.draw(0,0,0)
 document.querySelector('#load')?.remove()
}
main()
