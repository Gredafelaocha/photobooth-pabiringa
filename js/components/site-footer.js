// <site-footer>: wave, UGM · DPKM · Butta Bulaeng logo row and the credit line shared by every page.
// Paragraphs written inside the tag follow the credit line. Loaded with defer, so it runs once those are parsed.
customElements.define("site-footer", class extends HTMLElement {
  connectedCallback() {
    const footer = document.createElement("footer");
    footer.innerHTML = `<div class="wave" aria-hidden="true"></div>
<img class="mark" src="assets/brand/logo-ugm-dpkm-kkn.png" width="304" height="59" alt="Universitas Gadjah Mada, DPKM UGM, dan KKN Butta Bulaeng">
<p>Dibuat oleh tim KKN-PPM UGM Butta Bulaeng untuk UMKM dan wisata Kelurahan Pabiringa, Binamu, Jeneponto.</p>`;
    footer.append(...this.childNodes);
    this.replaceWith(footer);
  }
});
