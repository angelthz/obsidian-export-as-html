import DefaultTheme from "../assets/default-theme.txt.css";
import ExtraCSS from "../assets/extra-css.txt.css";
import SetupCodeJS from "../assets/setup-settings.txt";
import PageCodeJS from "../assets/app.txt";
import WebPageTemplate from "../assets/template.txt.html";
import { CssContent } from "src/vault-utils/VaultSettings";
import { FormatText } from "src/utils/FormatText";
import { minify } from "html-minifier-terser";

export enum Theme {
    LIGHT = "theme-light",
    DARK = "theme-dark"
}

export interface WebPageOptions {
    lang?: string;
    title?: string;
}

export interface WebPageContent {
    directoryToc: HTMLElement;
    content: HTMLElement;
    contentToc: HTMLElement;
}

export interface WebPageExtras {
    snippetsCSS?: CssContent[] | null;
    pluginsCSS?: CssContent[] | null;
    customTheme?: CssContent | null;
}

export class WebPage {
    private source: WebPageContent;
    private output: HTMLElement;
    private options: WebPageOptions;
    private extras: WebPageExtras;

    constructor(content: HTMLElement, contentToc: HTMLElement, directoryToc: HTMLElement, options?: WebPageOptions, extras?: WebPageExtras) {
        const defaultOptions: WebPageOptions = {
            lang: "en",
            title: "Unknown Title",
        };
        this.options = { ...defaultOptions, ...options };
        this.source = { directoryToc, content, contentToc };
        this.extras = { ...extras };
        this.build();
        // this.init();
    }

    private init() {
        this.output = document.createElement("html");
        this.output.innerHTML = WebPageTemplate;
        this.output.lang = this.options.lang!;
        this.output.querySelector("head title")!.textContent = this.options.title!;
        this.output.querySelector("head")?.insertAdjacentHTML("beforeend", `<style>${DefaultTheme}</style>`);
        this.output.querySelector("head")?.insertAdjacentHTML("beforeend", `<style>${ExtraCSS}</style>`);
        this.output.querySelector("body")?.insertAdjacentHTML("afterbegin", `<script>${SetupCodeJS}</script>`)
        this.output.querySelector("body")?.insertAdjacentHTML("beforeend", `<script>${PageCodeJS}</script>`)
    }

    public setTitle(title: string): void {
        this.output.querySelector("head title")!.textContent = title;
    }

    public setLang(lang: string): void {
        this.output.querySelector("html")!.lang = lang;
    }

    private setDirectoryToc() {
        this.output.querySelector(".files-toc")?.insertAdjacentHTML("afterbegin", this.source.directoryToc.innerHTML);
    }

    private setMarkdown() {
        this.output.querySelector(".markdown-content")?.insertAdjacentHTML("afterbegin", this.source.content.innerHTML);
    }

    private setContentToc() {
        this.output.querySelector(".content-toc")?.insertAdjacentHTML("afterbegin", this.source.contentToc.innerHTML);
    }

    private setCustomTheme(): void {
        let name = this.extras.customTheme?.name;
        let css = FormatText.EncodeTheme(this.extras.customTheme?.css!);
        if (this.extras && name != "" && css != "")
            this.output.querySelector("head")?.insertAdjacentHTML("beforeend", `<style class="custom-theme" id="${FormatText.toKebabCase(name!)}">${css}</style>`)
    }

    private setSnippets() {
        if (this.extras && this.extras.snippetsCSS) {
            this.extras.snippetsCSS.forEach(snippet => {
                this.output.querySelector("head")?.insertAdjacentHTML("beforeend", `<style class="snippet-css" id="${FormatText.toKebabCase(snippet.name)}">${snippet.css}</style>`)
            });
        }
    }
    private setPlugins() {
        if (this.extras && this.extras.pluginsCSS) {
            this.extras.pluginsCSS.forEach(plugin => {
                this.output.querySelector("head")?.insertAdjacentHTML("beforeend", `<style class="plugin-css" id="${FormatText.toKebabCase(plugin.name)}">${plugin.css}</style>`)
            });
        }
    }

    public getSource(): WebPageContent {
        return this.source;
    }

    public getTitle(): string | undefined {
        return this.options.title;
    }

    public getLiveOutput(): HTMLElement {
        return this.output;
    }

    public getStaticOutput(): string {
        return this.output.outerHTML;
    }

    /**
     * 
     * @param html 
     * @param extras 
     * @returns 
     */
    public build(): void {
        this.init();
        this.setMarkdown();
        this.setDirectoryToc();
        this.setContentToc();
        this.setCustomTheme();
        this.setPlugins();
        this.setSnippets();
    }
}