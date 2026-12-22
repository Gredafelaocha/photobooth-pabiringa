// Browser helpers shared by every page.
export const $ = id => document.getElementById(id);

// localStorage can throw (private mode, full quota); the app keeps working without it.
export const store = {
  get(k) { try { return localStorage.getItem(k) || ""; } catch { return ""; } },
  set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch { return false; } },
};
export const KEY = { used: "pp.logoDipakai", own: "pp.logoSendiri" };

export function loadImage(src) {
  return new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
}

// Decode a picked file and scale it down so phones don't run out of memory.
export async function decodeFile(file, max) {
  let img, url;
  try { img = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch { url = URL.createObjectURL(file); img = await loadImage(url); }
  finally { if (url) URL.revokeObjectURL(url); }
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  if (img.close) img.close();
  return c;
}

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
