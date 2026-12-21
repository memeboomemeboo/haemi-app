/**
 * TOTP 백업 코드 관리
 * 개발: AsyncStorage | 프로덕션: SecureStore
 */

import { getSecureItem, setSecureItem } from '@/shared/lib/secureStorage';

const BACKUP_CODES_KEY = 'totp_backup_codes';
const USED_BACKUP_CODES_KEY = 'totp_used_backup_codes';

export const saveTotpBackupCodes = async (codes: string[]): Promise<void> => {
  await setSecureItem(BACKUP_CODES_KEY, JSON.stringify(codes));
  // 사용한 코드 목록 초기화
  await setSecureItem(USED_BACKUP_CODES_KEY, JSON.stringify([]));
};

export const getTotpBackupCodes = async (): Promise<string[]> => {
  const codes = await getSecureItem(BACKUP_CODES_KEY);
  if (!codes) return [];
  try {
    return JSON.parse(codes);
  } catch {
    return [];
  }
};

export const useTotpBackupCode = async (code: string): Promise<boolean> => {
  const availableCodes = await getTotpBackupCodes();
  const usedCodes = await getUsedBackupCodes();

  // 이미 사용한 코드인지 확인
  if (usedCodes.includes(code)) return false;

  // 사용 가능한 코드인지 확인
  if (!availableCodes.includes(code)) return false;

  // 사용 코드 목록에 추가
  usedCodes.push(code);
  await setSecureItem(USED_BACKUP_CODES_KEY, JSON.stringify(usedCodes));

  return true;
};

export const getUsedBackupCodes = async (): Promise<string[]> => {
  const codes = await getSecureItem(USED_BACKUP_CODES_KEY);
  if (!codes) return [];
  try {
    return JSON.parse(codes);
  } catch {
    return [];
  }
};

export const clearTotpBackupCodes = async (): Promise<void> => {
  await setSecureItem(BACKUP_CODES_KEY, null);
  await setSecureItem(USED_BACKUP_CODES_KEY, null);
};

export const getAvailableBackupCodeCount = async (): Promise<number> => {
  const total = await getTotpBackupCodes();
  const used = await getUsedBackupCodes();
  return Math.max(0, total.length - used.length);
};
