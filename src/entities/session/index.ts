// Public API of the session entity: types, data access and MDX blocks passed to session content as `components`.
import Figure from "./ui/blocks/Figure.astro";
import Hint from "./ui/blocks/Hint.astro";
import Problem from "./ui/blocks/Problem.astro";
import Remark from "./ui/blocks/Remark.astro";
import Solution from "./ui/blocks/Solution.astro";
import Theorem from "./ui/blocks/Theorem.astro";

export type { Difficulty, LiteratureItem, Session } from "./model/types";
export { getSessions, getSession, getLatestSession, renderSession } from "./api/get-sessions";

export const sessionBlocks = { Problem, Hint, Solution, Remark, Theorem, Figure };
