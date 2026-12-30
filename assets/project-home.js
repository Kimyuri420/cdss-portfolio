// Only use a known internal destination, preserving the project-list anchor.
if (new URLSearchParams(location.search).get("from") === "medical") {
  document.querySelectorAll('a[href="../../index.html"], a[href="../../index.html#projects"]').forEach(link => {
    link.href = "../../medical/" + link.hash;
  });
}
