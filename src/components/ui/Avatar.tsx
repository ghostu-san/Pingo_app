import React from 'react';
import { View, StyleSheet, Image, Text } from 'react-native';
import { themeColors, radius } from '@/theme/tokens';

interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
  isOnline?: boolean;
  hasStory?: boolean;
  isStorySeen?: boolean;
  accentColor?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  uri,
  name = '',
  size = 48,
  isOnline = false,
  hasStory = false,
  isStorySeen = false,
  accentColor = themeColors.accent.sunYellow,
}) => {
  const getInitials = (n: string) => {
    if (!n) return '?';
    const parts = n.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  };

  const ringColor = hasStory
    ? isStorySeen
      ? themeColors.textMuted
      : accentColor
    : 'transparent';

  const innerSize = hasStory ? size - 6 : size;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: ringColor,
            borderWidth: hasStory ? 2.5 : 0,
          },
        ]}
      >
        {uri ? (
          <Image
            source={{ uri }}
            style={[
              styles.image,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
              },
            ]}
          />
        ) : (
          <View
            style={[
              styles.fallback,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
                backgroundColor: accentColor,
              },
            ]}
          >
            <Text style={[styles.initials, { fontSize: innerSize * 0.4 }]}>
              {getInitials(name)}
            </Text>
          </View>
        )}
      </View>

      {isOnline && (
        <View
          style={[
            styles.onlineIndicator,
            {
              width: Math.max(12, size * 0.26),
              height: Math.max(12, size * 0.26),
              borderRadius: size,
              right: hasStory ? 0 : 1,
              bottom: hasStory ? 0 : 1,
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ring: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    resizeMode: 'cover',
  },
  fallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: '#111111',
    fontWeight: '700',
  },
  onlineIndicator: {
    position: 'absolute',
    backgroundColor: themeColors.semantic.success,
    borderWidth: 2,
    borderColor: themeColors.bg,
  },
});
