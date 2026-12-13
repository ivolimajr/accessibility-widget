// Formas SVG adaptadas do Accessify. Consulte LICENSE.
const paths = {
  accessibility: [["circle", {"cx": "12", "cy": "4", "r": "2"}], ["path", {"d": "m15 22 2-6 2 6"}], ["path", {"d": "m7 22-2-6-2 6"}], ["path", {"d": "M12 6v14"}], ["path", {"d": "M8 14h8"}]],
  typeSmall: [["polyline", {"points": "4 7 4 4 20 4 20 7"}], ["line", {"x1": "9", "y1": "20", "x2": "15", "y2": "20"}], ["line", {"x1": "12", "y1": "4", "x2": "12", "y2": "20"}]],
  typeLarge: [["polyline", {"points": "4 7 4 4 20 4 20 7"}], ["line", {"x1": "9", "y1": "20", "x2": "15", "y2": "20"}], ["line", {"x1": "12", "y1": "4", "x2": "12", "y2": "20"}]],
  contrast: [["circle", {"cx": "12", "cy": "12", "r": "10"}], ["path", {"d": "M12 2a10 10 0 0 1 0 20"}]],
  link: [["path", {"d": "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"}], ["path", {"d": "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"}]],
  rotateCcw: [["path", {"d": "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}], ["path", {"d": "M3 3v5h5"}]],
  x: [["path", {"d": "M18 6 6 18"}], ["path", {"d": "m6 6 12 12"}]],
  motion: [["path", {"d":"M3 8h18M3 12h12M3 16h6"}]],
};

export function iconElement(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const attributes = {
    viewBox: "0 0 24 24", width: "20", height: "20", fill: "none",
    stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round",
    "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false",
  };
  for (const [key, value] of Object.entries(attributes)) svg.setAttribute(key, value);
  for (const [tag, properties] of paths[name]) {
    const shape = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(properties)) shape.setAttribute(key, value);
    svg.append(shape);
  }
  return svg;
}
