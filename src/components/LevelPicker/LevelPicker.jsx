import "./LevelPicker.css";
import { useEffect, useState } from "react";
import { LEVEL_OPTIONS } from "../../constants";
import { loadSubs } from "../../services/data";
import MultiSelect from "../MultiSelect";

const LevelPicker = ({ language, picked, onChange }) => {
  const [levels, setLevels] = useState([]);
  useEffect(() => {
    let live = true;
    setLevels([]);
    Promise.all(
      (LEVEL_OPTIONS[language] || []).map(async (l) => ({ ...l, subs: await loadSubs(language, l.value) }))
    ).then((r) => live && setLevels(r));
    return () => { live = false; };
  }, [language]);

  const [choice, setChoice] = useState({ language, ids: [] });
  const chosen = [...new Set([
    ...(choice.language === language ? choice.ids : []),
    ...picked.map((k) => Number(k.split(":")[0])),
  ])];

  const chooseLevels = (ids) => {
    setChoice({ language, ids });
    onChange(picked.filter((k) => ids.includes(Number(k.split(":")[0]))));
  };

  if (!levels.length) return null;
  return (
    <div className="level-picker">
      <MultiSelect label="Levels" selected={chosen} onChange={chooseLevels}
        groups={[{ options: levels.map((l) => ({ value: l.value, label: l.label })) }]} />
      <MultiSelect label="Sub levels" selected={picked} onChange={onChange}
        empty="Choose a level first"
        groups={levels.filter((l) => chosen.includes(l.value)).map((l) => ({
          title: l.label,
          options: l.subs.map((s) => ({ value: `${l.value}:${s}`, label: `${l.value}-${s}` })),
        }))} />
    </div>
  );
};
export default LevelPicker;
