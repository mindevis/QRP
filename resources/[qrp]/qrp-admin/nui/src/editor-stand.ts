import { readEditorPose, type EditorPose } from "../../../qrp-characters/src/editor-pose";

type Post = (name: string, body?: unknown) => Promise<unknown>;

let pose: EditorPose = readEditorPose(null);

function el<T extends HTMLElement = HTMLElement>(tag: string, className?: string, text?: string) {
  const node = document.createElement(tag) as T;
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function send(post: Post) {
  void post("editor-aim", readEditorPose(pose));
}

function field(post: Post, key: keyof EditorPose, title: string, step: number) {
  const box = el("div", "qrp-admin__aim-field");
  const input = document.createElement("input");
  input.type = "number";
  input.step = String(step);
  input.value = String(pose[key]);
  const write = (value: number) => {
    pose = readEditorPose({ ...pose, [key]: value });
    input.value = String(pose[key]);
    send(post);
  };
  const button = (text: string, delta: number) => {
    const node = el<HTMLButtonElement>("button", "qrp-admin__mark", text);
    node.type = "button";
    node.addEventListener("click", () => write(pose[key] + delta));
    return node;
  };
  input.addEventListener("change", () => write(Number(input.value)));
  box.append(el("span", "", title), button("−", -step), input, button("+", step));
  return box;
}

export async function loadEditorStand(post: Post) {
  const row = await post("editor-pose", { op: "open" });
  if (!row || typeof row !== "object" || !("x" in row)) return false;
  pose = readEditorPose((row as { pose?: unknown }).pose);
  return true;
}

export function editorStandForm(post: Post, back: () => void) {
  const bar = el("div", "qrp-admin__aim");
  const ped = el("div", "qrp-admin__aim-row");
  ped.append(
    el("span", "qrp-admin__aim-field", "Пед"),
    field(post, "x", "X", 0.05),
    field(post, "y", "Y", 0.05),
    field(post, "z", "Z", 0.05),
    field(post, "h", "Поворот", 5),
  );
  const room = el("div", "qrp-admin__aim-row");
  room.append(
    el("span", "qrp-admin__aim-field", "Интерьер"),
    field(post, "roomX", "X", 0.05),
    field(post, "roomY", "Y", 0.05),
    field(post, "roomZ", "Z", 0.05),
  );
  const actions = el("div", "qrp-admin__aim-row");
  const save = el<HTMLButtonElement>("button", "qrp-admin__enter", "Сохранить");
  save.type = "button";
  const leave = el<HTMLButtonElement>("button", "qrp-admin__mark", "Назад");
  leave.type = "button";
  const note = el("p", "qrp-admin__note", "Одно положение. Редактор внешности берёт его после сохранения.");
  save.addEventListener("click", () => {
    save.disabled = true;
    void post("editor-pose", { op: "save", ...readEditorPose(pose) }).then((row) => {
      save.disabled = false;
      const ok = Boolean(row && typeof row === "object" && (row as { ok?: unknown }).ok === true);
      note.textContent = ok ? "Сохранено. Редактор внешности берёт это положение." : "Не сохранилось.";
    });
  });
  leave.addEventListener("click", back);
  actions.append(save, leave);
  bar.append(ped, room, actions, note);
  return bar;
}
