import { ImageBuilder } from "src/utils/ImageBuild";
import { App } from "obsidian";
import { FormatText } from "src/utils/FormatText";

enum ProgramminLanguajes {
    css = "CSS",
    java = "Java",
    sql = "SQL",
    ts = "Typescript",
}

const HEADERS = ["h1", "h2", "h3", "h4", "h5", "h6"];

export class FormatHTML {

    private static genSections(htmlContent: HTMLElement): HTMLElement {
        //split all headers and his content by sections

        let htmlNodes = Array.from(htmlContent.children);
        let tempSection: HTMLElement | null = null;
        let htmlContainer: HTMLElement = document.createElement("div");


        htmlNodes.forEach(node => {
            //if node is a header node
            if (HEADERS.includes(node.localName)) {
                if (tempSection !== null) {
                    htmlContainer.appendChild(tempSection!);
                    tempSection = null;
                }
                tempSection = document.createElement("section");
                //every header render by obsdian has an heading dataset attribute
                let heading = (node as HTMLElement).dataset.heading!;
                //format headings to kebab-case, remove accents and special chars
                let formatedTitle = FormatText.title(heading);
                tempSection.classList.add("content-section");
                //add a formatedHeading as a data attribute to the section
                tempSection.dataset.id = formatedTitle;
                //remember if a node is a heading node (h1,h2,h3...h6)
                //then set heading as his id
                node.id = formatedTitle;
                tempSection.appendChild(node);
            }//if is a node preceded from a header
            else if (tempSection !== null) {
                let cloned = node.cloneNode(true);
                tempSection.appendChild(cloned);
            }//else there is not a previous header
            else {
                htmlContainer.appendChild(node);
            }
        })

        if (tempSection !== null)
            htmlContainer.appendChild(tempSection);

        return htmlContainer;
    }

    public static async applyFormat(html: HTMLElement, app: App): Promise<HTMLElement> {
        // let tempHTML = html.cloneNode(true) as HTMLElement;

        // first split by sections and then apply others formats
        let tempHTML = FormatHTML.genSections(html);


        // Add copy-code buttons.
        tempHTML.querySelectorAll('.copy-code-button').forEach(button => {
            button.insertAdjacentHTML("beforeend", `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--background-modifier-success)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="svg-icon lucide lucide-check-icon lucide-check" style="display:none"><path d="M20 6 9 17l-5-5"/></svg>`)
        });

        // format tasklists to save in localstorage
        tempHTML.querySelectorAll(".task-list-item").forEach(task => {
            let isChecked = Array.from(task.classList).find(selector => selector.includes("is-checked"));
            if (isChecked) {
                (task as HTMLElement).removeAttribute("data-task");
                task.classList.remove("is-checked");
                task.classList.add("tasklist-done");
            }
            task.id = Date.now().toString(35) + Math.random().toString(36).slice(2);
        })

        //clean anchors
        tempHTML.querySelectorAll("a").forEach(anchor => {
            if (anchor.classList.contains("internal-link")) {
                anchor.removeAttribute("target")
                anchor.removeAttribute("rel")
            }
        });

        //wrap tables
        tempHTML.querySelectorAll("table").forEach(table => {
            let container = document.createElement("div");
            let clone = table.cloneNode(true);
            container.classList.add("table-container");
            container.appendChild(clone);
            table.replaceWith(container);
        });

        //display all callouts
        tempHTML.querySelectorAll(".callout.is-collapsible .callout-content").forEach(callout => {
            (callout as HTMLElement).style.display = "";
        });

        // Convert images to base 64 strings.
        let images = Array.from(tempHTML.querySelectorAll("img"));

        for (const img of images) {
            const src = img.src;
            if (src !== null && src !== undefined) {
                img.src = await ImageBuilder.convertImageToBase64String(src, app);
            }
        }

        return tempHTML;
    }
}