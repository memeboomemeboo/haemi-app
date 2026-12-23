export type VoiceMemoState = 'idle' | 'recording' | 'recorded';

export type VoiceMenuPosition = {
  top: number;
  left: number;
};

export type RegisterDialogState = {
  visible: boolean;
  title: string;
  message?: string;
  onConfirm?: () => void;
};
