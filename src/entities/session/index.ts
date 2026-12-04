// Public API of the session entity: MDX blocks passed to session content as `components`.
import Figure from "./ui/blocks/Figure.astro";
import Hint from "./ui/blocks/Hint.astro";
import Problem from "./ui/blocks/Problem.astro";
import Remark from "./ui/blocks/Remark.astro";
import Solution from "./ui/blocks/Solution.astro";
import Theorem from "./ui/blocks/Theorem.astro";

export const sessionBlocks = { Problem, Hint, Solution, Remark, Theorem, Figure };
