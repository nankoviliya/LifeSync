import welcomeBanner from '@/assets/welcome-banner.svg';
import { cn } from '@/lib/utils';

interface WelcomeHeroProps {
  title: string;
  subtitle: string;
  className?: string;
}

export const WelcomeHero = ({
  title,
  subtitle,
  className,
}: WelcomeHeroProps) => (
  <div
    className={cn(
      'relative md:flex md:h-[clamp(195px,29vh,315px)] md:items-center md:overflow-hidden md:rounded-[24px] md:px-[4.5%] md:[@media(max-height:800px)]:h-[clamp(150px,24vh,192px)]',
      className,
    )}
  >
    <img
      src={welcomeBanner}
      alt=""
      aria-hidden="true"
      className="mb-5 block h-[clamp(105px,26vw,170px)] w-full object-cover object-right md:absolute md:inset-0 md:mb-0 md:h-full"
    />
    <div className="relative">
      <h1 className="m-0 mb-[7px] text-[clamp(27px,6.6vw,36px)] leading-[1.04] font-medium tracking-[-0.066em] text-balance wrap-anywhere md:mb-3.5 md:max-w-[24ch] md:text-[clamp(35px,3.8vw,56px)]">
        <span className="box-decoration-clone bg-linear-[90deg,#5C753B_0%,#266A5E_50%,#254863_100%] bg-clip-text pr-[0.066em] text-transparent opacity-[.82] md:opacity-100 lg:opacity-[.84] max-md:dark:bg-none max-md:dark:text-[#F1EEE6] max-md:dark:opacity-[.72]">
          {title}
        </span>
      </h1>
      <p className="m-0 text-[15px] leading-[1.45] md:max-w-[34ch] md:text-base md:leading-[1.45]">
        <span className="box-decoration-clone bg-linear-[90deg,#485D2F_0%,#1F564C_50%,#203D54_100%] bg-clip-text text-transparent opacity-[.82] md:opacity-100 max-md:dark:bg-none max-md:dark:text-[#BFBBB2] max-md:dark:opacity-[.86]">
          {subtitle}
        </span>
      </p>
    </div>
  </div>
);
