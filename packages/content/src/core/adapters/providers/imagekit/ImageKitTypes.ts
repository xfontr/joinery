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
