const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#main-nav");

navToggle.addEventListener("click", () => {
  const isOpen = header.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    header.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
document.querySelector("#year").textContent = new Date().getFullYear();

const cursorGlow = document.querySelector(".cursor-glow");
window.addEventListener("pointermove", (event) => {
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
});

const radarCanvas = document.querySelector("#profile-radar");

if (radarCanvas && typeof radarCanvas.getContext === "function") {
  const context = radarCanvas.getContext("2d");
  const labels = [
    "Agentic CI/CD",
    "Playwright + TS",
    "Cypress Enterprise",
    "Kubernetes",
    "API + GraphQL",
    "Observability",
    "Air-gapped Security",
    "AI Prompt Scaffolds",
  ];
  const datasets = [
    { name: "Core 2017–20", data: [25, 40, 85, 30, 60, 45, 35, 10], color: "#f59e0b", fill: "rgba(245,158,11,.15)" },
    { name: "Cloud 2021–24", data: [60, 95, 95, 85, 90, 80, 85, 40], color: "#06b6d4", fill: "rgba(6,182,212,.20)" },
    { name: "Raxiom 2025–26", data: [98, 95, 95, 92, 95, 96, 92, 98], color: "#34d399", fill: "rgba(16,185,129,.30)" },
  ];
  let hoverPoint = null;

  const wrapLabel = (label, maxWidth, fontSize) => {
    context.font = `600 ${fontSize}px JetBrains Mono, monospace`;
    const words = label.split(" ");
    const lines = [];
    let line = "";
    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (context.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  };

  const drawRadar = () => {
    const rect = radarCanvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    radarCanvas.width = rect.width * ratio;
    radarCanvas.height = rect.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const width = rect.width;
    const height = rect.height;
    context.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2 - 8;
    const radius = Math.min(width * 0.34, height * 0.37);
    const count = labels.length;

    context.lineWidth = 1;
    context.strokeStyle = "rgba(57,255,20,.12)";
    for (let ring = 1; ring <= 4; ring += 1) {
      context.beginPath();
      for (let index = 0; index < count; index += 1) {
        const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
        const ringRadius = radius * (ring / 4);
        const x = centerX + Math.cos(angle) * ringRadius;
        const y = centerY + Math.sin(angle) * ringRadius;
        if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
      }
      context.closePath();
      context.stroke();
    }

    for (let index = 0; index < count; index += 1) {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
      context.beginPath();
      context.moveTo(centerX, centerY);
      context.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
      context.stroke();

      const labelRadius = radius + (width < 520 ? 38 : 48);
      const x = centerX + Math.cos(angle) * labelRadius;
      const y = centerY + Math.sin(angle) * labelRadius;
      const lines = wrapLabel(labels[index], width < 520 ? 88 : 110, width < 520 ? 8 : 9);
      context.fillStyle = "#c9f5c0";
      context.font = `600 ${width < 520 ? 8 : 9}px JetBrains Mono, monospace`;
      context.textAlign = x < centerX - 20 ? "right" : x > centerX + 20 ? "left" : "center";
      context.textBaseline = "middle";
      lines.forEach((line, lineIndex) => {
        context.fillText(line, x, y + (lineIndex - (lines.length - 1) / 2) * 11);
      });
    }

    datasets.forEach((dataset) => {
      context.beginPath();
      dataset.data.forEach((value, index) => {
        const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
        const pointRadius = radius * (value / 100);
        const x = centerX + Math.cos(angle) * pointRadius;
        const y = centerY + Math.sin(angle) * pointRadius;
        if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
      });
      context.closePath();
      context.fillStyle = dataset.fill;
      context.fill();
      context.strokeStyle = dataset.color;
      context.lineWidth = dataset.name.startsWith("Raxiom") ? 2.8 : 1.8;
      context.stroke();

      dataset.data.forEach((value, index) => {
        const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
        const pointRadius = radius * (value / 100);
        const x = centerX + Math.cos(angle) * pointRadius;
        const y = centerY + Math.sin(angle) * pointRadius;
        context.beginPath();
        context.arc(x, y, dataset.name.startsWith("Raxiom") ? 3.8 : 2.5, 0, 2 * Math.PI);
        context.fillStyle = dataset.color;
        context.fill();
      });
    });

    if (hoverPoint) {
      const { x, y, text } = hoverPoint;
      context.font = "600 10px JetBrains Mono, monospace";
      const boxWidth = context.measureText(text).width + 18;
      const boxX = Math.min(width - boxWidth - 8, Math.max(8, x - boxWidth / 2));
      const boxY = Math.max(8, y - 34);
      context.fillStyle = "rgba(5,8,6,.96)";
      context.strokeStyle = "rgba(57,255,20,.45)";
      context.lineWidth = 1;
      context.beginPath();
      context.roundRect(boxX, boxY, boxWidth, 24, 4);
      context.fill();
      context.stroke();
      context.fillStyle = "#dfffd6";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(text, boxX + boxWidth / 2, boxY + 12);
    }

    radarCanvas._geometry = { centerX, centerY, radius, count };
  };

  radarCanvas.addEventListener("mousemove", (event) => {
    const rect = radarCanvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    const { centerX, centerY, radius, count } = radarCanvas._geometry || {};
    if (!count) return;

    let nearest = null;
    datasets.forEach((dataset) => {
      dataset.data.forEach((value, index) => {
        const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
        const pointRadius = radius * (value / 100);
        const x = centerX + Math.cos(angle) * pointRadius;
        const y = centerY + Math.sin(angle) * pointRadius;
        const distance = Math.hypot(mouseX - x, mouseY - y);
        if (distance < 10 && (!nearest || distance < nearest.distance)) {
          nearest = { distance, x, y, text: `${dataset.name}: ${labels[index]} ${value}%` };
        }
      });
    });
    hoverPoint = nearest;
    radarCanvas.style.cursor = nearest ? "crosshair" : "default";
    drawRadar();
  });

  radarCanvas.addEventListener("mouseleave", () => {
    hoverPoint = null;
    drawRadar();
  });

  const resizeObserver = new ResizeObserver(drawRadar);
  resizeObserver.observe(radarCanvas);
  drawRadar();
}

const profileRadar = document.querySelector("#profile-radar");

if (profileRadar && profileRadar.namespaceURI === "http://www.w3.org/2000/svg") {
  const drawing = profileRadar.querySelector(".radar-drawing");
  const centerX = 300;
  const centerY = 215;
  const radius = 150;
  const labels = [
    "Agentic CI/CD",
    "Playwright + TS",
    "Cypress Enterprise",
    "Kubernetes",
    "API + GraphQL",
    "Observability",
    "Air-gapped",
    "AI Scaffolds",
  ];
  const datasets = [
    { className: "radar-core", values: [25, 40, 85, 30, 60, 45, 35, 10] },
    { className: "radar-cloud", values: [60, 95, 95, 85, 90, 80, 85, 40] },
    { className: "radar-raxiom", values: [98, 95, 95, 92, 95, 96, 92, 98] },
  ];

  const point = (index, scale) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / labels.length;
    return [
      centerX + Math.cos(angle) * radius * scale,
      centerY + Math.sin(angle) * radius * scale,
    ];
  };

  const svgElement = (tag, attributes) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    return element;
  };

  const grid = svgElement("g", { class: "radar-grid" });
  [1, .75, .5, .25].forEach((scale) => {
    const points = labels.map((_, index) => point(index, scale).map((value) => value.toFixed(1)).join(",")).join(" ");
    grid.appendChild(svgElement("polygon", { points }));
  });

  const axes = svgElement("g", { class: "radar-axes" });
  labels.forEach((_, index) => {
    const [x, y] = point(index, 1);
    axes.appendChild(svgElement("line", { x1: centerX, y1: centerY, x2: x, y2: y }));
  });

  const dataShapes = document.createDocumentFragment();
  datasets.forEach((dataset) => {
    const points = dataset.values.map((value, index) => point(index, value / 100).map((coordinate) => coordinate.toFixed(1)).join(",")).join(" ");
    dataShapes.appendChild(svgElement("polygon", { class: dataset.className, points }));
  });

  const radarLabels = svgElement("g", { class: "radar-labels" });
  labels.forEach((label, index) => {
    const [x, y] = point(index, 1.19);
    const text = svgElement("text", {
      x: x.toFixed(1),
      y: (y + (index === 0 || index === 4 ? 0 : 4)).toFixed(1),
      "text-anchor": x < centerX - 20 ? "end" : x > centerX + 20 ? "start" : "middle",
    });
    text.textContent = label;
    radarLabels.appendChild(text);
  });

  drawing.replaceChildren(grid, axes, dataShapes, radarLabels);
}
