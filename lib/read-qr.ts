import decodeQR from "qr/decode.js";

// Phone photos are far larger than a QR code needs, and slow to search.
const MAX_SIDE = 1600;

/** Reads the QR code in a picture, on this device. Throws if it can't. */
export async function readQr(picture: Blob): Promise<string> {
  const bitmap = await createImageBitmap(picture);
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("No canvas");

    // A see-through picture would otherwise turn black behind the code.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    return decodeQR(context.getImageData(0, 0, width, height), { effort: 8, timeLimit: 1500 });
  } finally {
    bitmap.close();
  }
}
