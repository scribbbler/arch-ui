/** Hills behind a lake, with light and dark parts. For stories that show something on a picture. */
export const photo =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 800 520%22%3E%3Cdefs%3E%3ClinearGradient id=%22s%22 x2=%220%22 y2=%221%22%3E%3Cstop stop-color=%22%237fa3b8%22/%3E%3Cstop offset=%221%22 stop-color=%22%23fdf3df%22/%3E%3C/linearGradient%3E%3ClinearGradient id=%22w%22 x2=%220%22 y2=%221%22%3E%3Cstop stop-color=%22%23e9ecdf%22/%3E%3Cstop offset=%221%22 stop-color=%22%232f4a55%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill=%22url(%23s)%22 d=%22M0 0h800v320H0z%22/%3E%3Ccircle cx=%22600%22 cy=%22110%22 r=%2246%22 fill=%22%23fffaf0%22/%3E%3Cpath fill=%22%238fa3a0%22 d=%22M0 250l130-110 110 80 150-140 170 150 110-70 130 100v80H0z%22/%3E%3Cpath fill=%22%234c6a5c%22 d=%22M0 290q120-70 260-20t280-10 260 10v60H0z%22/%3E%3Cpath fill=%22url(%23w)%22 d=%22M0 320h800v200H0z%22/%3E%3Cpath fill=%22none%22 stroke=%22%23fffaf0%22 stroke-width=%224%22 opacity=%22.6%22 d=%22M520 352h170M555 376h110M580 400h60%22/%3E%3Cpath fill=%22%231d2b22%22 d=%22M0 520V410q90-40 210 10t250 40 340-30v90z%22/%3E%3Cpath fill=%22%231d2b22%22 d=%22M70 430l34-150 34 150zM130 440l26-110 26 110z%22/%3E%3C/svg%3E';

/** Two people, drawn here, so the stories need no internet. */
const person = (background: string, hair: string, skin: string, clothes: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${background}"/><path d="M26 58V40a22 22 0 0 1 44 0v18z" fill="${hair}"/><path d="M12 96c0-20 16-28 36-28s36 8 36 28z" fill="${clothes}"/><path d="M40 56h16v14a8 8 0 0 1-16 0z" fill="${skin}"/><ellipse cx="48" cy="44" rx="15" ry="18" fill="${skin}"/><path d="M32 42c2-14 10-18 16-18s15 5 16 18c-8-2-13-5-16-10-3 5-8 8-16 10z" fill="${hair}"/></svg>`,
  )}`;
export const portrait = person('#d9e8d2', '#3a2418', '#c98f6b', '#2f5d50');
export const secondPortrait = person('#f3dcc6', '#1c1c1c', '#8a5a3c', '#7a2e1d');
