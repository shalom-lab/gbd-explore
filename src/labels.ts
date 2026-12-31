import { terms } from "./terms.json";
import { translate } from "./data";
export const original = (s: string) => {
  const english = translate(true)(s);
  const label = terms.find(
    (v) => v === english || v.endsWith("(" + english + ")"),
  );
  return label && s.includes("|") ? s.split("|")[0] + "|" + label : s;
};
