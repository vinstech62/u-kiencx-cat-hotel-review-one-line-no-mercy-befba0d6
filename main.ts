import { mkdirSync, writeFileSync } from "node:fs";

const LINE =
  "Rented the warm spot by your laptop at dusk, but you rebooked my room to the dog by midnight — I'm leaving a one-star review and taking the fish.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", LINE, "utf8");