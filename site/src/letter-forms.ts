export const glyphs=[
 ['R','Я','ℜ','®','℞','ʀ','Ŕ','Ɍ','ℛ','Ʀ','ʁ','Ř'],
 ['O','◎','0','◉','Ø','Ω','⊙','∞','○','Θ','◌','ö'],
 ['M','Ⅿ','m','Ш','Ϻ','Ж','♜','ϻ','Μ','₥','Ṁ','Ӎ'],
 ['A','∆','Λ','Å','∀','Æ','Д','₳','Ɐ','α','∧','Ä'],
 ['N','И','n','Ñ','Ŋ','∩','⋂','₪','П','η','ℕ','Ɲ']
];

// Ink, highlight and extrusion: muted materials from the existing depot scene.
export const inks=[
 ['#b35342','#e0a594','#622a23'],['#4d76ac','#b9d4e8','#233f6d'],
 ['#c9b47e','#eee2ba','#6c5b36'],['#819c87','#c4d7c4','#3e5946'],
 ['#a16a81','#e2bdc9','#59394d'],['#b86c3c','#edcaa4','#6c3d23'],
 ['#80a7ad','#d0e7e4','#3b626c'],['#d4d3c8','#faf9ed','#73776d'],
 ['#8780a7','#d6cdea','#4a416a'],['#a4ad65','#e6e8b6','#5a6538'],
 ['#b98680','#ebcbc2','#714b49'],['#607c95','#c7d7e1','#344a62']
];

export function letterInk(letter:number,variant:number){
 const [ink,light,shadow]=inks[(letter+variant)%inks.length];
 return {'--ink':ink,'--ink-light':light,'--ink-shadow':shadow};
}
