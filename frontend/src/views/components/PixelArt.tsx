import Image from "next/image";
import type { CSSProperties } from "react";

const img = "[image-rendering:pixelated]";

interface PixelArtProps {
  src: string;
  hoverSrc?: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
}

export default function PixelArt({ src, hoverSrc, size = 16, className = "", style }: PixelArtProps) {
  if (!hoverSrc)
    return <Image src={src} alt="" width={size} height={size} unoptimized style={style} className={`${img} inline-block ${className}`} />;
  return (
    <span className={`inline-flex ${className}`}>
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        unoptimized
        style={style}
        className={`${img} inline-block [.group:hover_&]:hidden`}
      />
      <Image
        src={hoverSrc}
        alt=""
        width={size}
        height={size}
        unoptimized
        loading="eager"
        className={`${img} hidden [.group:hover_&]:inline-block`}
      />
    </span>
  );
}

interface IconProps {
  size?: number;
  className?: string;
}

export function FolderIcon({ size = 16, className = "" }: IconProps) {
  return (
    <PixelArt
      src="/folder/closed.png"
      hoverSrc="/folder/open.png"
      size={size}
      className={className}
      style={{ translate: `${size / 16}px 0` }}
    />
  );
}

export function ToolboxIcon({ size = 16, className = "" }: IconProps) {
  return <PixelArt src="/toolbox/closed.png" hoverSrc="/toolbox/open.png" size={size} className={className} />;
}

export function ContactIcon({ size = 16, className = "" }: IconProps) {
  return <PixelArt src="/contact/closed.png" hoverSrc="/contact/open.png" size={size} className={className} />;
}

export function DownloadIcon({ size = 16, className = "" }: IconProps) {
  return <PixelArt src="/download/download1.svg" hoverSrc="/download/download2.svg" size={size} className={className} />;
}

export function DotIcon({ size = 16, className = "" }: IconProps) {
  return <PixelArt src="/dot/dot.svg" size={size} className={className} />;
}

export function FlowerIcon({ size = 16, className = "" }: IconProps) {
  return <PixelArt src="/flower/flower.svg" size={size} className={className} />;
}

export function HomeIcon({ size = 16, className = "" }: IconProps) {
  return <PixelArt src="/home/home.svg" size={size} className={className} />;
}

export function ResumeIcon({ size = 16, className = "" }: IconProps) {
  return <PixelArt src="/resume/icon.png" size={size} className={className} />;
}
