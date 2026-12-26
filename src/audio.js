import { speak } from "./progress";

const url = (path) => `${process.env.PUBLIC_URL}/audio/${path}.mp3`;
export const sfx = (name) => new Audio(url(`sfx/${name}`)).play()?.catch(() => {});
// your recording if there is one, otherwise the browser voice
export const playWord = (term, lang) =>
  new Audio(url(`${lang}/${encodeURIComponent(term)}`)).play()?.catch(() => speak(term, lang));
