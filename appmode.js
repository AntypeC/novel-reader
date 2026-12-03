// A saved chapter opens straight into the reader; closing the reader goes back to the library.
(() => {
  const open = () => { const b = document.getElementById("cnr-launch"); if (b) b.click(); };
  open();
})();
