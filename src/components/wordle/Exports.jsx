import raw from "../words_alpha.txt";

const response = await fetch(raw).then((r) => r.text());
export const allwords = response.split(/\r?\n/);
const fiveLetterWords = allwords.filter((word) => word.length === 5);
const minCeiled = Math.ceil(0);
const maxFloored = Math.floor(fiveLetterWords.length - 1);
export const randomIndex = Math.floor(
  Math.random() * (maxFloored - minCeiled) + minCeiled
);
export const wordOfTheDay = fiveLetterWords[randomIndex].toUpperCase();
//export const wordOfTheDay = "ROUGE";
console.log(wordOfTheDay);
export let WOTDletters = wordOfTheDay.split("");
export const words = new Set([]);
export const wordsnotyet = new Set([]);
export const wordsused = new Set([]);
export const validateguess = {
  1: "incorrect",
  2: "incorrect",
  3: "incorrect",
  4: "incorrect",
  5: "incorrect",
};

export const setValue = (element, value) => {
  /* manually trigger onchange */
  const valueSetter = Object.getOwnPropertyDescriptor(element, "value").set;
  const prototype = Object.getPrototypeOf(element);
  const prototypeValueSetter = Object.getOwnPropertyDescriptor(
    prototype,
    "value"
  ).set;
  if (valueSetter && valueSetter !== prototypeValueSetter) {
    prototypeValueSetter.call(element, value);
  } else {
    valueSetter.call(element, value);
  }

  element.dispatchEvent(new Event("input", { bubbles: true }));
};

export const getCurrentInput = () => {
  return document.querySelector("input:not([disabled])");
};
export const getGuess = (e) => {
  let wordguess = "";
  const guess = e.parentNode.parentNode.querySelectorAll(".front");
  for (let chara of guess) {
    wordguess += chara.value;
  }

  return wordguess;
};
