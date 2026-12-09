import type { ReactNode } from "react";
import type { WindowTheme } from "@/models/portfolio";

const barTheme: Record<WindowTheme, string> = {
  default: "bg-bar text-white",
  alt: "bg-bar2 text-ink",
  mint: "bg-mint text-ink",
};

const barButton =
  "w-[26px] h-[26px] border-2 border-edge rounded-[7px] bg-white font-pixel text-[15px] leading-none cursor-pointer text-ink hover:bg-sun coarse:w-[34px] coarse:h-[34px] coarse:text-[18px] phone:w-[38px] phone:h-[38px] phone:text-[19px] phone:rounded-[10px]";

const defaultPadding =
  "pt-[18px] px-5 pb-5 tablet:pt-4 tablet:px-[18px] tablet:pb-[18px] @max-[360px]:pt-3.5 @max-[360px]:px-3.5 @max-[360px]:pb-4";

const resizeHandles: [dir: string, className: string][] = [
  ["n", "top-[-5px] inset-x-3 h-2.5 cursor-ns-resize"],
  ["s", "bottom-[-5px] inset-x-3 h-2.5 cursor-ns-resize"],
  ["e", "right-[-5px] inset-y-3 w-2.5 cursor-ew-resize"],
  ["w", "left-[-5px] inset-y-3 w-2.5 cursor-ew-resize"],
  ["nw", "top-[-5px] left-[-5px] size-4 cursor-nwse-resize"],
  ["se", "bottom-[-5px] right-[-5px] size-4 cursor-nwse-resize"],
  ["ne", "top-[-5px] right-[-5px] size-4 cursor-nesw-resize"],
  ["sw", "bottom-[-5px] left-[-5px] size-4 cursor-nesw-resize"],
];

interface WindowProps {
  id: string;
  taskTitle: string;
  barLabel: string;
  closeLabel: string;
  theme?: WindowTheme;
  backToProjects?: boolean;
  widthClassName?: string;
  contentClassName?: string;
  paddingClassName?: string;
  children: ReactNode;
}

export default function Window({
  id,
  taskTitle,
  barLabel,
  closeLabel,
  theme = "default",
  backToProjects = false,
  widthClassName = "w-[440px]",
  contentClassName = "",
  paddingClassName = defaultPadding,
  children,
}: WindowProps) {
  const titleId = `t-${id.replace(/^p-/, "")}`;
  return (
    <section
      id={id}
      data-title={taskTitle}
      role="dialog"
      aria-labelledby={titleId}
      className={`win group/win @container absolute ${widthClassName} data-active:outline-1 data-active:outline-solid data-active:outline-edge data-resizing:-translate-x-0.5 data-resizing:-translate-y-0.5 data-resizing:shadow-[9px_9px_0_var(--color-edge)] before:absolute before:-inset-2 before:rounded-[18px] before:border-2 before:border-dashed before:border-bar before:pointer-events-none before:hidden before:[clip-path:polygon(0_0,100%_0,100%_15px,15px_15px,15px_100%,0_100%)] data-resizing:before:block after:absolute after:-inset-2 after:rounded-[18px] after:border-2 after:border-dashed after:border-lilac after:pointer-events-none after:hidden after:[clip-path:inset(15px_0_0_15px)] data-resizing:after:block motion-safe:[transition:translate_.22s_cubic-bezier(.34,1.56,.64,1),box-shadow_.22s_cubic-bezier(.34,1.56,.64,1)] max-w-[calc(100vw/var(--zoom,1)-24px)] max-h-[calc(100dvh/var(--zoom,1)-76px)] bg-win border-2 border-edge rounded-[12px] shadow-6 hidden data-[state=open]:flex flex-col motion-safe:data-[state=open]:animate-pop phone:fixed! phone:left-[10px]! phone:right-[10px]! phone:top-[calc(38px+env(safe-area-inset-top))]! phone:bottom-[calc(96px+env(safe-area-inset-bottom))]! phone:w-auto! phone:h-auto! phone:max-w-none phone:max-h-none phone:rounded-[18px] phone:motion-safe:data-[state=open]:animate-sheet`}
    >
      {resizeHandles.map(([dir, className]) => (
        <div key={dir} data-resize={dir} aria-hidden="true" className={`absolute z-10 touch-none ${className} phone:hidden`} />
      ))}
      <div
        aria-hidden="true"
        className="absolute right-1 bottom-1 size-2.5 pointer-events-none opacity-40 origin-bottom-right bg-[radial-gradient(var(--color-edge)_1px,transparent_1.5px)] bg-size-[4px_4px] [clip-path:polygon(100%_0,100%_100%,0_100%)] group-hover/win:opacity-70 group-data-resizing/win:opacity-100 group-data-resizing/win:scale-140 motion-safe:[transition:opacity_.15s,scale_.22s_cubic-bezier(.34,1.56,.64,1)] phone:hidden"
      />
      <span
        data-size
        aria-hidden="true"
        className="absolute right-4 bottom-4 z-20 pointer-events-none font-pixel text-[13px] text-white bg-ink px-2.5 py-1 rounded-[7px] shadow-[3px_3px_0_var(--color-bar2)] whitespace-nowrap opacity-0 scale-70 origin-bottom-right group-data-resizing/win:opacity-100 group-data-resizing/win:scale-100 motion-safe:[transition:opacity_.12s,scale_.22s_cubic-bezier(.34,1.56,.64,1)] phone:hidden"
      />
      <div
        className={`titlebar flex items-center justify-between py-1.5 pr-2 pl-3 border-b-2 border-edge rounded-t-[10px] cursor-grab select-none touch-none ${barTheme[theme]} coarse:py-2 coarse:pr-2.5 coarse:pl-3 phone:rounded-t-[16px] phone:cursor-default phone:py-2 phone:pr-2.5 phone:pl-3.5`}
      >
        <span id={titleId} className="font-pixel text-[15px] truncate min-w-0 coarse:text-[16px]">
          {barLabel}
        </span>
        <div className="btns flex flex-none gap-1.5 ml-2">
          {backToProjects && (
            <button data-back aria-label="back to projects" className={`${barButton} hidden phone:inline-grid phone:place-items-center`}>
              ‹
            </button>
          )}
          <button data-close aria-label={closeLabel} className={barButton}>
            ×
          </button>
        </div>
      </div>
      <div
        className={`content overflow-auto ${paddingClassName} [&_p+p]:mt-[10px] outline-none focus-visible:outline-3 focus-visible:outline-focus focus-visible:-outline-offset-3 grow min-h-0 phone:flex-1 ${contentClassName}`}
        tabIndex={-1}
      >
        {children}
      </div>
    </section>
  );
}
