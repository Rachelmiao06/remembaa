// The three steps as one picture: a photo, the bottles lifted out of it, the day they land in.
// Built only from the product cutouts in public/assets/products/. No photo of anyone's table, nothing drawn on a label.
import { ProductSlot } from "@/components/ProductSlot";
import { COPY, TYPE } from "./content";
import { Icon } from "./parts";
import css from "./demo.module.css";

const c = COPY.add;
/** Left to right. The brown bottle stands behind the other two in the photo. */
const BOTTLES = ["omega", "multivitamin", "theanine"] as const;

export function Demo() {
  const cap = `mt-2.5 block text-center ${TYPE.secondary} text-ink!`;
  const arrow = <span aria-hidden="true" className={css.arrow}><Icon name="arrow" className="size-full" /></span>;
  return (
    <div className={css.box}>
      <ol aria-label={c.stepsLabel} className={css.strip}>
        <li>
          <span aria-hidden="true" className={`${css.stage} ${css.photo}`}>
            {BOTTLES.map((id) => <span key={id} className={`${css.stand} ${css[id]}`}><ProductSlot id={id} className={css.fill} /></span>)}
          </span>
          <span className={cap}>{c.steps[0]}</span>
        </li>
        <li aria-hidden="true">{arrow}</li>
        <li>
          <span aria-hidden="true" className={`${css.stage} ${css.shelf}`}>
            {BOTTLES.map((id) => <span key={id} className={`${css.cut} ${css[id]}`}><ProductSlot id={id} className={css.fill} /></span>)}
          </span>
          <span className={cap}>{c.steps[1]}</span>
        </li>
        <li aria-hidden="true">{arrow}</li>
        <li>
          <span aria-hidden="true" className={`${css.stage} ${css.day}`}>
            <span className={css.line} />
            {["08:30", "19:00"].map((t) => <span key={t} className={css.stop}><span className={css.dot} /><span className={css.time}>{t}</span></span>)}
          </span>
          <span className={cap}>{c.steps[2]}</span>
        </li>
      </ol>
    </div>
  );
}

/** The five demo bottles in one photo, for the moment it turns into the list. Same cutouts, same table. */
export function GroupPhoto({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`${css.group} ${className}`}>
      {["biosil", "magnesium", "multivitamin", "omega", "theanine"].map((id) => <span key={id} className={css.stand}><ProductSlot id={id} className={css.fill} /></span>)}
    </div>
  );
}
