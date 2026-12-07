export async function uploadSelfieToImgBB(imageInput, name = 'geoattend-selfie') {
  const apiKey = String(process.env.IMGBB_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('IMGBB_API_KEY is not configured on server');
  }

  if (typeof imageInput !== 'string' || !imageInput.trim()) {
    throw new Error('Invalid or empty selfie image data');
  }

  // Strip "data:image/png;base64," or "data:image/jpeg;base64," prefix if present
  const rawPart = imageInput.includes(',') ? imageInput.split(',')[1] : imageInput;
  const base64Clean = String(rawPart || '').trim();

  if (!base64Clean) {
    throw new Error('Base64 image payload is empty');
  }

  const formData = new URLSearchParams();
  formData.append('key', apiKey);
  formData.append('image', base64Clean);
  formData.append('name', String(name || 'geoattend-selfie').trim());

  const response = await fetch('https://api.imgbb.com/1/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });

  const rawText = await response.text();
  let payload = null;
  try {
    payload = rawText ? JSON.parse(rawText) : null;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const reason =
      payload?.error?.message ||
      (rawText && !payload ? rawText.slice(0, 200) : '') ||
      `ImgBB upload failed (HTTP ${response.status})`;
    throw new Error(reason);
  }

  const url = payload?.data?.display_url || payload?.data?.url || payload?.data?.image?.url;
  if (!url) {
    throw new Error('ImgBB upload succeeded but no image URL was returned');
  }

  return {
    url,
    deleteUrl: payload?.data?.delete_url || '',
  };
}