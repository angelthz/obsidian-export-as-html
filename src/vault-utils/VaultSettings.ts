import { App, normalizePath } from "obsidian";
import { ObsidianFiles } from "./FileManager";

export interface CssTheme {
    name: string;
    path: string;
}

export interface Snippet {
    name: string;
    path: string;
}

export interface Plugin {
    name: string;
    path: string;
}

export interface CssContent {
    name: string;
    css: string;
}


export interface VaultSettings {
    cssTheme: CssTheme;
    theme: string;
    showRibbon: boolean;
    interfaceFontFamily: string;
    textFontFamily: string;
    baseFontSize: number,
    enabledCssSnippets: Snippet[];
    accentColor: string;
    enabledPlugins: Plugin[];
}


export class ObsidianSettings {
    public settings: VaultSettings;
    public reader: ObsidianFiles;

    constructor(app: App) {
        this.reader = new ObsidianFiles(app);
        //@ts-ignore
        this.settings = { ...app.vault.config }
        this.settings.cssTheme = this.getThemePath(app);
        this.settings.enabledCssSnippets = this.getSnippets(app);
        this.settings.enabledPlugins = this.getPlugins(app);
    }

    private getThemePath(app: App): CssTheme {
        // @ts-ignore
        let theme = app.vault.config.cssTheme;
        return {
            name: theme,
            path: theme === "" ? "" : normalizePath(app.vault.configDir + "/themes/" + theme + "/theme.css")
        };
    }

    private getSnippets(app: App): Snippet[] {
        //@ts-ignore
        return app.vault.config.enabledCssSnippets.map(snippet => {
            return {
                name: snippet,
                path: normalizePath(app.vault.configDir + "/snippets/" + snippet + ".css")
            }
        });
    }

    private getPlugins(app: App): Plugin[] {
        // @ts-ignore
        let plugins = Object.entries(app.plugins.plugins)
        let result: Plugin[] = [];
        plugins.forEach(plugin => {
            result.push({
                // @ts-ignore
                name: plugin[1].manifest.id,
                // @ts-ignore
                path: plugin[1].manifest.dir
            })
        })
        return result;
    }

    /**
     * get the current user settings
     * @returns 
     */
    public getSettings() {
        return this.settings;
    }

    /**
     * gets the user theme
     * @returns 
     */
    public async getUserTheme(): Promise<CssContent | null> {
        if (this.settings.cssTheme.name !== "" && this.settings.cssTheme.path !== "") {
            let content = await this.reader.readFile(this.settings.cssTheme.path);
            return { name: this.settings.cssTheme.name, css: content! };
        }
        else
            return null;
    }
    /**
     * gets all css from the enabled snippets
     * @returns 
     */
    public async getSnippetsContent(): Promise<CssContent[]> {
        let snippets: CssContent[] = [];
        for (let snippet of this.settings.enabledCssSnippets) {
            let result = await this.reader.readFile(snippet.path);
            snippets.push({ name: snippet.name, css: result! });
        }
        return snippets;
    }

    /**
     * gets all css from enabled plugins
     * @returns 
     */
    public async getPluginsContent(): Promise<CssContent[]> {
        let res: CssContent[] = [];
        for (let plugin of this.settings.enabledPlugins) {
            let files = await this.reader.readPath(plugin.path);
            let cssPaths = files.filter(file => file.includes(".css"));

            for (let path of cssPaths) {
                let result = await this.reader.readFile(path);
                res.push({ name: plugin.name, css: result! });
            }
        }
        return res;
    }
}

