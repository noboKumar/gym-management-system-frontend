import QRCode from "qrcode";
import type { MemberCardData } from "@/types/membership-card";

function sanitizeFilenamePart(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function loadImage(src: string, useCors: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (useCors && /^https?:\/\//i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

/**
 * Generates a high-resolution (300 DPI equivalent at 54mm x 86mm) JPG of the
 * vertical membership ID card with a real machine-readable QR code, gym logo,
 * and member profile photo.
 */
export async function downloadMembershipCardJpg(
  card: MemberCardData,
  _qrSvgElement?: SVGSVGElement | null
): Promise<void> {
  if (!card.qrToken) {
    throw new Error("QR token is missing for this membership card.");
  }

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 648;
  const height = 1032;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to initialize 2D canvas context.");
  }

  const accent = card.accentColor || "#84cc16";

  // Preload required images before drawing
  let logoImg: HTMLImageElement | null = null;
  if (card.gymLogo) {
    logoImg = await loadImage(card.gymLogo, true).catch(() => null);
  }

  let photoImg: HTMLImageElement | null = null;
  if (card.memberPhoto) {
    photoImg = await loadImage(card.memberPhoto, true);
  }

  // Generate machine-readable QR matrix onto a dedicated canvas
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, card.qrToken, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#09090B",
      light: "#FAF8F3",
    },
  });

  // Cream background & thin dark border
  ctx.fillStyle = "#FAF8F3";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#18181B";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);

  // Header: Gym Logo + Name + MEMBER ACCESS
  let textStartX = 40;
  if (logoImg) {
    ctx.drawImage(logoImg, 40, 34, 34, 34);
    textStartX = 84;
  }

  ctx.fillStyle = "#09090B";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(card.gymName.toUpperCase(), textStartX, 60);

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

  // Member Portrait Circle
  const centerX = width / 2;
  const avatarY = 250;
  const avatarRadius = 105;

  if (photoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, avatarY, avatarRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.filter = "grayscale(100%) contrast(115%)";
    ctx.drawImage(
      photoImg,
      centerX - avatarRadius,
      avatarY - avatarRadius,
      avatarRadius * 2,
      avatarRadius * 2
    );
    ctx.restore();
  } else {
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
  ctx.font = "bold 42px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(card.memberName.toUpperCase(), centerX, 420);

  ctx.fillStyle = "#52525B";
  ctx.font = "600 22px monospace";
  ctx.fillText(`MEMBER ID ${card.memberId}`, centerX, 462);

  // Divider above QR
  ctx.strokeStyle = "rgba(24, 24, 27, 0.15)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 505);
  ctx.lineTo(width - 40, 505);
  ctx.stroke();

  // Draw crisp QR Code
  const qrSize = 320;
  ctx.drawImage(qrCanvas, centerX - qrSize / 2, 540, qrSize, qrSize);

  // Scan Instruction & Bottom Accent Bar
  ctx.fillStyle = "#3F3F46";
  ctx.font = "600 20px monospace";
  ctx.fillText("SCAN FOR CHECK-IN", centerX, 920);

  ctx.fillStyle = accent;
  ctx.fillRect(centerX - 65, 955, 130, 10);

  const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
  const gymPrefix = sanitizeFilenamePart(
    card.gymName.split(" ").slice(0, 2).join("-") || "IRON-HOUSE"
  );
  const memberCode = sanitizeFilenamePart(card.memberId);

  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `${gymPrefix}-${memberCode}.jpg`;
  link.click();
}

export const downloadMembershipCardPng = downloadMembershipCardJpg;
