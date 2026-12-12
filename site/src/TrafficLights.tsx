/** Only the dialog close light is actionable, as in the existing inspector. */
export function TrafficLights({onClose}:{onClose?:()=>void}){
 return <span className="traffic-lights">
  {onClose?<button className="mac-light mac-red" type="button" onClick={onClose} aria-label="Close project details"/>:<span className="mac-light mac-red" aria-hidden="true"/>}
  <span className="mac-light mac-yellow" aria-hidden="true"/>
  <span className="mac-light mac-green" aria-hidden="true"/>
 </span>
}
