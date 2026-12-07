export async function uploadSelfieToImgBB(imageInput, name = 'geoattend-selfie') {
  const apiKey = String(process.env.IMGBB_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('IMGBB_API_KEY is missing in environment variables');
  }

  if (!imageInput || typeof imageInput !== 'string') {
    throw new Error('Selfie image data is missing or invalid');
  }

  const rawBase64 = imageInput.includes(',') ? imageInput.split(',')[1] : imageInput;
  const base64Clean = String(rawBase64 || '').trim().replace(/\s+/g, '');

  if (!base64Clean) {
    throw new Error('Base64 image data is empty');
  }

  const cleanName = String(name || 'geoattend-selfie').trim();
  const maxAttempts = 2;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const formData = new URLSearchParams();
      formData.append('key', apiKey);
      formData.append('image', base64Clean);
      formData.append('name', cleanName);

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
        const imgbbReason =
          payload?.error?.message ||
          payload?.status_txt ||
          (rawText ? rawText.slice(0, 200) : '') ||
          `HTTP ${response.status}`;
        throw new Error(`ImgBB upload failed: ${imgbbReason}`);
      }

      const url = payload?.data?.display_url || payload?.data?.url;
      if (!url) {
        throw new Error('ImgBB upload succeeded without returning image URL');
      }

      return {
        url,
        deleteUrl: payload?.data?.delete_url || '',
      };
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
    }
  }

  throw lastError || new Error('ImgBB upload failed');
}