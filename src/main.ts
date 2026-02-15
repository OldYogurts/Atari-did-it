import typescriptLogo from './typescript.svg'
import viteLogo from '/vite.svg'
import * as Sc from './schene.ts';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div>
  </div>
`
//window.addEventListener("keypress",(event) => {
//	console.log(event.keyCode);
//	return event.keyCode});
Sc.Play();
