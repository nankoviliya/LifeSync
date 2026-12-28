interface DataFactProps {
  label: string;
  value: string;
  isStrong?: boolean;
}

export const DataFact = ({ label, value, isStrong }: DataFactProps) => (
  <div className="flex min-w-0 flex-col gap-1.5 wrap-anywhere">
    <dt className="text-[13px] leading-[1.5] text-[#5b594f] md:text-sm md:leading-[1.5] dark:text-[#c6c8c0]">
      {label}
    </dt>
    <dd
      className={`text-[15px] leading-[1.35] ${isStrong ? 'font-bold md:text-lg md:leading-[1.35]' : 'font-semibold md:text-[17px]'}`}
    >
      {value}
    </dd>
  </div>
);
