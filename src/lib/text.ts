/** Text from a file or from the network on one line, cut to `max`, without what a terminal would obey. */
export const plain = (text: string, max = 500) =>
  // oxlint-disable-next-line no-control-regex
  text.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").slice(0, max);
