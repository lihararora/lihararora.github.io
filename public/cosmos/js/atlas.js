// Separate overlapping galaxies at the default viewing angle. The members of each
// galaxy retain their relative 3D positions. Project a new centre through the camera.
const homes = {
  bhakti:      [-.276, .205, -.264, .213, -68],
  vaishnava:   [-.038, .256,  .016, .274,  45],
  ramayana:    [ .233, .215,  .274, .169,-122],
  shakta:      [-.338,-.057, -.290,-.005, 108],
  shaiva:      [-.050, .028,  .004, .061, 110],
  vedic:       [ .345, .006,  .290,-.063, -87],
  tirtha:      [-.193,-.243, -.259,-.242, -46],
  mahabharata: [ .091,-.184,  .024,-.153,  60],
  darshana:    [ .312,-.248,  .243,-.251,  26],
};
export const tilt = .84;
export function atlasLayout(layout, nodes, aspect) {
  const slim = aspect < .98;
  const distance = Math.max(970, 720/aspect);
  const height = 2*distance*Math.tan(55*Math.PI/360);
  const width = Math.min(height*aspect,1850);
  const scale = Math.min(1, width/1250);
  const groups = {}, positions = layout.positions.slice();
  for(const [id, group] of Object.entries(layout.groups)){
    if(!homes[id]) { groups[id]=group; continue; }
    const [x,y,px,py,depth] = homes[id];
    const k = 1-depth/distance;
    const u = width*k*(slim?px:x);
    const v = height*k*(slim?py:y);
    const c = [u, v*Math.cos(tilt)+depth*Math.sin(tilt), depth*Math.cos(tilt)-v*Math.sin(tilt)];
    groups[id] = {...group,c,r:group.r*scale};
  }
  nodes.forEach((node,i)=>{
    const id=node.galaxy;
    if(!groups[id]) return;
    for(let j=0;j<3;j++) positions[3*i+j]=groups[id].c[j]+scale*(layout.positions[3*i+j]-layout.groups[id].c[j]);
  });
  return {...layout,groups,positions,distance};
}
