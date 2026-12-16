import React from 'react';
import {Composition} from 'remotion';
import {MementoMori} from './scenes/MementoMori';
import {JeanJassKoul, JJ_DURATION} from './scenes/JeanJassKoul';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="JosmanMementoMori"
      component={MementoMori}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="JeanJassKoul"
      component={JeanJassKoul}
      durationInFrames={JJ_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
