import React from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from './button';

export const AudioButton = ({ text, className = '' }) => {
  const playAudio = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn('Speech synthesis not supported');
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={playAudio}
      className={`h-10 w-10 rounded-full hover:bg-secondary/20 ${className}`}
      aria-label="Play audio"
      data-testid="audio-play-button"
    >
      <Volume2 className="h-5 w-5 text-primary" />
    </Button>
  );
};
