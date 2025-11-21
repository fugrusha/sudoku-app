import '../styles/NumberPicker.css';

interface NumberPickerProps {
  onSelectNumber: (num: number) => void;
  onClear: () => void;
  selectedCell: { row: number; col: number } | null;
}

export default function NumberPicker({ onSelectNumber, onClear, selectedCell }: NumberPickerProps) {
  const numbers = [1, 2, 3, 4, 5, 6];
  const isDisabled = !selectedCell;

  return (
    <div className="number-picker-inline">
      <div className="number-grid">
        {numbers.map((num) => (
          <button
            key={num}
            className="number-button"
            onClick={() => onSelectNumber(num)}
            disabled={isDisabled}
          >
            {num}
          </button>
        ))}
      </div>
      <button
        className="clear-button"
        onClick={onClear}
        disabled={isDisabled}
      >
        Clear Cell
      </button>
    </div>
  );
}
