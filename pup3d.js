// Biscuit the corgi as a small 3D toy, for the chase on the map (chase.js). About 2.9 units tall with his hat, feet at zero, facing the camera.
// marr.js lends its own tools: node (an empty joint), orb (a stretched ball) and bake (one mesh per color in each moving part).
// He is built in small helpings, one per call of more(), so that no single frame has to wait for him.
window.makePup3d = ({ node, orb, bake, scene }) => {
  const C = { coat: '#ee9a45', cream: '#fff6e4', pink: '#f6b8a8', ink: '#2b1637', gum: '#7c2430', tongue: '#ef7f79', teal: '#1f7a78', gold: '#ffce1f', hat: '#6a5284', brim: '#3b2a4a', red: '#e8382f' }, both = f => [-1, 1].forEach(f);
  const root = node(0, 0, 0), body = node(0, 0, 0, root), head = node(0, 1.95, 1.25, body), jaw = node(0, -.3, .42, head), hat = node(0, .72, -.02, head), tail = node(0, 1.45, -1.72, body), paws = [];
  const todo = [
    () => { orb(C.coat, 0, 1.12, -.35, .74, .68, 1.5, body); orb(C.cream, 0, .95, -.3, .62, .62, 1.42, body); orb(C.cream, 0, 1.12, .8, .7, .78, .62, body); orb(C.coat, 0, 1.2, -1.15, .8, .74, .72, body); },
    () => { both(k => orb(C.cream, k * .33, 1.02, -1.55, .42, .55, .4, body)); orb(C.teal, 0, 1.52, 1.02, .62, .2, .52, body); orb(C.gold, 0, 1.28, 1.5, .16, .18, .1, body); },
    () => bake(body, true),
    () => { orb(C.cream, 0, 0, -.05, .24, .26, .2, tail); orb(C.coat, 0, -.06, .08, .22, .22, .2, tail); bake(tail); },
    () => { orb(C.coat, 0, .12, 0, .86, .74, .68, head); both(k => orb(C.cream, k * .42, -.18, .16, .5, .38, .5, head)); orb(C.cream, 0, -.1, .5, .42, .3, .46, head); orb(C.cream, 0, .34, .3, .17, .5, .42, head); orb(C.ink, 0, .06, .95, .19, .14, .12, head); },
    () => both(k => { orb('#ffffff', k * .37, .26, .58, .2, .22, .1, head); orb(C.ink, k * .35, .25, .66, .12, .14, .06, head); orb(C.coat, k * .62, .95, -.05, .32, .66, .14, head).rotation.z = orb(C.pink, k * .62, .92, .06, .2, .48, .08, head).rotation.z = -k * .3; }),
    () => bake(head, true),
    () => { orb(C.gum, 0, .02, .12, .28, .2, .34, jaw); orb(C.cream, 0, -.1, .1, .32, .13, .4, jaw); orb(C.tongue, 0, .02, .34, .16, .07, .32, jaw); bake(jaw); },
    () => { orb(C.brim, 0, 0, 0, .56, .07, .5, hat); orb(C.gold, 0, .1, 0, .36, .14, .33, hat); orb(C.hat, 0, .24, 0, .35, .24, .32, hat); orb(C.red, .3, .34, .02, .07, .28, .05, hat).rotation.z = -.4; bake(hat); },
    ...[[-.4, .85], [.4, .85], [-.42, -1.2], [.42, -1.2]].map(([x, z]) => () => { const g = node(x, .72, z, root); orb(C.cream, 0, -.3, 0, .24, .44, .26, g); orb(C.cream, 0, -.6, .1, .25, .14, .32, g); paws.push(bake(g)); }),
    () => { root.visible = false; scene.add(root); },
  ];
  return {
    root, more() { if (todo.length) todo.shift()(); return !todo.length; },
    // how he looks: x, z, face (which way), size, run (0 to 1), hop (how high he is), open (the mouth), lift (how high the hat flies), t (his own clock, in seconds)
    pose({ x, z, face, size, run, hop, open, lift, t }) {
      const b = t * 17, bob = Math.abs(Math.sin(b)) * run;
      root.position.set(x, (bob * .34 + hop) * size, z); root.rotation.set(-Math.cos(b * 2) * .1 * run, face, 0); root.scale.setScalar(size);
      body.scale.z = 1 + Math.sin(b * 2) * .05 * run; head.rotation.x = -.12 * open - .1 * run; jaw.rotation.x = .1 + open * .42; hat.position.y = .72 + lift + bob * .1; hat.rotation.z = lift * .35; tail.rotation.y = Math.sin(t * 24) * .6;
      for (let i = 0; i < 4; i++) paws[i].rotation.x = Math.sin(b + (i > 1 ? Math.PI * .8 : 0) + i % 2 * .5) * 1.05 * run + (hop > .01 ? i > 1 ? -.6 : .6 : 0) * Math.min(1, hop * 2);
    },
  };
};
