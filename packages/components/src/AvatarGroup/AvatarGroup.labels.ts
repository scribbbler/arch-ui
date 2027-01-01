export interface AvatarGroupWords {
  /** What screen readers hear for the number at the end, such as "+3". */
  more: (count: number) => string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const AVATAR_GROUP_WORDS: AvatarGroupWords = {
  more: (count) => `${count} more`,
};
