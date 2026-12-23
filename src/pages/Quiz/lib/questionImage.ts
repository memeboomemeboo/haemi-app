export const sampleQuestionImage = require('../../../../assets/images/album-sample.png');

export const API_ROOT = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? '';

export const resolveQuestionImage = (imageKey: string, authToken: string | null) => {
  if (/^https?:\/\//.test(imageKey) || imageKey.startsWith('file')) {
    return { uri: imageKey };
  }

  if (!API_ROOT) {
    return sampleQuestionImage;
  }

  const uri = imageKey.startsWith('/')
    ? `${API_ROOT}${imageKey}`
    : `${API_ROOT}/api/v1/media/${encodeURIComponent(imageKey)}`;

  return authToken ? { uri, headers: { Authorization: `Bearer ${authToken}` } } : { uri };
};
