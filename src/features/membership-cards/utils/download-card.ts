import type { MemberCardData } from "@/types/membership-card";

/**
 * Generates a high-DPI (300 DPI equivalent at 54mm x 86mm) PNG of the vertical
 * membership ID card using the rendered SVG QR element from the DOM or a clean fallback.
 */
export async function downloadMembershipCardPng(
  card: MemberCardData,
  qrSvgElement?: SVGSVGElement | null
): Promise<void> {
  const width = 648;
  const height = 1032;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const accent = card.accentColor || "#84cc16";

  // Cream background & thin dark border
  ctx.fillStyle = "#FAF8F3";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#18181B";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);

  // Header
  ctx.fillStyle = "#09090B";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(card.gymName.toUpperCase(), 40, 62);

  ctx.fillStyle = "#52525B";
  ctx.font = "600 18px monospace";
  ctx.fillText("MEMBER ACCESS", 40, 96);

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(width - 48, 88, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(24, 24, 27, 0.15)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 120);
  ctx.lineTo(width - 40, 120);
  ctx.stroke();

  // Member Portrait Circle (initials fallback or CORS-loaded photo)
  const centerX = width / 2;
  const avatarY = 250;
  const avatarRadius = 105;

  let photoDrawn = false;
  if (card.memberPhoto) {
    try {
      const img = await loadImageWithCors(card.memberPhoto);
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, avatarY, avatarRadius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.filter = "grayscale(100%) contrast(115%)";
      ctx.drawImage(
        img,
        centerX - avatarRadius,
        avatarY - avatarRadius,
        avatarRadius * 2,
        avatarRadius * 2
      );
      ctx.restore();
      photoDrawn = true;
    } catch {
      photoDrawn = false;
    }
  }

  if (!photoDrawn) {
    ctx.fillStyle = "#18181B";
    ctx.beginPath();
    ctx.arc(centerX, avatarY, avatarRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FAF8F3";
    ctx.font = "bold 58px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(card.memberInitials, centerX, avatarY);
    ctx.textBaseline = "alphabetic";
  }

  ctx.strokeStyle = "rgba(24, 24, 27, 0.25)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(centerX, avatarY, avatarRadius, 0, Math.PI * 2);
  ctx.stroke();

  // Member Name & ID
  ctx.fillStyle = "#09090B";
  ctx.font = "bold 44px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(card.memberName.toUpperCase(), centerX, 420);

  ctx.fillStyle = "#52525B";
  ctx.font = "600 22px monospace";
  ctx.fillText(`MEMBER ID ${card.memberId}`, centerX, 462);

  // Divider above QR
  ctx.strokeStyle = "rgba(24, 24, 27, 0.15)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 510);
  ctx.lineTo(width - 40, 510);
  ctx.stroke();

  // QR Code from DOM SVG
  if (qrSvgElement) {
    try {
      const svgMarkup = new XMLSerializer().serializeToString(qrSvgElement);
      const svgBlob = new Blob([svgMarkup], {
        type: "image/svg+xml;charset=utf-8",
      });
      const url = URL.createObjectURL(svgBlob);
      const qrImg = await loadImage(url);
      const qrSize = 310;
      ctx.drawImage(qrImg, centerX - qrSize / 2, 550, qrSize, qrSize);
      URL.revokeObjectURL(url);
    } catch {
      // Ignore if SVG serialization fails
    }
  }

  // Scan Instruction & Bottom Accent Bar
  ctx.fillStyle = "#3F3F46";
  ctx.font = "600 20px monospace";
  ctx.fillText("SCAN FOR CHECK-IN", centerX, 920);

  ctx.fillStyle = accent;
  ctx.fillRect(centerX - 65, 955, 130, 10);

  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `${card.memberId}-${card.memberName.toLowerCase().replace(/\s+/g, "-")}-id-card.png`;
  link.click();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function loadImageWithCors(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
