import { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';

import { Button, SuccessCheck, Title } from './ui';

export type PracticePhase = 'play' | 'nice' | 'next' | 'done';

/**
 * In-between screens of a practice round:
 *  nice  round 1 done   -> moves on to "next" by itself
 *  next  "Now without help" with Try it / Back to setup
 *  done  round 2 done   -> leaves by itself
 */
export function PracticeResult({
  phase,
  texts,
  onNext,
  onTry,
  onExit,
}: {
  phase: Exclude<PracticePhase, 'play'>;
  texts: { nice: string; next: string; done: string };
  onNext: () => void;
  onTry: () => void;
  onExit: () => void;
}) {
  const handlers = useRef({ onNext, onExit });
  useEffect(() => {
    handlers.current = { onNext, onExit };
  });

  useEffect(() => {
    if (phase === 'next') return;
    const t = setTimeout(() => (phase === 'nice' ? handlers.current.onNext() : handlers.current.onExit()), 1800);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <View className="flex-1 items-center justify-center gap-4 px-6">
      {phase !== 'next' && <SuccessCheck size={72} />}
      <Title className="text-center">
        {phase === 'nice' ? "That's it" : phase === 'next' ? 'Now without help' : "You're ready"}
      </Title>
      <Text className="text-center font-manrope text-[14px] text-nura-on-surface-var">{texts[phase]}</Text>
      {phase === 'next' && (
        <View className="mt-2 w-full gap-2.5">
          <Button onPress={onTry}>Try it</Button>
          <Button variant="secondary" onPress={onExit}>
            Back to setup
          </Button>
        </View>
      )}
    </View>
  );
}
