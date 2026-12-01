document.addEventListener('DOMContentLoaded', () => {
  const carousel = document.querySelector('[data-certifications-carousel]');
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll('[data-certification-slide]'));
  const targets = Array.from(carousel.querySelectorAll('[data-certification-target]'));
  const status = carousel.querySelector('.certification-carousel__status');
  const previous = carousel.querySelector('[data-certification-previous]');
  const next = carousel.querySelector('[data-certification-next]');

  if (!slides.length || slides.length !== targets.length || !status || !previous || !next) return;

  let activeIndex = 0;

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== activeIndex;
    });

    targets.forEach((target, targetIndex) => {
      target.setAttribute('aria-pressed', String(targetIndex === activeIndex));
    });

    const heading = slides[activeIndex].querySelector('h3');
    status.textContent = `Grupo ${activeIndex + 1} de ${slides.length}: ${heading.textContent}`;
  }

  previous.addEventListener('click', () => showSlide(activeIndex - 1));
  next.addEventListener('click', () => showSlide(activeIndex + 1));
  targets.forEach((target, index) => {
    target.addEventListener('click', () => showSlide(index));
  });
});

document.addEventListener('DOMContentLoaded', () => {
  const showcase = document.querySelector('[data-values-showcase]');
  if (!showcase) return;

  const values = {
    calidad: {
      title: 'Calidad',
      description: 'Entregamos soluciones confiables, documentadas y alineadas con estándares técnicos y comerciales.'
    },
    experiencia: {
      title: 'Experiencia',
      description: 'Aplicamos conocimiento especializado para resolver proyectos críticos con criterio y seguimiento.'
    },
    creatividad: {
      title: 'Creatividad',
      description: 'Diseñamos respuestas prácticas e innovadoras adaptadas a la realidad de cada organización.'
    },
    eficiencia: {
      title: 'Eficiencia',
      description: 'Optimizamos recursos, tiempos y procesos para generar resultados medibles y sostenibles.'
    },
    honestidad: {
      title: 'Honestidad',
      description: 'Construimos confianza mediante transparencia, comunicación clara y compromisos responsables.'
    }
  };

  const nodes = Array.from(showcase.querySelectorAll('[data-value-target]'));
  const title = showcase.querySelector('[data-value-title]');
  const description = showcase.querySelector('[data-value-description]');
  const icon = showcase.querySelector('[data-value-detail-icon]');
  const detail = showcase.querySelector('.values-detail');
  const mobileViewport = window.matchMedia('(max-width: 560px)');

  function selectValue(node) {
    const value = values[node.dataset.valueTarget];
    if (!value) return;

    nodes.forEach((item) => {
      const active = item === node;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    title.textContent = value.title;
    description.textContent = value.description;
    icon.innerHTML = node.querySelector('.value-node__icon').innerHTML;
  }

  function selectValueAndReveal(node) {
    selectValue(node);
    if (!mobileViewport.matches || !detail) return;

    window.requestAnimationFrame(() => {
      detail.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
      });
    });
  }

  nodes.forEach((node) => node.addEventListener('click', () => selectValueAndReveal(node)));
  selectValue(nodes[0]);
});

