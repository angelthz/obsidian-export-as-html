import { App, Component, MarkdownView, TFile } from "obsidian";
import { MarkdownToHTML } from "./MarkdownToHTML";
import { WebPage, WebPageOptions } from "./WebPage";
import { DirectoryTreeHeaders } from "src/toc/FilesTOC";
import TableOfContents from "src/toc/table-of-contents";
import { ObsidianSettings } from "src/vault-utils/VaultSettings";
import { ObsidianFiles } from "src/vault-utils/FileManager";
import { FormatText } from "src/utils/FormatText";



export class WebBuilder {
    //builders objs
    private htmlRenderer: MarkdownToHTML;
    private directoryTreeBuilder: DirectoryTreeHeaders;
    private tocBuilder: TableOfContents;
    private fileManager: ObsidianFiles;
    //props
    private vaultSettings: ObsidianSettings;


    constructor(app: App, component: Component) {
        this.htmlRenderer = new MarkdownToHTML(app, component);
        this.directoryTreeBuilder = new DirectoryTreeHeaders(app);
        this.fileManager = new ObsidianFiles(app);
        this.tocBuilder = new TableOfContents();
        this.vaultSettings = new ObsidianSettings(app);
    }

    public async build(md: TFile): Promise<WebPage> {
        //extract info from the mdfile
        let title: string = md.basename;
        //convert md content to html
        let contentAsHtml: HTMLElement = await this.htmlRenderer.renderFromFile(md);
        //build
        let directoryHeaders: HTMLElement = this.directoryTreeBuilder.buildDirectoryHeaders(md);
        //tocs
        //toc for md content
        let mdTOC = this.tocBuilder.init(contentAsHtml, { includeHash: true });
        //toc for file tree
        let fileTOC = this.tocBuilder.init(directoryHeaders, { includeHash: false });
        //get vault settings
        let settings = this.vaultSettings.getSettings();
        //get current theme
        let userTheme = await this.vaultSettings.getUserTheme();
        let snippets = await this.vaultSettings.getSnippetsContent();
        let plugins = await this.vaultSettings.getPluginsContent();

        //
        return new WebPage(
            contentAsHtml, mdTOC!, fileTOC!,
            { title, lang: "es" },
            { customTheme: userTheme, snippetsCSS: snippets, pluginsCSS: plugins }
        );
    }

}