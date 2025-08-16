import { App, Component, MarkdownRenderer, MarkdownView, TFile } from "obsidian";
import { FormatHTML } from "./WebFormat";

export class MarkdownToHTML {
    private app: App;
    private component: Component;

    constructor(app: App, component: Component) {
        this.app = app;
        this.component = component;
    }

    private async render(markdownContent: string) {
        const rawHTML = document.body.createDiv();
        await MarkdownRenderer.render(this.app, markdownContent, rawHTML, ".", this.component);
        let formatedHTML = await FormatHTML.applyFormat(rawHTML, this.app);
        rawHTML.remove();
        return formatedHTML;
    }

    public async renderFromFile(source: TFile): Promise<HTMLElement> {
        let mdContent = await this.app.vault.cachedRead(source!);
        let rendered = await this.render(mdContent);
        return rendered;
    }

    public async renderFromView(source: MarkdownView): Promise<HTMLElement> {
        let rendered = await this.render(source.data);
        return rendered;
    }
}