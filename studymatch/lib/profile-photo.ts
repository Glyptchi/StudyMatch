const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_PHOTO_LENGTH = 1_500_000;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function normalizeProfilePhoto(value: unknown): string {
  return typeof value === "string" && value.length <= MAX_PHOTO_LENGTH
    && /^data:image\/(jpeg|png|webp);base64,/.test(value) ? value : "";
}

export async function prepareProfilePhoto(file: File, { maxDimension = 1200, maxLength = MAX_PHOTO_LENGTH, quality = 0.82 } = {}): Promise<string> {
  if (!PHOTO_TYPES.includes(file.type)) throw new Error("Pilih foto berformat JPG, PNG, atau WebP.");
  if (file.size > MAX_FILE_SIZE) throw new Error("Ukuran foto maksimal 10 MB. Pilih foto yang lebih kecil, ya.");

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Foto tidak bisa dibaca. Coba pilih foto lain."));
      image.src = url;
    });
    let scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    for (let attempt = 0; attempt < 6; attempt++) {
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Foto belum bisa diproses di browser ini.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const photo = canvas.toDataURL("image/jpeg", quality);
      if (photo.length <= maxLength && normalizeProfilePhoto(photo)) return photo;
      scale *= 0.8;
    }
    throw new Error("Foto masih terlalu besar. Coba pilih foto lain.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
