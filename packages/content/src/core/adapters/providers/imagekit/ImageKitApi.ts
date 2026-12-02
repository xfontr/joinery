export const FILES_PATH = "/files";

// ImageKit refuses a larger limit with a 400
export const PAGE_LIMIT = 1000;

export interface ImageKitFile {
    type: "file";
    fileId: string;
    name: string;
    filePath: string;
    url: string;
    fileType: string;
    width?: number;
    height?: number;
    tags?: string[] | null;
    customMetadata?: Record<string, unknown>;
}

export interface ImageKitFolder {
    type: "folder";
    folderId: string;
    name: string;
    folderPath: string;
}

export type ImageKitItem = ImageKitFile | ImageKitFolder;
