export interface NodeType {
    el: Element | null;
    id: string | null;
    attribute: string;
    classList: string[];
    content: string;
    level: number;
    children: NodeType[];
    prev?: NodeType;
}

export interface OptionsType {
    attributes?: ("h1" | "h2" | "h3" | "h4" | "h5")[];
    containerClassName?: string;
    ordered?: boolean;
    containerSelector?: string;
    containerElement?: HTMLElement;
    contentSelector?: string;
    contentElement?: HTMLElement;
    returnObject?: boolean
    includeHash?: boolean,
}

export default class TableOfContents {
    content: HTMLElement | null;
    nodeList: NodeType[] | undefined;
    nodeObject: NodeType | null;
    markup: HTMLElement | null;
    options?: OptionsType;
    settings: OptionsType;

    constructor(options?: OptionsType) {
        const defaultOptions: OptionsType = {
            attributes: ["h1", "h2", "h3"],
            containerClassName: "toc",
            ordered: false,
            returnObject: false,
            containerSelector: "body",
            containerElement: undefined,
            contentSelector: "#content",
            contentElement: undefined,
            includeHash: true
        };
        this.settings = { ...defaultOptions, ...options };
        this.nodeList = [];
        this.nodeObject = null;
        this.markup = null;
        this.options = options;
        this.content = this.settings.contentElement || document.querySelector(
            this.settings.contentSelector as string
        );
    }

    public init = (contentElement: HTMLElement, options?: OptionsType): HTMLElement | null => {
        this.settings = { ...this.settings, ...options };
        this.options = { ...this.options, ...options };
        this.content = contentElement;
        this.findAllHeaders();
        this.createHierarchy();
        const markup = this.generateMarkup(this.nodeObject);
        markup?.querySelector("ul, ol")?.removeAttribute("class");
        return markup;
        // if (!this.settings.returnObject) {
        //     const container = this.settings.containerElement || document.querySelector(this.settings.containerSelector as string)
        //     if (container && markup) {
        //         container.append(markup);
        //     }
        // } else {
        //     return this.generateMarkup(this.nodeObject);
        //     // return this.nodeObject
        // }
    };

    private findAllHeaders = (): void => {
        const query = this.settings.attributes?.join(",") as string;
        const nodeList = this.content?.querySelectorAll("h1,h2,h3,h4,h5,h6");
        if (nodeList) {
            const nodeArray: NodeType[] = Array.from(nodeList).map((el) => {
                const attribute = el.tagName.toLowerCase();
                return {
                    el,
                    id: el.getAttribute("id"),
                    content: el.innerHTML,
                    attribute,
                    classList: Array.from(el.classList),
                    level: Number(attribute.toLowerCase().slice(-1)),
                    children: []
                };
            });

            this.nodeList = nodeArray?.filter((n) => n.id !== null);
        }
    };

    private createHierarchy = (): void => {
        if (this.nodeList?.length) {
            const rootNode: NodeType = {
                el: null,
                id: "appendix",
                attribute: "ul",
                classList: [],
                content: "Root",
                level: 0,
                children: []
            };

            let currentNode: NodeType = rootNode;

            for (let i = 0; i < this.nodeList.length; i++) {
                const node = this.nodeList[i];

                const newNode: NodeType = {
                    el: node.el,
                    id: node.id,
                    attribute: node.attribute,
                    classList: node.classList,
                    content: node.content,
                    level: node.level,
                    children: [],
                    prev: currentNode
                };

                if (newNode.level > currentNode.level) {
                    currentNode.children?.push(newNode);
                    currentNode = newNode;
                } else {
                    while (newNode.level <= currentNode.level && currentNode.level > 0) {
                        currentNode = currentNode.prev as NodeType;
                    }
                    currentNode.children?.push(newNode);
                    currentNode = newNode;
                }
            }
            this.nodeObject = rootNode;
        }
    };

    private generateAnchorMarkup(content: string, isCollapsible: boolean): string {
        let markup: string;
        if (isCollapsible) {
            markup = `
                <div class="tree-item-icon collapse-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="svg-icon right-triangle"><path d="M3 8L12 17L21 8"></path></svg>
                </div>          
                    <span class="tree-item-inner">${content}</span>
                </div>
            `;
        }
        else
            markup = `<span class="tree-item-inner">${content}</span>`;

        return markup;
    }

    private generateMarkup = (node: NodeType | null): HTMLElement | null => {
        // console.log("Has children " + node?.content + " " + node?.children.length)
        if (node === null) {
            return null;
        }
        let parent: HTMLElement = document.createElement("li");
        parent.classList.add("tree-item");
        parent.dataset.level = node.level.toString();
        if (node.level === 0) {
            parent = document.createElement("div");
            const className = this.settings.containerClassName;
            if (className) {
                parent.classList.add(className);
            }
        } else {
            const a = document.createElement("a");
            let isCollapsible = node.children.length > 0;
            a.append(node.content);
            if (this.options?.includeHash)
                a.setAttribute("href", `#${node.id}`);
            else
                a.setAttribute("href", `${node.id}`);
            a.className = Array.from(node.classList).join(" ") + " tree-item-self is-clickable";

            a.innerHTML = this.generateAnchorMarkup(node.content, isCollapsible);

            parent.append(a);
        }
        if (node.children.length > 0) {
            const list = document.createElement(this.settings.ordered ? "ol" : "ul");
            list.classList.add("tree-item-children")
            for (let n of node.children) {

                const ull = this.generateMarkup(n);
                if (ull) {
                    list.append(ull);
                }
            }
            parent.append(list);
        }
        return parent;
    };
}