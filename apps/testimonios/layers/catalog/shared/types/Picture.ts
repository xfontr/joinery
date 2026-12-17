/** An image on the WordPress host, with its stored size when WordPress has it. */
export interface Picture {
    src: string;
    alt: string;
    width?: number;
    height?: number;
}
