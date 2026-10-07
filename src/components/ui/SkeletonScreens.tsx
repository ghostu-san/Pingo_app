import React from 'react';
import { GoogleLoadingScreen } from './GoogleMorphingLoader';

export const ChatsSkeletonScreen: React.FC = () => {
  return <GoogleLoadingScreen label="Loading chats..." />;
};

export const ConversationSkeletonScreen: React.FC = () => {
  return <GoogleLoadingScreen label="Loading conversation..." />;
};
