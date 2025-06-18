
import React from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectDropdownProps<T extends string> {
  id?: string;
  options: ReadonlyArray<T> | SelectOption[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
  labelClassName?: string;
  selectClassName?: string;
  getOptionLabel?: (optionValue: T) => string; 
}

const SelectDropdown = <T extends string,>({ 
  id,
  options, 
  value, 
  onChange, 
  label,
  className = '',
  labelClassName = 'block text-sm font-medium text-slate-300 mb-1',
  selectClassName = 'w-full bg-slate-700 border border-slate-600 text-slate-100 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm',
  getOptionLabel 
}: SelectDropdownProps<T>) => {
  
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value as T);
  };

  const renderOption = (option: T | SelectOption): React.ReactNode => {
    if (typeof option === 'string') {
      return <option key={option} value={option}>{getOptionLabel ? getOptionLabel(option) : option}</option>;
    }
    return <option key={option.value} value={option.value}>{option.label}</option>;
  };

  return (
    <div className={className}>
      {label && <label htmlFor={id || label} className={labelClassName}>{label}</label>}
      <select 
        id={id || label}
        value={value} 
        onChange={handleChange}
        className={selectClassName}
      >
        {options.map(renderOption)}
      </select>
    </div>
  );
};

export default SelectDropdown;
    