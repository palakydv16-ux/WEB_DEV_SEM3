import { extractTenDigits } from '../utils/phone.js';

export function PhoneInputField({
  id = 'phone-input',
  label = 'Phone Number',
  value,
  onChange,
  required = true,
  disabled = false,
  placeholder = '10-digit mobile number',
  hint = '',
}) {
  const handleChange = (e) => {
    const raw = e.target.value;
    // Allow pasting +91XXXXXXXXXX seamlessly while keeping direct validation accurate
    const trimmed = raw.trim();
    if (/^\+?91[\s-]*[6-9]\d{9}$/.test(trimmed)) {
      onChange(extractTenDigits(trimmed));
      return;
    }
    onChange(raw);
  };

  return (
    <div className="field-group">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="phone-input-wrap">
        <span className="phone-prefix-badge" aria-hidden="true">
          +91
        </span>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={14}
          className="input-field input-field--rect phone-input-control"
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          required={required}
          disabled={disabled}
        />
      </div>
      {hint && <span className="phone-field-hint">{hint}</span>}
    </div>
  );
}
