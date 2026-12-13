/* eslint-disable react/prop-types */
import { FaMinus, FaPlus } from "react-icons/fa6";

// − [ n ] +  bounded to [min, max].
const QuantityStepper = ({ value, onChange, min = 1, max = 1, disabled = false }) => {
  const set = (n) => onChange(Math.min(Math.max(n, min), Math.max(max, min)));
  return (
    <div className="inline-flex items-center rounded-full border border-base-300 bg-base-100 shadow-sm">
      <button
        type="button"
        className="btn btn-ghost btn-circle btn-sm m-1"
        onClick={() => set(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <FaMinus />
      </button>
      <input
        type="number"
        inputMode="numeric"
        className="w-12 bg-transparent text-center text-lg font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => set(Number.parseInt(e.target.value, 10) || min)}
        aria-label="Quantity"
      />
      <button
        type="button"
        className="btn btn-ghost btn-circle btn-sm m-1"
        onClick={() => set(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <FaPlus />
      </button>
    </div>
  );
};

export default QuantityStepper;
