import { el } from "./dom";

export type FacePad = { x: number; y: number; xLow: string; xHigh: string; yLow: string; yHigh: string };

function axis(value: number) {
  return Math.min(100, Math.max(-100, Math.round(value)));
}

export function mountFacePad(features: number[], pad: FacePad, onChange: () => void) {
  const wrap = el("div", "qrp-ed__pad");
  wrap.append(
    el("span", "qrp-ed__pad-y is-high", pad.yHigh),
    el("span", "qrp-ed__pad-x is-low", pad.xLow),
  );
  const field = el("div", "qrp-ed__pad-field");
  field.tabIndex = 0;
  field.setAttribute("role", "application");
  field.setAttribute("aria-label", `${pad.xLow} ${pad.xHigh}, ${pad.yLow} ${pad.yHigh}`);
  const dot = el("span", "qrp-ed__pad-dot");
  field.append(dot);
  const place = () => {
    dot.style.left = `${((features[pad.x] + 100) / 200) * 100}%`;
    dot.style.top = `${((100 - features[pad.y]) / 200) * 100}%`;
  };
  const setFromPoint = (clientX: number, clientY: number) => {
    const box = field.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return;
    features[pad.x] = axis(((clientX - box.left) / box.width) * 200 - 100);
    features[pad.y] = axis(100 - ((clientY - box.top) / box.height) * 200);
    place();
    onChange();
  };
  field.addEventListener("pointerdown", (event) => {
    field.setPointerCapture(event.pointerId);
    setFromPoint(event.clientX, event.clientY);
  });
  field.addEventListener("pointermove", (event) => {
    if (!field.hasPointerCapture(event.pointerId)) return;
    setFromPoint(event.clientX, event.clientY);
  });
  field.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 10 : 5;
    if (event.key === "ArrowLeft") features[pad.x] = axis(features[pad.x] - step);
    else if (event.key === "ArrowRight") features[pad.x] = axis(features[pad.x] + step);
    else if (event.key === "ArrowUp") features[pad.y] = axis(features[pad.y] + step);
    else if (event.key === "ArrowDown") features[pad.y] = axis(features[pad.y] - step);
    else return;
    event.preventDefault();
    place();
    onChange();
  });
  place();
  wrap.append(field, el("span", "qrp-ed__pad-x is-high", pad.xHigh), el("span", "qrp-ed__pad-y is-low", pad.yLow));
  return wrap;
}
