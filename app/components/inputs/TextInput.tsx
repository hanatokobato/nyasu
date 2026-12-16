import React, { InputHTMLAttributes } from 'react';
import { fieldClass } from './fieldClass';

// An answer box: a phone keyboard mustn't capitalize or correct the word.
const GameInput = (props: InputHTMLAttributes<HTMLInputElement>) => {
  return (
    <input
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      className={fieldClass}
      {...props}
    />
  );
};

export default GameInput;
