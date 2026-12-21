import type {
  CreateFamilyMemoryPostParams,
  CreateFamilyMemoryPostRequest,
  FamilyMemoryApiResponse,
  FamilyMemoryFeed,
  FamilyMemoryPost,
  GetFamilyMemoryFeedParams,
} from '@/shared/types/family-memories';
import { fetchApi } from './client';
import { ApiError } from './errors';

// 사진 여러 장 업로드는 기본 타임아웃(30초)보다 오래 걸릴 수 있다
const UPLOAD_TIMEOUT_MS = 120000;

async function request<T>(path: string, options?: Parameters<typeof fetchApi>[1]): Promise<T> {
  const body = await fetchApi<FamilyMemoryApiResponse<T> | null>(path, options);

  if (body?.success === false) {
    throw new ApiError(200, body.message || '요청 처리 중 오류가 발생했습니다.');
  }

  return (body?.data ?? body) as T;
}

export async function getFamilyMemoryFeed({
  albumId,
  sortBy = 'LATEST',
  period = 'ALL',
  page = 0,
  size = 20,
}: GetFamilyMemoryFeedParams) {
  const searchParams = new URLSearchParams({
    sortBy,
    period,
    page: String(page),
    size: String(size),
  });

  return request<FamilyMemoryFeed>(`/albums/${albumId}/feed?${searchParams}`);
}

export async function createFamilyMemoryPost({ albumId, data, photos = [] }: CreateFamilyMemoryPostParams) {
  const formData = new FormData();
  formData.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }));

  photos.forEach((photo, index) => {
    formData.append('photos', {
      uri: photo.uri,
      name: photo.fileName || `family-memory-${index + 1}.jpg`,
      type: photo.mimeType || 'image/jpeg',
    } as unknown as Blob);
  });

  return request<FamilyMemoryPost>(`/albums/${albumId}/posts`, {
    method: 'POST',
    body: formData,
    timeout: UPLOAD_TIMEOUT_MS,
  });
}

export async function updateFamilyMemoryPost(
  albumId: string,
  postId: string,
  data: Partial<CreateFamilyMemoryPostRequest>
) {
  return request<FamilyMemoryPost>(`/albums/${albumId}/posts/${postId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteFamilyMemoryPost(albumId: string, postId: string) {
  return request<void>(`/albums/${albumId}/posts/${postId}`, { method: 'DELETE' });
}

export async function toggleFamilyMemoryLike(albumId: string, postId: string, memberId: string) {
  const searchParams = new URLSearchParams({ memberId });
  return request<FamilyMemoryPost>(`/albums/${albumId}/posts/${postId}/like?${searchParams}`, {
    method: 'POST',
  });
}
