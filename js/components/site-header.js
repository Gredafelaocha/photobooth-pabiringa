// <site-header current="logo|funfact">: logo and main menu shared by every page.
// A classic script in <head>, not a module, so the header is built during parsing and the page does not jump.
customElements.define("site-header", class extends HTMLElement {
  connectedCallback() {
    const current = this.getAttribute("current");
    // [href, label, key]; the two booth links carry data-mode, which js/booth/main.js uses to switch modes in place.
    const links = [
      ["booth.html#ambil", "Ambil Foto", "ambil"],
      ["booth.html#upload", "Upload Foto", "upload"],
      ["logo.html", "Logo UMKM", "logo"],
      ["kuliner.html", "Funfact", "funfact"],
    ];
    const header = document.createElement("header");
    header.className = "top";
    header.innerHTML = `<a class="brand" href="index.html"><img src="assets/brand/logo-kkn.png" alt=""><span>Photobooth Pabiringa<small>oleh KKN-PPM UGM Butta Bulaeng</small></span></a>
<nav aria-label="Menu utama">${links.map(([href, label, key]) =>
      `<a href="${href}"${key === "ambil" || key === "upload" ? ` data-mode="${key}"` : ""}${key === current ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>`;
    this.replaceWith(header);
  }
});
