// Setup 3/5 · Your private way in: the two gestures in the cover app, each with an animation and a practice
//   card 1  the way in: tap the progress bar 3 times
//   card 2  the hidden recording: hold the progress bar for 3 seconds
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { HoldRingArt, TapRingArt } from '@/nura/components';
import { Button, Content, Dock, Hint, Icon, Screen, Title, TopBar } from '@/nura/components/ui';
import { back, go } from '@/nura/navigation';
import { HIDDEN_REC, WAY_IN } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';

/**
 * One gesture as a Material 3 outlined card: the top 80% is the animation, the text and a small
 * Try now button sit along the bottom. A tried card gets the brand outline and a check.
 */
function WayCard({ text, art, tried, onTry }: { text: string; art: ReactNode; tried: boolean; onTry: () => void }) {
  return (
    <View
      className={`min-h-[220px] flex-1 overflow-hidden rounded-xl border ${tried ? 'border-nura-primary' : 'border-nura-outline-var'}`}>
      {/* The drawing sits absolutely inside, so it scales to fit instead of stretching the card. */}
      <View className="flex-[4] bg-nura-container">
        <View className="absolute inset-0 items-center justify-center p-2.5">{art}</View>
      </View>
      <View className="flex-row items-center gap-3 bg-nura-surface px-4 py-2">
        <Text className="flex-1 font-manrope text-[13px] leading-[18px] text-nura-on-surface">{text}</Text>
        {tried && <Icon name="check-circle" role="primary" />}
        <Button size="small" variant="secondary" onPress={onTry}>
          {tried ? 'Try again' : 'Try now'}
        </Button>
      </View>
    </View>
  );
}

export default function WayInScreen() {
  const { coverApp, practiced } = useNura();
  return (
    <Screen>
      <TopBar title="Nura" onBack={back} />
      <Content>
        <Title>Your private way in</Title>
        {/* The two cards share the space left on the screen, one above the other. */}
        <View className="flex-1 gap-2.5">
          <WayCard
            text={WAY_IN.text(coverApp)}
            art={<TapRingArt cover={coverApp} />}
            tried={practiced.tap}
            onTry={() => go('practiceTap')}
          />
          <WayCard
            text={HIDDEN_REC.text(coverApp)}
            art={<HoldRingArt cover={coverApp} />}
            tried={practiced.hold}
            onTry={() => go('practiceHold')}
          />
        </View>
      </Content>
      <Dock>
        <Button onPress={() => go('permissions')}>Continue</Button>
        <Hint>You can practise both again anytime in Settings.</Hint>
      </Dock>
    </Screen>
  );
}
