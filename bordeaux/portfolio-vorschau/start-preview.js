// Resolve existing audio references for this isolated, nested preview route.
window.siteContent.studio = [];
window.siteContent.released = [];
window.siteContent.samples.forEach(sample => {
  if (sample.src.startsWith('assets/')) sample.src = '../../' + sample.src;
});
