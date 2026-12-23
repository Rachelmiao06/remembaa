export type IndexNumeralProps = {
  /** A number is padded to two digits (1 becomes 01) except at the "section" size. */
  value: number | string;
  /** "list" 46px regular; "section" 62px regular, for article sections; "feature" 104px black, for the lead item. */
  size?: "list" | "section" | "feature";
  className?: string;
};

/** A numeral used as an object: 01 to 04 in the Journal list, 1 2 3 in an article. */
export function IndexNumeral({ value, size = "list", className = "" }: IndexNumeralProps) {
  const text = typeof value === "number" && size !== "section" ? String(value).padStart(2, "0") : String(value);
  const cls = {
    list: "text-time font-normal",
    section: "text-section-no font-normal",
    feature: "-ml-1 text-index font-black tracking-index",
  }[size];
  return <span className={`block font-display lining-nums ${cls} ${className}`}>{text}</span>;
}
