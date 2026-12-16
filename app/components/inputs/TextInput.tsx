import React, { InputHTMLAttributes } from 'react';
import { fieldClass } from './fieldClass';

const GameInput = (props: InputHTMLAttributes<HTMLInputElement>) => {
  return <input className={fieldClass} {...props} />;
};

export default GameInput;
