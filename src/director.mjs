import {formats} from './research.mjs';

const library = [
  {id:'ice-optics',title:'Light absorbed by ice',detail:'3D ice volume with a schematic comparison of red and blue absorption.'},
  {id:'ice', title:'Glacial ice macro', detail:'Full-screen synthetic documentary illustration with a slow camera push.'},
  {id:'earth', title:'Orbital approach', detail:'Textured Earth and atmosphere with a frame-driven camera.'},
  {id:'orbit', title:'Satellite orbit', detail:'Orbital paths, satellite models and an illustrative signal beam.'},
  {id:'map', title:'Night map', detail:'Animated schematic streets and route.'},
  {id:'timing', title:'Precision timing', detail:'Animated PCB traces and clock readout.'},
  {id:'final', title:'Orbital retreat', detail:'Earth pullback and atmospheric rim.'},
];
export {library};

function applyVisualOverrides(project, visuals) {
  if (visuals === undefined) return project;
  const kinds = new Set([...library.map(item=>item.id),'kinetic']);
  if (!Array.isArray(visuals) || visuals.length !== project.scenes.length || visuals.some(kind=>!kinds.has(kind))) {
    throw Error('Select an available visual for each scene.');
  }
  return {...project,scenes:project.scenes.map((scene,i)=>{
    if (scene.kind === visuals[i]) return scene;
    const space = ['earth','orbit','final'].includes(visuals[i]);
    return {...scene,kind:visuals[i],camera:space ? 'Orbital arc' : 'Graphic track',light:space ? 'Directional sunlight' : 'Display contrast'};
  })};
}

export function direct({topic, script, format, visuals, automatic}) {
  if (!formats[format] || typeof topic !== 'string' || !topic.trim() || topic.length > 110 ||
      typeof script !== 'string' || !script.trim() || script.length > 16000) {
    throw Error('Enter a topic and an approved English script.');
  }
  const scenes = [];
  const sentences = script.trim().match(/[^.!?]+[.!?]*/g) || [script];
  let buffer = [];
  const maxWords=automatic && format==='short' ? 9 : 19;
  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/).filter(Boolean);
    if (buffer.length && buffer.length + words.length > maxWords) {
      scenes.push(buffer.join(' '));
      buffer = [];
    }
    while (words.length > maxWords+4) scenes.push(words.splice(0,maxWords).join(' '));
    buffer.push(...words);
  }
  if (buffer.length) scenes.push(buffer.join(' '));
  return applyVisualOverrides({topic:topic.trim(),format,scenes:scenes.map((voice,i) => {
    const space = /\b(earth|planet|orbit|space|satellites?|gps|moon)\b/i.test(voice);
    const location = /\b(map|city|street|route|traffic|navigation)\b/i.test(voice);
    const glacier = /\b(glacier|glacial|ice)\b/i.test(voice) && /\b(ice|blue|bubble|light)\b/i.test(topic);
    const kind = glacier ? (/\b(absorb\w*|wavelengths?)\b/i.test(voice)?'ice-optics':'ice') : location ? 'map' : space ? (/orbit|satellite/i.test(voice) ? 'orbit' : 'earth') : 'kinetic';
    return {voice,kind,title:voice.replace(/[^\p{L}\p{N}\s'-]/gu,'').split(' ').slice(0,4).join(' ').toUpperCase(),
      label:i ? 'EXPLAINER' : 'INTRO',purpose:i ? 'Develop the story' : 'Establish the hook',
      camera:space ? 'Orbital arc' : 'Graphic track',light:space ? 'Directional sunlight' : 'Display contrast'};
  })},visuals);
}
