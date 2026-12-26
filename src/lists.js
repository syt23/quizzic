const KEY = "quizzic.lists";
export const loadLists = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
export const saveLists = (l) => localStorage.setItem(KEY, JSON.stringify(l));
export const addToList = (name, { lang, term, english }) => {
  const lists = loadLists();
  const words = lists[name] || [];
  if (!words.some((w) => w.lang === lang && w.term === term && w.english === english))
    lists[name] = [...words, { lang, term, english }];
  saveLists(lists);
};
