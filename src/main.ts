import {mapConfig} from './mapConfig'
document.querySelector('#load')!.textContent += ' · '+mapConfig.radius[mapConfig.activeZone]/1000+' km'
