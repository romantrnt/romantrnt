import {AsciiSkeleton} from 'ascii-reveal';

// Wwatcher's real loader: ascii-reveal 0.3.0, variant=dither, a full-area block.
export function LoadingDither({label,reduced=false}:{label:string;reduced?:boolean}){
 return <div className="loading-dither" role="status" aria-label={label}>
  <AsciiSkeleton variant="dither" rows={48} width="100%" height="100%" animate={!reduced}/>
  <span className="loading-caption">{label}</span>
 </div>;
}
