const title = document.querySelector("#document-title");
const status = document.querySelector("#preview-status");
const preview = document.querySelector("#preview-document");
const download = document.querySelector("#download-original");
const backLink = document.querySelector(".back-link");
const file = new URLSearchParams(window.location.search).get("file");

if (backLink) {
  const referrer = document.referrer;
  if (referrer && new URL(referrer).origin === window.location.origin) {
    backLink.href = referrer;
  }

  backLink.addEventListener("click", (event) => {
    if (window.history.length > 1 && referrer && new URL(referrer).origin === window.location.origin) {
      event.preventDefault();
      window.history.back();
    }
  });
}

async function loadPreview() {
  try {
    if (!file) {
      throw new Error("No document was selected.");
    }

    const base = new URL(".", window.location.href);
    const documentUrl = new URL(file, base);
    if (
      documentUrl.origin !== window.location.origin ||
      !documentUrl.pathname.startsWith(base.pathname) ||
      !documentUrl.pathname.toLowerCase().endsWith(".docx")
    ) {
      throw new Error("This document link is not valid.");
    }

    const fileName = decodeURIComponent(documentUrl.pathname.split("/").pop());
    document.title = `${fileName} | Document Preview`;
    title.textContent = fileName;
    download.href = documentUrl.href;
    download.download = fileName;
    download.hidden = false;

    if (!window.mammoth) {
      throw new Error("The preview renderer could not be loaded.");
    }

    status.textContent = "Loading document preview…";
    const response = await fetch(documentUrl.href);
    if (!response.ok) {
      throw new Error(`The document could not be loaded (HTTP ${response.status}).`);
    }

    const result = await window.mammoth.convertToHtml(
      { arrayBuffer: await response.arrayBuffer() },
      {
        convertImage: window.mammoth.images.imgElement(async (image) => ({
          src: `data:${image.contentType};base64,${await image.read("base64")}`,
        })),
      },
    );
    preview.innerHTML = result.value || "<p>This document has no previewable text.</p>";
    if (fileName.toLowerCase().includes("marking scheme")) {
      preview.querySelectorAll("table").forEach((table) => {
        const rows = Array.from(table.rows);
        const headers = rows[0]
          ? Array.from(rows[0].cells, (cell) => cell.textContent.trim().replace(/\s+/g, " "))
          : [];

        table.classList.add("mobile-card-table");
        rows[0]?.classList.add("table-heading-row");
        rows.slice(1).forEach((row) => {
          row.classList.add("table-card-row");
          Array.from(row.cells).forEach((cell, index) => {
            cell.dataset.label = headers[index] || `Column ${index + 1}`;
          });
        });
      });
    }
    status.textContent = "Preview ready. The original file is available above if needed.";
  } catch (error) {
    status.textContent = `Preview unavailable: ${error.message}`;
    preview.textContent = "You can still use the download button if the original file is available.";
  } finally {
    preview.setAttribute("aria-busy", "false");
  }
}

loadPreview();
