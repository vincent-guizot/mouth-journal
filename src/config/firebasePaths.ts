/** TownHall application namespace; never write to the legacy users root. */
export const userFirestorePath = (userId: string): [string, ...string[]] =>
  ['apps', 'mouthjournal', 'users', userId];

export const userStoragePath = (userId: string): string => userFirestorePath(userId).join('/');
