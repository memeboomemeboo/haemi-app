import { setAudioModeAsync, useAudioPlaylist, useAudioPlaylistStatus } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { VoiceMemoSegment } from '@/entities/family-memory';
import {
  formatVoiceDuration,
  getVoiceSegmentsDuration,
  getVoiceSegmentOffset,
  getPlayableVoiceSegments,
} from '../lib/voice';
import { styles } from './styles';

export function VoiceMemoPlayer({
  durationSeconds,
  voiceUri,
  voiceSegments,
}: {
  durationSeconds: number;
  voiceUri?: string | null;
  voiceSegments?: VoiceMemoSegment[];
}) {
  const playableSegments = getPlayableVoiceSegments({
    voiceSegments,
    voiceUri,
    voiceDurationSeconds: durationSeconds,
  });

  if (playableSegments.length === 0) {
    return <SimulatedVoiceMemoPlayer durationSeconds={durationSeconds} />;
  }

  return (
    <RealVoiceMemoPlayer
      durationSeconds={durationSeconds}
      voiceSegments={playableSegments}
    />
  );
}

export function RealVoiceMemoPlayer({
  durationSeconds,
  voiceSegments,
}: {
  durationSeconds: number;
  voiceSegments: VoiceMemoSegment[];
}) {
  const pauseRequestedRef = useRef(false);
  const wasPlayingRef = useRef(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const playlist = useAudioPlaylist({
    sources: voiceSegments.map((segment) => ({ uri: segment.uri })),
    updateInterval: 100,
  });
  const status = useAudioPlaylistStatus(playlist);
  const duration = Math.max(1, Math.round(
    getVoiceSegmentsDuration(voiceSegments) || durationSeconds,
  ));
  const elapsedSeconds = Math.min(
    duration,
    getVoiceSegmentOffset(voiceSegments, status.currentIndex) + status.currentTime,
  );
  const displayedElapsedSeconds = hasCompleted ? duration : elapsedSeconds;
  const progressPercent = `${Math.min(100, (displayedElapsedSeconds / duration) * 100)}%` as `${number}%`;

  useEffect(() => () => {
    playlist.pause();
  }, [playlist]);

  useEffect(() => {
    let nextHasCompleted: boolean | null = null;

    if (wasPlayingRef.current && !status.playing) {
      if (pauseRequestedRef.current) {
        pauseRequestedRef.current = false;
      } else {
        nextHasCompleted = true;
      }
    }

    if (status.playing && hasCompleted) {
      nextHasCompleted = false;
    }

    wasPlayingRef.current = status.playing;

    if (nextHasCompleted !== null) {
      void Promise.resolve().then(() => {
        setHasCompleted(nextHasCompleted);
      });
    }
  }, [hasCompleted, status.playing]);

  const togglePlayback = async () => {
    if (status.playing) {
      pauseRequestedRef.current = true;
      playlist.pause();
      return;
    }

    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    });

    if (hasCompleted || elapsedSeconds >= duration) {
      setHasCompleted(false);
      playlist.skipTo(0);
      await playlist.seekTo(0);
    }

    playlist.play();
  };

  return (
    <View style={styles.voiceMemoPlayer}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={status.playing ? '음성 메모 일시정지' : '음성 메모 재생'}
        style={({ pressed }) => [styles.voicePlayButton, pressed && styles.pressed]}
        onPress={togglePlayback}
      >
        {status.playing ? (
          <View style={styles.pauseIcon}>
            <View style={styles.pauseBar} />
            <View style={styles.pauseBar} />
          </View>
        ) : (
          <View style={styles.playIcon} />
        )}
      </Pressable>
      <View style={styles.voiceProgressTrack}>
        <View style={[styles.voiceProgressFill, { width: progressPercent }]} />
      </View>
      <Text style={styles.voiceDurationText}>
        {formatVoiceDuration(status.playing ? Math.max(0, duration - elapsedSeconds) : duration)}
      </Text>
    </View>
  );
}

export function SimulatedVoiceMemoPlayer({
  durationSeconds,
}: {
  durationSeconds: number;
}) {
  const duration = Math.max(1, Math.round(durationSeconds));
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const progressPercent = `${Math.min(100, (elapsedSeconds / duration) * 100)}%` as `${number}%`;

  useEffect(() => {
    if (!isPlaying) {
      return undefined;
    }

    const timerId = setInterval(() => {
      setElapsedSeconds((current) => {
        const next = current + 0.1;

        if (next >= duration) {
          setIsPlaying(false);
          return duration;
        }

        return next;
      });
    }, 100);

    return () => clearInterval(timerId);
  }, [duration, isPlaying]);

  const togglePlayback = () => {
    if (elapsedSeconds >= duration) {
      setElapsedSeconds(0);
    }

    setIsPlaying((current) => !current);
  };

  return (
    <View style={styles.voiceMemoPlayer}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? '음성 메모 일시정지' : '음성 메모 재생'}
        style={({ pressed }) => [styles.voicePlayButton, pressed && styles.pressed]}
        onPress={togglePlayback}
      >
        {isPlaying ? (
          <View style={styles.pauseIcon}>
            <View style={styles.pauseBar} />
            <View style={styles.pauseBar} />
          </View>
        ) : (
          <View style={styles.playIcon} />
        )}
      </Pressable>
      <View style={styles.voiceProgressTrack}>
        <View style={[styles.voiceProgressFill, { width: progressPercent }]} />
      </View>
      <Text style={styles.voiceDurationText}>
        {formatVoiceDuration(isPlaying ? Math.max(0, duration - elapsedSeconds) : duration)}
      </Text>
    </View>
  );
}