document.addEventListener('DOMContentLoaded', () => {
  const visual = document.getElementById('banner-visual');
  if (!visual) return;

  const canvas = visual.querySelector('.banner-visual__network');
  const context = canvas?.getContext('2d');
  const emblem = visual.querySelector('#banner-emblem');
  const chips = Array.from(visual.querySelectorAll('[data-pillar]'));
  const parallaxLayers = Array.from(visual.querySelectorAll('[data-parallax-depth]'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, active: false };
  const network = { width: 0, height: 0, nodes: [], edges: [], dpr: 1 };
  let visible = true;
  let frameId = 0;
  let activePillar = null;
  let hoveredPillar = null;
  let focusedPillar = null;

  function makeNetwork() {
    if (!canvas || !context) return;
    const bounds = visual.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    network.width = bounds.width;
    network.height = bounds.height;
    network.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(network.width * network.dpr);
    canvas.height = Math.round(network.height * network.dpr);
    context.setTransform(network.dpr, 0, 0, network.dpr, 0, 0);

    const randomAt = (index) => {
      const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
      return value - Math.floor(value);
    };

    network.nodes = Array.from({ length: 42 }, (_, index) => ({
      x: network.width * (.08 + randomAt(index + 1) * .84),
      y: network.height * (.07 + randomAt(index + 97) * .86),
      phase: randomAt(index + 203) * Math.PI * 2
    }));

    const candidates = [];
    for (let first = 0; first < network.nodes.length; first += 1) {
      for (let second = first + 1; second < network.nodes.length; second += 1) {
        const dx = network.nodes[first].x - network.nodes[second].x;
        const dy = network.nodes[first].y - network.nodes[second].y;
        const distance = Math.hypot(dx, dy);
        if (distance < 128) candidates.push({ first, second, distance });
      }
    }

    candidates.sort((a, b) => a.distance - b.distance);
    const connections = new Array(network.nodes.length).fill(0);
    network.edges = [];
    candidates.forEach((edge) => {
      if (connections[edge.first] >= 4 || connections[edge.second] >= 4) return;
      connections[edge.first] += 1;
      connections[edge.second] += 1;
      network.edges.push({
        ...edge,
        phase: randomAt(edge.first * 43 + edge.second * 17)
      });
    });
  }

  function drawNetwork(time) {
    if (!canvas || !context || !network.width || !network.height) return;

    context.clearRect(0, 0, network.width, network.height);
    const offsetX = pointer.x * 7;
    const offsetY = pointer.y * 7;
    context.save();
    context.translate(offsetX, offsetY);

    network.edges.forEach((edge) => {
      const start = network.nodes[edge.first];
      const end = network.nodes[edge.second];
      const pulse = (time * .00022 + edge.phase) % 1;
      const x = start.x + (end.x - start.x) * pulse;
      const y = start.y + (end.y - start.y) * pulse;

      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.strokeStyle = 'rgba(8, 184, 183, 0.15)';
      context.lineWidth = 1;
      context.stroke();

      context.beginPath();
      context.arc(x, y, 2.2, 0, Math.PI * 2);
      context.fillStyle = 'rgba(8, 184, 183, 0.78)';
      context.shadowColor = '#08b8b7';
      context.shadowBlur = 9;
      context.fill();
      context.shadowBlur = 0;
    });

    network.nodes.forEach((node) => {
      const radius = 1.4 + (Math.sin(time * .0015 + node.phase) + 1) * .65;
      context.beginPath();
      context.arc(node.x, node.y, radius, 0, Math.PI * 2);
      context.fillStyle = 'rgba(8, 184, 183, 0.56)';
      context.shadowColor = '#08b8b7';
      context.shadowBlur = 7;
      context.fill();
      context.shadowBlur = 0;
    });

    if (pointer.active) {
      const pointerX = pointer.x * network.width;
      const pointerY = pointer.y * network.height;
      network.nodes.forEach((node) => {
        const distance = Math.hypot(node.x - pointerX, node.y - pointerY);
        if (distance > 138) return;
        context.beginPath();
        context.moveTo(node.x, node.y);
        context.lineTo(pointerX, pointerY);
        context.strokeStyle = `rgba(8, 184, 183, ${(1 - distance / 138) * .4})`;
        context.lineWidth = 1.15;
        context.stroke();
      });
    }

    context.restore();
  }

  function pulseTo(chip) {
    const pulse = visual.querySelector('.banner-visual__pulse');
    if (!pulse) return;
    const visualBounds = visual.getBoundingClientRect();
    const targetBounds = chip.getBoundingClientRect();
    const x = targetBounds.left + targetBounds.width / 2 - (visualBounds.left + visualBounds.width / 2);
    const y = targetBounds.top + targetBounds.height / 2 - (visualBounds.top + visualBounds.height / 2);

    visual.style.setProperty('--pulse-x', `${x}px`);
    visual.style.setProperty('--pulse-y', `${y}px`);
    visual.classList.remove('is-pulsing');
    void visual.offsetWidth;
    visual.classList.add('is-pulsing');
  }

  function updatePillars() {
    const highlighted = hoveredPillar || focusedPillar || activePillar;

    chips.forEach((chip) => {
      const id = chip.dataset.pillar;
      const selected = id === activePillar;
      const shown = id === highlighted;
      chip.classList.toggle('is-active', shown);
      chip.setAttribute('aria-pressed', String(selected));
      const tooltip = chip.querySelector('.pillar-chip__tooltip');
      if (tooltip) tooltip.hidden = !shown;
    });

    visual.querySelectorAll('[data-emblem-node]').forEach((node) => {
      node.classList.toggle('is-active', node.dataset.emblemNode === highlighted);
    });
  }

  function enterPillar(chip) {
    hoveredPillar = chip.dataset.pillar;
    updatePillars();
    pulseTo(chip);
  }

  chips.forEach((chip) => {
    chip.addEventListener('pointerenter', () => enterPillar(chip));
    chip.addEventListener('pointerleave', () => {
      hoveredPillar = null;
      updatePillars();
    });
    chip.addEventListener('focus', () => {
      focusedPillar = chip.dataset.pillar;
      updatePillars();
      pulseTo(chip);
    });
    chip.addEventListener('blur', () => {
      focusedPillar = null;
      updatePillars();
    });
    chip.addEventListener('click', () => {
      activePillar = activePillar === chip.dataset.pillar ? null : chip.dataset.pillar;
      updatePillars();
      pulseTo(chip);
    });
  });

  if (emblem) {
    const pulseEmblem = () => {
      emblem.classList.remove('is-pulsing');
      void emblem.offsetWidth;
      emblem.classList.add('is-pulsing');
    };

    emblem.addEventListener('click', pulseEmblem);
    emblem.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      pulseEmblem();
    });
  }

  if (!coarsePointer) {
    visual.addEventListener('pointermove', (event) => {
      const bounds = visual.getBoundingClientRect();
      pointer.targetX = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
      pointer.targetY = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
      pointer.active = true;
    });
    visual.addEventListener('pointerleave', () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
      pointer.active = false;
    });
  }

  function animate(time) {
    frameId = 0;
    pointer.x += (pointer.targetX - pointer.x) * .12;
    pointer.y += (pointer.targetY - pointer.y) * .12;

    parallaxLayers.forEach((layer) => {
      const depth = Number(layer.dataset.parallaxDepth) || 0;
      const x = pointer.x * depth * 12;
      const y = pointer.y * depth * 10;
      layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    drawNetwork(time);

    if (visible && !document.hidden && !reducedMotion) {
      frameId = window.requestAnimationFrame(animate);
    }
  }

  function startAnimation() {
    if (frameId || !visible || document.hidden) return;
    if (reducedMotion) {
      drawNetwork(0);
      return;
    }
    frameId = window.requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (!frameId) return;
    window.cancelAnimationFrame(frameId);
    frameId = 0;
  }

  makeNetwork();
  if (context) drawNetwork(0);

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(() => {
      makeNetwork();
      if (reducedMotion) drawNetwork(0);
    });
    resizeObserver.observe(visual);
  } else {
    window.addEventListener('resize', () => {
      makeNetwork();
      if (reducedMotion) drawNetwork(0);
    });
  }

  if ('IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) startAnimation();
      else stopAnimation();
    });
    visibilityObserver.observe(visual);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAnimation();
    else startAnimation();
  });

  startAnimation();
});

