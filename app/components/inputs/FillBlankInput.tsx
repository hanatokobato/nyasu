import React, { useCallback } from 'react';
import { useForm } from 'react-hook-form';

interface IProps {
  value?: string;
  numOfChars: number;
  onChange?: (val: string[]) => void;
  onSubmit?: any;
  readOnly?: boolean;
}

const FillBlankInput = ({
  numOfChars,
  onChange,
  onSubmit,
  value,
  readOnly,
}: IProps) => {
  const values: Record<string, string> = value
    ? value.split('').reduce((a, v, i) => ({ ...a, [`character-${i}`]: v }), {})
    : Array.from(Array(numOfChars).keys()).reduce(
        (a, v, i) => ({ ...a, [`character-${i}`]: '' }),
        {}
      );
  const { register, getValues, setFocus, setValue } = useForm({
    values,
  });

  const inputChangeHandler = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.value) {
        setFocus(`character-${Number(e.target.name.split('-')[1]) + 1}`);
        setValue(e.target.name, e.target.value);
      } else {
        setValue(e.target.name, '');
      }
      const values = getValues();
      if (onChange) onChange(Object.values(values));
    },
    [getValues, onChange, setFocus, setValue]
  );

  const keyDownHandler = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      const target = e.target as HTMLInputElement;
      // readOnly blocks typing, not this: it empties the previous box in code.
      if (!readOnly && !target.value && e.key === 'Backspace') {
        setFocus(`character-${Number(target.name.split('-')[1]) - 1}`);
        setValue(`character-${Number(target.name.split('-')[1]) - 1}`, '');
        const values = getValues();
        if (onChange) onChange(Object.values(values));
      }

      if (e.key === 'Enter') {
        onSubmit();
        setFocus('character-0');
      }
    },
    [setFocus, setValue, getValues, onChange, onSubmit, readOnly]
  );

  return (
    <div className="rounded-card bg-white px-5 py-4 text-center shadow-card">
      {/* With a single box, Enter submits the form and the page reloads.
          keyDownHandler already checks the answer. */}
      <form onSubmit={(e) => e.preventDefault()}>
        {Array.from(Array(numOfChars).keys()).map((i) => (
          <input
            key={`input-${i}`}
            {...register(`character-${i}`)}
            className="mx-0.5 h-10 w-7 border-0 border-b-4 border-line bg-transparent pb-1 text-center text-xl text-navy focus:border-navy focus:outline-none"
            maxLength={1}
            readOnly={readOnly}
            // Each box is a field of its own, which a phone keyboard may start
            // with a capital.
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={inputChangeHandler}
            onKeyDown={keyDownHandler}
            autoFocus={i === 0}
          />
        ))}
      </form>
    </div>
  );
};

export default FillBlankInput;
