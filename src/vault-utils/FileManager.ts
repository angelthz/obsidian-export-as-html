import { App, normalizePath } from "obsidian";

export enum Directories {
    PLUGINS = "plugins",
    SNIPPETS = "snippets",
    THEMES = "themes",
}

export enum VaultFile {
    CONFIG = "config.json",
    SETTINGS = "settings.json",
    THEME = "theme.css",
    STYLES = "styles.css"
}

export class ObsidianFiles {
    private app: App;

    constructor(app: App) {
        this.app = app;
    }

    /**
     * read a file from a path
     * @param path 
     * @returns string
     */
    public async readFile(path: string): Promise<string | null> {
        try {
            let exists = await this.exists(path);

            if (exists) {
                let result = await this.app.vault.adapter.read(normalizePath(path));
                return result;
            }
            else
                return null;
        } catch (err) {
            console.error(err)
            throw err;
        }
    }

    /**
     * returns all files from a path
     * @param path 
     * @returns string[]
     */
    public async readPath(path: string): Promise<string[]> {
        try {
            let exists = await this.exists(path);
            if (exists) {
                let result = await this.app.vault.adapter.list(normalizePath(path));
                return result.files;
            }
            else
                return [];
        } catch (err) {
            console.error(err)
            throw err;
        }
    }

    public async exists(path: string, name = ""): Promise<boolean> {
        let res = this.app.vault.adapter.exists(normalizePath(path + "/" + name));
        return res;
    }
}