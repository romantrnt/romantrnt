//! Deterministic spring bodies, glyph mutations, and the rotating wire sculpture.
use std::cell::RefCell;
#[derive(Clone, Copy, Default)]
struct Body { x:f32, y:f32, vx:f32, vy:f32, turn:f32, hits:u32 }
struct Engine { bodies:[Body;5], loose:bool, clock:f32 }
thread_local! { static ENGINE:RefCell<Engine> = RefCell::new(Engine { bodies:[Body::default();5],loose:false,clock:0.0 }); }
#[no_mangle] pub extern "C" fn reset() { ENGINE.with(|e| *e.borrow_mut()=Engine{bodies:[Body::default();5],loose:false,clock:0.0}); }
#[no_mangle] pub extern "C" fn variant_count() -> u32 { 12 }
#[no_mangle] pub extern "C" fn impulse(i:u32) -> u32 { ENGINE.with(|e| {let mut e=e.borrow_mut();let b=&mut e.bodies[(i%5)as usize];b.hits=b.hits.wrapping_add(1);b.vx=if i%2==0 {140.0}else{-140.0};b.vy=-220.0;b.hits%variant_count()}) }
#[no_mangle] pub extern "C" fn gravity(loose:u32) { ENGINE.with(|e|{let mut e=e.borrow_mut(); e.loose=loose!=0;for (i,b) in e.bodies.iter_mut().enumerate(){b.vx=(i as f32-2.0)*75.0;b.vy=-180.0-i as f32*30.0;}}); }
#[no_mangle] pub extern "C" fn tick(dt:f32) { ENGINE.with(|e|{let mut e=e.borrow_mut();let dt=dt.clamp(0.0,0.032);e.clock+=dt;let t=e.clock;let loose=e.loose;for(i,b)in e.bodies.iter_mut().enumerate(){let tx=if loose{(t*0.7+i as f32).sin()*48.0}else{0.0};let ty=if loose{(t*0.9+i as f32*1.7).cos()*44.0}else{0.0};b.vx+=((tx-b.x)*if loose{8.0}else{30.0}-b.vx*6.0)*dt;b.vy+=((ty-b.y)*if loose{8.0}else{30.0}-b.vy*6.0)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.turn=b.x*0.25;}}); }
#[no_mangle] pub extern "C" fn body(i:u32,field:u32)->f32 {ENGINE.with(|e|{let e=e.borrow();let b=&e.bodies[(i%5)as usize];match field{0=>b.x,1=>b.y,2=>b.turn,_=>b.hits as f32}})}
#[no_mangle] pub extern "C" fn vertex(i:u32,axis:u32,angle:f32)->f32 {let phi=(1.0+5.0_f32.sqrt())/2.0;let vertices=[[-1.0,phi,0.0],[1.0,phi,0.0],[-1.0,-phi,0.0],[1.0,-phi,0.0],[0.0,-1.0,phi],[0.0,1.0,phi],[0.0,-1.0,-phi],[0.0,1.0,-phi],[phi,0.0,-1.0],[phi,0.0,1.0],[-phi,0.0,-1.0],[-phi,0.0,1.0]];let [x,y,z]=vertices[(i%12)as usize];let rx=x*angle.cos()+z*angle.sin();let rz=-x*angle.sin()+z*angle.cos();match axis{0=>rx,1=>y*(angle*0.63).cos()-rz*(angle*0.63).sin(),_=>y*(angle*0.63).sin()+rz*(angle*0.63).cos()}}
#[no_mangle] pub extern "C" fn version()->u32 { 0x524f4d }
