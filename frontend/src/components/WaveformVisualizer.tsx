import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

type Props = {
  isActive: boolean;
};

const NUM_BARS = 5;

export function WaveformVisualizer({ isActive }: Props) {
  const animations = useRef(
    Array.from({ length: NUM_BARS }, () => new Animated.Value(0.3)),
  ).current;

  useEffect(() => {
    if (!isActive) {
      animations.forEach(anim => Animated.spring(anim, { toValue: 0.3, useNativeDriver: true }).start());
      return;
    }

    const loop = animations.map((anim, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 80),
          Animated.timing(anim, {
            toValue: 0.3 + Math.random() * 0.7,
            duration: 300 + i * 50,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.3,
            duration: 300 + i * 50,
            useNativeDriver: true,
          }),
        ]),
      ),
    );

    loop.forEach(l => l.start());
    return () => loop.forEach(l => l.stop());
  }, [isActive, animations]);

  return (
    <View style={styles.container}>
      {animations.map((anim, i) => (
        <Animated.View
          key={i}
          style={[
            styles.bar,
            { transform: [{ scaleY: anim }] },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    gap: 6,
  },
  bar: {
    width: 6,
    height: 40,
    borderRadius: 4,
    backgroundColor: colors.primary,
    opacity: 0.8,
  },
});
