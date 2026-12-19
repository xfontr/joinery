export interface WordpressComment {
    id: number;
    parent: number;
    author_name: string;
    date_gmt: string;
    content: { rendered: string };
}
