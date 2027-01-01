import logo from '../../assets/abrencare-logo.png';

export function BrandLogo({ size = 48, className = '' }) {
  return (
    <img
      className={`brandlogo ${className}`.trim()}
      src={logo}
      alt="AbrenCare"
      width={size}
      height={size}
      decoding="async"
    />
  );
}
