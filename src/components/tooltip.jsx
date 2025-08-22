import { Link } from "react-router-dom";

const Tooltip = ({ item, index, className }) => {
  return (
    <Link
      key={index}
      to={item.url}
      className={`group relative flex gap-2 bg-gray-900 hover:bg-primary-me rounded-sm items-center w-full h-fit px-2 py-2 ${className}`}
    >
      <div
        className="w-[24px]"
        data-tooltip={item.name} // Tooltip content
      >
        {item.icons}
      </div>
      <span className="text-white hidden lg:flex">{item.name}</span>

      {/* Tooltip - hanya muncul saat teks hidden (layar kecil) */}
      <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 z-10 whitespace-nowrap rounded bg-black px-2 py-1 text-sm text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none lg:hidden">
        {item.name}
      </div>
    </Link>
  );
};

export default Tooltip;
