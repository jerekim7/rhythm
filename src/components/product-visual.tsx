import Image from "next/image";

type Screenshot={src:string;width:number;height:number;alt:string;theme:"light"|"dark"};
// Populate only with reviewed, authentic screenshots of a synthetic-data workspace.
const screenshots:Screenshot[]=[];

export function ProductVisual(){
  const standard=screenshots.find(s=>s.theme==="light")??screenshots[0];
  if(!standard)return null;
  const dark=screenshots.find(s=>s.theme==="dark"&&s!==standard);
  return <figure className="landing-product" aria-label="Rhythm workspace preview">
    <div className={dark?"landing-shot landing-shot-light":"landing-shot"}><Image src={standard.src} width={standard.width} height={standard.height} alt={standard.alt} sizes="(max-width: 767px) 94vw, (max-width: 1240px) 94vw, 1160px"/></div>
    {dark&&<div className="landing-shot landing-shot-dark"><Image src={dark.src} width={dark.width} height={dark.height} alt={dark.alt} sizes="(max-width: 767px) 94vw, (max-width: 1240px) 94vw, 1160px"/></div>}
  </figure>;
}
