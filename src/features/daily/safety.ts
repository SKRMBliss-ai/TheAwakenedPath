/**
 * Signs that someone may be at risk. Checked on this device BEFORE their words
 * go anywhere, on every box a person can type or speak into. When it matches we
 * stop the exercise and show people to call.
 */
const SIGNS: RegExp[] = [
  /kill(?:ing)? myself/,
  /end(?:ing)? (?:my life|it all)/,
  /take my (?:own )?life/,
  /suicid/,
  /(?:hurt|harm|cut)(?:ting)? myself/,
  /self[- ]?harm/,
  /(?:don'?t|do not|no longer) (?:want(?:ing)?|wish) to (?:live|be alive|exist|wake up)/,
  /want(?:ed)? to die\b/,
  /wish i (?:was|were) dead/,
  /better off (?:dead|without me)/,
  /no (?:reason|point) (?:to|in) liv(?:e|ing)/,
  /(?:can'?t|cannot) go on(?: like this| any ?more| living|\s*(?:[.!,]|$))/,
  /\boverdos(?:e|ing)/,
  /\bmar(?:na| ja+na) (?:chaht[aie]|hai)\b/,
];

export const isCrisis = (text: string): boolean => {
  const t = text.toLowerCase().replace(/[’‘]/g, "'");
  return SIGNS.some((sign) => sign.test(t));
};
