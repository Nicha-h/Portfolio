import PixelArt from "./PixelArt";

const img = "[image-rendering:pixelated]";

interface SlimeProps {
  size?: number;
  className?: string;
  animateOnHover?: boolean;
}

export default function Slime({ size = 32, className = "", animateOnHover = false }: SlimeProps) {
  if (animateOnHover)
    return <PixelArt src="/slime/slime.png" hoverSrc="/slime/slime.gif" size={size} className={className} />;
  return (
    <picture>
      <source srcSet="/slime/slime.gif" type="image/gif" />
      <img src="/slime/slime.png" alt="" width={size} height={size} className={`${img} inline-block ${className}`} />
    </picture>
  );
}
