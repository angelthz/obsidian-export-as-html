import { App, TFile } from "obsidian";
import { FormatText } from "src/utils/FormatText";


//create a html content
/*
    - libros
        - programacion
            - java core
                - file1.md
                - file2.md
                - file3.md
*/

export interface Tree {
    directory: string;
    files: string[];
}

export class DirectoryTreeHeaders {
    private source: TFile;
    private headers: HTMLElement;
    private app: App;

    /**
     * 
     * @param app 
     * @param source 
     */
    constructor(app: App) {
        this.app = app;
    }


    private orderFileList(a: string, b: string): number {
        let regex = /^\d+/
        //compara by file name, if file name (a or b) inits with a number
        if (regex.test(a) && regex.test(b))
            return Number.parseInt(regex.exec(a)![0]) - Number.parseInt(regex.exec(b)![0])
        else //alphabetic compare
            return a.localeCompare(b);
    }


    private getFileList(): { activeFile: string, directories: string[], files: string[] } {
        let fileName: string = this.source.basename;
        let vaultPath: string = this.source.parent!.path;
        let directories: string[] = vaultPath === "/" ? ["/"] : vaultPath.split("/");
        let markdownFiles: TFile[] = this.app.vault.getMarkdownFiles();
        let filteredFiles: string[] = markdownFiles.filter(md => md.parent?.path === vaultPath).map(md => md.basename).sort(this.orderFileList);
        return {
            activeFile: fileName,
            directories,
            files: filteredFiles
        };
    }


    private buildHeader(level: number, content: string, id: string, classList: string[]): HTMLElement {
        let header = document.createElement(`h${level}`);
        header.textContent = content;
        header.className = classList.join(" ");
        if (id !== "")
            header.id = id;
        return header;
    }

    private buildHeaders() {
        let { activeFile, directories, files } = this.getFileList();
        let temp = document.createElement("div");
        let count = directories.length + 1;;
        for (let i = 0; i < directories.length; i++) {
            let header = this.buildHeader(i + 1, directories[i], FormatText.title(directories[i]), ["folder"]);
            temp.appendChild(header);
        }

        for (let i = 0; i < files.length; i++) {
            let clases = activeFile === files[i] ? "is-active file" : "file";
            let header = this.buildHeader(count, files[i], FormatText.title(files[i]) + ".html", [clases]);
            temp.appendChild(header);
        }

        this.headers = temp;
    }


    public buildDirectoryHeaders(file: TFile): HTMLElement {
        this.source = file;
        this.buildHeaders();
        return this.headers;
    }
}

