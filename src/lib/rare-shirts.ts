import { z } from "zod";

export const rareQuizQuestionSchema = z.object({
  prompt: z.string().trim().min(1).max(300),
  options: z.array(z.string().trim().min(1).max(160)).length(3),
  correct: z.number().int().min(0).max(2),
});

export const rareQuizSchema = z.array(rareQuizQuestionSchema).length(5);

export const publicRareQuizSchema = z.array(
  rareQuizQuestionSchema.omit({ correct: true }),
).length(5);

export type RareQuizQuestion = z.infer<typeof rareQuizQuestionSchema>;
export type PublicRareQuizQuestion = z.infer<typeof publicRareQuizSchema>[number];

export function readRareQuizForm(fd: FormData) {
  const questions = Array.from({ length: 5 }, (_, question) => ({
    prompt: String(fd.get(`quiz_${question}_prompt`) ?? ""),
    options: Array.from({ length: 3 }, (_, option) =>
      String(fd.get(`quiz_${question}_option_${option}`) ?? ""),
    ),
    correct: fd.get(`quiz_${question}_correct`) === "1" ? 1
      : fd.get(`quiz_${question}_correct`) === "2" ? 2
        : fd.get(`quiz_${question}_correct`) === "0" ? 0 : -1,
  }));
  return rareQuizSchema.safeParse(questions);
}
