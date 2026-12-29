import { formatUnreadCountsMarkdown } from "../dist/index.js";

console.log(
  formatUnreadCountsMarkdown({
    notifications: 3,
    rooms: 1,
    actions: 2,
  }),
);
