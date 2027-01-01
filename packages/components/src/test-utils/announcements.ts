/** What the announcer has said and not yet taken away. See ../announcer. */
export const heard = () =>
  Array.from(document.querySelectorAll('.superui-announcer > div'), (line) => line.textContent);

/** Takes the regions out, so one test doesn't hear another. */
export const clearAnnouncer = () =>
  document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());
