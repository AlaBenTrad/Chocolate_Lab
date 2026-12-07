// Poids, balance, saisie (souris / tactile / manettes VR)
const BL = window.BalanceLogic, C = window.CFG;

AFRAME.registerComponent('weight', {
  schema: { mass: { type: 'int' }, spawner: { default: false } },
  init() {
    const m = this.data.mass, [r, h] = C.SIZE[m], el = this.el;
    el.h = h;
    el.classList.add('grabbable');
    el.setAttribute('geometry', { primitive: 'cylinder', radius: r, height: h });
    el.setAttribute('material', { color: C.COLORS[m], roughness: 0.4 });
    const label = m >= 1000 ? '1 kg' : m + ' g';
    const top = document.createElement('a-text');
    top.setAttribute('value', label); top.setAttribute('align', 'center'); top.setAttribute('color', '#3b1d0e');
    top.setAttribute('width', r * 4.5); top.setAttribute('rotation', '-90 0 0'); top.setAttribute('position', `0 ${h / 2 + 0.002} 0`);
    el.appendChild(top);
    const front = document.createElement('a-text');
    front.setAttribute('value', label); front.setAttribute('align', 'center'); front.setAttribute('color', '#3b1d0e');
    front.setAttribute('width', r * 4.5); front.setAttribute('position', `0 0 ${r + 0.003}`);
    el.appendChild(front);
  }
});

AFRAME.registerSystem('lab', {
  init() {
    this.angle = 0; this.target = 0; this.held = null;
    this.rc = new THREE.Raycaster();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.3); // plan de glisser : y = 1,3 m
    this.el.addEventListener('loaded', () => this.setup());
  },
  setup() {
    const sc = this.el, canvas = sc.canvas;
    const ndc = (e) => { const b = canvas.getBoundingClientRect(); return new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); };
    this.ndc = ndc;
    const look = (on) => sc.querySelector('#cam').setAttribute('look-controls', 'enabled', on);
    canvas.addEventListener('pointerdown', (e) => {
      if (sc.is('vr-mode')) return;
      this.rc.setFromCamera(ndc(e), sc.camera);
      const objs = [...sc.querySelectorAll('.grabbable')].map((x) => x.object3D);
      const hit = this.rc.intersectObjects(objs, true)[0];
      if (!hit) return;
      let o = hit.object; while (o && !(o.el && o.el.classList.contains('grabbable'))) o = o.parent;
      this.held = this.pick(o.el);
      look(false); this.drag(e);
    });
    window.addEventListener('pointermove', (e) => this.held && this.drag(e));
    window.addEventListener('pointerup', () => {
      if (this.held) { this.drop(this.held); this.held = null; look(true); }
    });
  },
  drag(e) {
    this.rc.setFromCamera(this.ndc(e), this.el.camera);
    const p = new THREE.Vector3();
    if (this.rc.ray.intersectPlane(this.plane, p)) {
      p.x = Math.max(-2.5, Math.min(2.5, p.x)); p.z = Math.max(-2.6, Math.min(0, p.z));
      this.held.object3D.position.copy(p);
    }
  },
  // Prend un poids (en crée un nouveau depuis l'étagère)
  pick(el) {
    if (el.getAttribute('weight').spawner) {
      const n = document.createElement('a-entity');
      n.setAttribute('weight', { mass: el.getAttribute('weight').mass });
      n.setAttribute('position', el.object3D.position);
      n.dataset.pan = '';
      this.el.appendChild(n);
      return n;
    }
    const side = el.dataset.pan;
    el.dataset.pan = '';
    this.el.object3D.attach(el.object3D);
    el.object3D.rotation.set(0, 0, 0);
    if (side) { this.layout(side); this.update(); }
    return el;
  },
  grabVR(hand, el) {
    const w = this.pick(el.closest('.grabbable'));
    hand.object3D.attach(w.object3D); return w;
  },
  drop(el) {
    this.el.object3D.attach(el.object3D);
    const p = el.object3D.position, wp = new THREE.Vector3();
    let side = '';
    ['left', 'right'].forEach((s) => {
      this.el.querySelector('#pan-' + s).object3D.getWorldPosition(wp);
      if (Math.hypot(wp.x - p.x, wp.z - p.z) < C.SNAP_RADIUS) side = s;
    });
    if (side) {
      el.dataset.pan = side;
      this.el.querySelector('#pan-' + side).object3D.attach(el.object3D);
      this.layout(side);
    } else if (Math.abs(p.x) < 1.45 && p.z < -0.85 && p.z > -2.15) {
      p.y = 1 + el.h / 2; el.object3D.rotation.set(0, 0, 0); // pose sur la table
    } else {
      el.parentNode.removeChild(el); // tombé par terre : supprimé
    }
    this.update();
  },
  panWeights(side) { return [...this.el.querySelectorAll('[weight]')].filter((w) => w.dataset.pan === side); },
  layout(side) {
    this.panWeights(side).forEach((w, i) => {
      const s = BL.slot(i);
      w.object3D.rotation.set(0, 0, 0);
      w.object3D.position.set(s.x, 0.015 + w.h / 2 + s.layer, s.z);
    });
  },
  masses(side) { return this.panWeights(side).map((w) => w.getAttribute('weight').mass); },
  update() {
    const L = BL.total(this.masses('left')), R = BL.total(this.masses('right'));
    this.target = BL.tilt(L, R, C.TILT_PER_KG, C.MAX_TILT);
    this.el.querySelector('#txt-left').setAttribute('value', BL.format(L));
    this.el.querySelector('#txt-right').setAttribute('value', BL.format(R));
    this.el.emit('balance-changed', { left: L, right: R });
  },
  tick(t, dt) {
    const beam = this.el.querySelector('#beam'); if (!beam) return;
    this.angle += (this.target - this.angle) * Math.min(1, dt * 0.005);
    const rz = -this.angle * Math.PI / 180;
    beam.object3D.rotation.z = rz;
    this.el.querySelector('#pan-left').object3D.position.y = 1.75 - 0.7 * Math.sin(rz) - 0.5;
    this.el.querySelector('#pan-right').object3D.position.y = 1.75 + 0.7 * Math.sin(rz) - 0.5;
  }
});

// Manettes VR : gâchette ou grip pour attraper / relâcher
AFRAME.registerComponent('vr-grab', {
  init() {
    const sys = this.el.sceneEl.systems.lab; this.w = null;
    const down = () => {
      const hit = this.el.components.raycaster.intersectedEls[0];
      if (hit && !this.w) this.w = sys.grabVR(this.el, hit);
    };
    const up = () => { if (this.w) { sys.drop(this.w); this.w = null; } };
    ['triggerdown', 'gripdown'].forEach((n) => this.el.addEventListener(n, down));
    ['triggerup', 'gripup'].forEach((n) => this.el.addEventListener(n, up));
  }
});

// Étagère : un poids « source » par masse (copie créée à chaque saisie)
AFRAME.registerComponent('shelf', {
  init() {
    C.WEIGHTS.forEach((m, i) => {
      const e = document.createElement('a-entity');
      e.setAttribute('weight', { mass: m, spawner: true });
      e.setAttribute('position', `${-0.9 + i * 0.6} ${1 + C.SIZE[m][1] / 2} -1.05`);
      this.el.appendChild(e);
    });
  }
});
