import { App, arrayBufferToBase64, TFile } from "obsidian";

export class ImageBuilder {
    private static readonly EXTENSIONS = ['jpg', 'jpeg', 'png', 'bmp'];
    /**
         * Converts an image path to the image in base 64.
         *
         * Example of image path: app://80af27eb9c79555ea45e4c97f31cb3fa7726/C:/Users/kalvn/workspace/notes/dev/leon.png?1727120544660
         * @param imagePath The image path as returned by the MarkdownRenderer.
         * @returns The base 64 representation of the image.
         */
    public static async convertImageToBase64String(imagePath: string, app: App): Promise<string> {
        const vault = app.vault;
        const images = vault.getFiles().filter(file => ImageBuilder.EXTENSIONS.includes(file.extension));

        // console.log(images)
        // console.log(imagePath)

        const fileNameWithTimestamp = imagePath.split('/').at(-1);
        const fileName = fileNameWithTimestamp?.split('?').at(0);
        const timestamp = fileNameWithTimestamp?.split('?').at(1);

        let file: TFile | undefined;

        for (const image of images) {
            if (fileName !== undefined && timestamp !== undefined && image.name === decodeURIComponent(fileName) && image.stat.mtime === parseInt(timestamp)) {
                file = image;
                break;
            }
        }

        if (file === undefined) {
            console.error(`Could not find image [${imagePath}]. Skipping.`);
            return '';
        }

        // console.log(file)
        const buffer = await vault.adapter.readBinary(decodeURIComponent(file.path));
        return `data:image/png;base64,${arrayBufferToBase64(buffer)}`;
    }
}