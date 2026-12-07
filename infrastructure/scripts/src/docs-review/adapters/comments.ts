import { assertNotFlagLike } from "../../shared/adapters/exec.ts";
import { gh } from "../../shared/adapters/gh.ts";
import type { Comment } from "../domain/comment.ts";

interface ApiComment {
    id: number;
    user: { login: string } | null;
    body: string | null;
}

const base = (repo: string): string => `repos/${assertNotFlagLike(repo, "repository")}/issues`;

export const listComments = (repo: string, pr: string): Comment[] => {
    const pages = JSON.parse(
        gh("api", "--paginate", "--slurp", `${base(repo)}/${assertNotFlagLike(pr, "PR")}/comments`),
    ) as ApiComment[][];
    return pages.flat().map(({ id, user, body }) => ({
        id,
        author: user?.login ?? "",
        body: body ?? "",
    }));
};

export const createComment = (repo: string, pr: string, body: string): void => {
    gh("api", `${base(repo)}/${assertNotFlagLike(pr, "PR")}/comments`, "-f", `body=${body}`);
};

export const updateComment = (repo: string, id: number, body: string): void => {
    gh("api", "--method=PATCH", `${base(repo)}/comments/${id}`, "-f", `body=${body}`);
};

export const deleteComment = (repo: string, id: number): void => {
    gh("api", "--method=DELETE", `${base(repo)}/comments/${id}`);
};