document.addEventListener('DOMContentLoaded', () => {
  const sections = Array.from(document.querySelectorAll('.section[data-network-background]'));
  if (!sections.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = sections.map((section, index) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'section-network-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    section.prepend(canvas);

    return {
      section,
      canvas,
      context: canvas.getContext('2d'),
      index,
      sparse: section.dataset.networkBackground === 'sparse',
      width: 0,
      height: 0,
      dpr: 1,
      top: 0,
      nodes: [],
      edges: [],
      particles: [],
      staticNodes: [],
      staticEdges: [],
      clearZones: [],
      lineColor: '',
      nodeColor: '',
      pointerX: 0,
      pointerY: 0,
      targetX: 0,
      targetY: 0,
      pointerActive: false,
      visible: false
    };
  }).filter((scene) => scene.context);

  if (!scenes.length) return;

  function isInsideZone(zone, x, y) {
    return x >= zone.x && x <= zone.x + zone.width &&
      y >= zone.y && y <= zone.y + zone.height;
  }

  function isInClearZone(scene, x, y) {
    return scene.clearZones.some((zone) => isInsideZone(zone, x, y));
  }

  function avoidClearZones(scene, x, y) {
    for (let attempt = 0; attempt < scene.clearZones.length + 1; attempt += 1) {
      const zone = scene.clearZones.find((item) =>
        x >= item.x && x <= item.x + item.width &&
        y >= item.y && y <= item.y + item.height
      );
      if (!zone) break;

      const candidates = [
        { x: zone.x - 12, y },
        { x: zone.x + zone.width + 12, y },
        { x, y: zone.y - 12 },
        { x, y: zone.y + zone.height + 12 }
      ].filter((point) =>
        point.x >= 0 && point.x <= scene.width &&
        point.y >= 0 && point.y <= scene.height
      );
      if (!candidates.length) break;
      candidates.sort((first, second) =>
        Math.hypot(first.x - x, first.y - y) - Math.hypot(second.x - x, second.y - y)
      );
      x = candidates[0].x;
      y = candidates[0].y;
    }

    return { x, y };
  }

  function makeParticle(scene) {
    let x = 0;
    let y = 0;
    const insetX = Math.min(14, scene.width * .05);
    const insetY = Math.min(14, scene.height * .05);
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const side = Math.floor(Math.random() * 4);
      const position = Math.random();
      x = side < 2
        ? (side === 0 ? insetX : scene.width - insetX)
        : insetX + position * (scene.width - insetX * 2);
      y = side >= 2
        ? (side === 2 ? insetY : scene.height - insetY)
        : insetY + position * (scene.height - insetY * 2);
      if (!scene.sparse || !isInClearZone(scene, x, y)) break;
    }

    if (scene.sparse) {
      const safePoint = avoidClearZones(scene, x, y);
      x = safePoint.x;
      y = safePoint.y;
    }

    return {
      x,
      y,
      speed: .14 + Math.random() * .18,
      radius: 1.4 + Math.random() * 1.1
    };
  }

  function makeStaticNode(scene) {
    let x = 0;
    let y = 0;
    const insetX = Math.min(20, scene.width * .05);
    const insetY = Math.min(20, scene.height * .05);
    for (let attempt = 0; attempt < 50; attempt += 1) {
      x = insetX + Math.random() * (scene.width - insetX * 2);
      y = insetY + Math.random() * (scene.height - insetY * 2);
      if (!isInClearZone(scene, x, y)) break;
    }

    const safePoint = avoidClearZones(scene, x, y);
    return {
      x: safePoint.x,
      y: safePoint.y,
      radius: 2.1 + Math.random() * .6,
      phase: Math.random() * Math.PI * 2,
      driftX: 2 + Math.random() * 3,
      driftY: 2 + Math.random() * 3
    };
  }

  function makeStaticEdges(scene) {
    const candidates = [];
    for (let first = 0; first < scene.staticNodes.length; first += 1) {
      for (let second = first + 1; second < scene.staticNodes.length; second += 1) {
        const start = scene.staticNodes[first];
        const end = scene.staticNodes[second];
        const distance = Math.hypot(start.x - end.x, start.y - end.y);
        if (distance > 260) continue;

        const steps = Math.ceil(distance / 8);
        const crossesContent = scene.clearZones.some((zone) => {
          for (let step = 1; step < steps; step += 1) {
            const progress = step / steps;
            const x = start.x + (end.x - start.x) * progress;
            const y = start.y + (end.y - start.y) * progress;
            if (isInsideZone(zone, x, y)) return true;
          }
          return false;
        });
        if (!crossesContent) candidates.push({ first, second, distance });
      }
    }

    candidates.sort((first, second) => first.distance - second.distance);
    const connections = new Array(scene.staticNodes.length).fill(0);
    scene.staticEdges = [];
    candidates.forEach((edge) => {
      if (connections[edge.first] >= 2 || connections[edge.second] >= 2) return;
      connections[edge.first] += 1;
      connections[edge.second] += 1;
      scene.staticEdges.push(edge);
    });
  }

  function makeNetwork(scene) {
    const bounds = scene.section.getBoundingClientRect();
    scene.width = scene.section.clientWidth;
    scene.height = scene.section.clientHeight;
    scene.top = bounds.top + window.scrollY;
    if (!scene.width || !scene.height) return;

    scene.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    scene.canvas.width = Math.round(scene.width * scene.dpr);
    scene.canvas.height = Math.round(scene.height * scene.dpr);
    scene.context.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);

    const sectionBounds = scene.section.getBoundingClientRect();
    scene.clearZones = scene.sparse
      ? Array.from(scene.section.querySelectorAll('.eyebrow, .about-copy, .about-metrics'), (element) => {
        const bounds = element.getBoundingClientRect();
        const padding = 52;
        const left = Math.max(0, bounds.left - sectionBounds.left - padding);
        const top = Math.max(0, bounds.top - sectionBounds.top - padding);
        const right = Math.min(scene.width, bounds.right - sectionBounds.left + padding);
        const bottom = Math.min(scene.height, bounds.bottom - sectionBounds.top + padding);
        return { x: left, y: top, width: right - left, height: bottom - top };
      })
      : [];

    const randomAt = (value) => {
      const result = Math.sin(value * 127.1 + (scene.index + 1) * 311.7) * 43758.5453;
      return result - Math.floor(result);
    };
    const nodeCount = scene.sparse
      ? 0
      : Math.max(18, Math.min(34, Math.round(scene.width * scene.height / 26000)));

    scene.nodes = Array.from({ length: nodeCount }, (_, index) => ({
      x: scene.width * (.04 + randomAt(index + 1) * .92),
      y: scene.height * (.04 + randomAt(index + 97) * .92),
      phase: randomAt(index + 203) * Math.PI * 2
    }));
    const particleCount = scene.sparse
      ? 7
      : Math.max(14, Math.min(26, Math.round(scene.width * scene.height / 50000)));
    scene.particles = Array.from({ length: particleCount }, () => makeParticle(scene));
    scene.staticNodes = scene.sparse
      ? Array.from({ length: 12 }, () => makeStaticNode(scene))
      : [];
    makeStaticEdges(scene);

    const candidates = [];
    for (let first = 0; first < scene.nodes.length; first += 1) {
      for (let second = first + 1; second < scene.nodes.length; second += 1) {
        const dx = scene.nodes[first].x - scene.nodes[second].x;
        const dy = scene.nodes[first].y - scene.nodes[second].y;
        const distance = Math.hypot(dx, dy);
        if (distance < 150) candidates.push({ first, second, distance });
      }
    }

    candidates.sort((a, b) => a.distance - b.distance);
    const connections = new Array(scene.nodes.length).fill(0);
    scene.edges = [];
    candidates.forEach((edge) => {
      if (connections[edge.first] >= 3 || connections[edge.second] >= 3) return;
      connections[edge.first] += 1;
      connections[edge.second] += 1;
      scene.edges.push({
        ...edge,
        phase: randomAt(edge.first * 43 + edge.second * 17)
      });
    });

    const styles = window.getComputedStyle(scene.section);
    scene.lineColor = styles.getPropertyValue('--section-network-line').trim();
    scene.nodeColor = styles.getPropertyValue('--section-network-node').trim();
  }

  function drawNetwork(scene, time = 0) {
    if (!scene.width || !scene.height) return;

    const context = scene.context;
    const isReduced = reducedMotion.matches;
    const scrollOffset = isReduced
      ? 0
      : Math.max(0, window.scrollY - scene.top) * .035;

    if (isReduced) {
      scene.pointerX = 0;
      scene.pointerY = 0;
    } else {
      scene.pointerX += (scene.targetX - scene.pointerX) * .055;
      scene.pointerY += (scene.targetY - scene.pointerY) * .055;
    }

    context.clearRect(0, 0, scene.width, scene.height);
    context.save();
    context.translate(scene.pointerX * 8, scene.pointerY * 6 - scrollOffset);

    scene.edges.forEach((edge) => {
      const start = scene.nodes[edge.first];
      const end = scene.nodes[edge.second];
      const pulse = isReduced ? edge.phase : (time * .00022 + edge.phase) % 1;
      const x = start.x + (end.x - start.x) * pulse;
      const y = start.y + (end.y - start.y) * pulse;

      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.strokeStyle = scene.lineColor;
      context.lineWidth = 1;
      context.stroke();

      if (!isReduced) {
        context.beginPath();
        context.arc(x, y, 2, 0, Math.PI * 2);
        context.fillStyle = scene.nodeColor;
        context.fill();
      }
    });

    scene.nodes.forEach((node) => {
      const movement = isReduced ? 0 : (Math.sin(time * .001 + node.phase) + 1) * .5;
      context.beginPath();
      context.arc(node.x, node.y, 1.2 + movement * .65, 0, Math.PI * 2);
      context.fillStyle = scene.nodeColor;
      context.fill();
    });

    let targetX = scene.pointerActive ? (scene.targetX + 1) * .5 * scene.width : scene.width * .5;
    let targetY = scene.pointerActive ? (scene.targetY + 1) * .5 * scene.height : scene.height * .5;
    if (scene.sparse) {
      const target = avoidClearZones(scene, targetX, targetY);
      targetX = target.x;
      targetY = target.y;
    }
    scene.particles.forEach((particle) => {
      if (!isReduced) {
        const dx = targetX - particle.x;
        const dy = targetY - particle.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 10) Object.assign(particle, makeParticle(scene));
        else {
          const speed = Math.min(.65, Math.max(particle.speed, distance * .001));
          particle.x += dx / distance * speed;
          particle.y += dy / distance * speed;
        }
      }
      if (scene.sparse && isInClearZone(scene, particle.x, particle.y)) {
        Object.assign(particle, makeParticle(scene));
      }

      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = scene.nodeColor;
      context.fill();
    });

    context.restore();

    const staticPositions = scene.staticNodes.map((node) => {
      if (isReduced) return node;

      const x = node.x + Math.sin(time * .00042 + node.phase) * node.driftX;
      const y = node.y + Math.cos(time * .00036 + node.phase) * node.driftY;
      return scene.sparse && isInClearZone(scene, x, y) ? node : { ...node, x, y };
    });

    context.save();
    context.translate(scene.pointerX * 8, scene.pointerY * 6 - scrollOffset);
    scene.staticEdges.forEach((edge) => {
      const start = staticPositions[edge.first];
      const end = staticPositions[edge.second];
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.strokeStyle = scene.lineColor;
      context.lineWidth = 1;
      context.stroke();

      if (!isReduced) {
        const pulse = (time * .00018 + edge.distance * .001) % 1;
        context.beginPath();
        context.arc(
          start.x + (end.x - start.x) * pulse,
          start.y + (end.y - start.y) * pulse,
          1.8,
          0,
          Math.PI * 2
        );
        context.fillStyle = scene.nodeColor;
        context.fill();
      }
    });

    staticPositions.forEach((node) => {
      const pulse = isReduced ? 0 : (Math.sin(time * .0009 + node.phase) + 1) * .35;
      context.beginPath();
      context.arc(node.x, node.y, node.radius + pulse, 0, Math.PI * 2);
      context.fillStyle = scene.nodeColor;
      context.fill();
    });
    context.restore();
  }

  scenes.forEach((scene) => {
    scene.section.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return;
      const bounds = scene.section.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      scene.targetX = (x - .5) * 2;
      scene.targetY = (y - .5) * 2;
      scene.pointerActive = true;
    });
    scene.section.addEventListener('pointerleave', () => {
      scene.targetX = 0;
      scene.targetY = 0;
      scene.pointerActive = false;
    });
    scene.section.addEventListener('pointercancel', () => {
      scene.targetX = 0;
      scene.targetY = 0;
      scene.pointerActive = false;
    });
  });

  let animationFrame = 0;

  function stopAnimation() {
    if (!animationFrame) return;
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }

  function animate(time) {
    animationFrame = 0;
    if (document.hidden || reducedMotion.matches) return;

    scenes.forEach((scene) => {
      if (scene.visible) drawNetwork(scene, time);
    });

    if (scenes.some((scene) => scene.visible)) {
      animationFrame = window.requestAnimationFrame(animate);
    }
  }

  function startAnimation() {
    if (reducedMotion.matches) {
      stopAnimation();
      scenes.forEach((scene) => drawNetwork(scene));
      return;
    }
    if (!animationFrame && !document.hidden && scenes.some((scene) => scene.visible)) {
      animationFrame = window.requestAnimationFrame(animate);
    }
  }

  scenes.forEach((scene) => {
    makeNetwork(scene);
    drawNetwork(scene);
  });

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        const scene = scenes.find((item) => item.section === entry.target);
        if (!scene) return;
        makeNetwork(scene);
        drawNetwork(scene);
      });
      startAnimation();
    });
    scenes.forEach((scene) => resizeObserver.observe(scene.section));
  } else {
    window.addEventListener('resize', () => {
      scenes.forEach((scene) => {
        makeNetwork(scene);
        drawNetwork(scene);
      });
      startAnimation();
    });
  }

  if ('IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const scene = scenes.find((item) => item.section === entry.target);
        if (scene) scene.visible = entry.isIntersecting;
      });
      if (scenes.some((scene) => scene.visible)) startAnimation();
      else stopAnimation();
    }, { rootMargin: '100px 0px' });
    scenes.forEach((scene) => visibilityObserver.observe(scene.section));
  } else {
    scenes.forEach((scene) => {
      scene.visible = true;
    });
    startAnimation();
  }

  if ('MutationObserver' in window) {
    const themeObserver = new MutationObserver(() => {
      scenes.forEach((scene) => {
        const styles = window.getComputedStyle(scene.section);
        scene.lineColor = styles.getPropertyValue('--section-network-line').trim();
        scene.nodeColor = styles.getPropertyValue('--section-network-node').trim();
        drawNetwork(scene);
      });
    });
    themeObserver.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAnimation();
    else startAnimation();
  });

  const handleMotionPreferenceChange = () => startAnimation();
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', handleMotionPreferenceChange);
  else reducedMotion.addListener(handleMotionPreferenceChange);

  startAnimation();
});
