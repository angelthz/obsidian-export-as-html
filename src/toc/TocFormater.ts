export class TocFormater {
    public static content(contentEl: HTMLElement) {
        //add css clases
        let tocEl = contentEl.cloneNode(true) as HTMLElement;
        tocEl.querySelectorAll("ul").forEach((ul, idx) => {
            if (idx !== 0)
                ul.classList.add("tree-item-children")
        });

        tocEl.querySelectorAll("li").forEach(li => li.classList.add("tree-item"));

        tocEl.querySelectorAll("a").forEach(anchor => {
            let html = "";
            if (anchor.nextElementSibling) {
                html = `
                <div class="tree-item-icon collapse-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="svg-icon right-triangle"><path d="M3 8L12 17L21 8"></path></svg>
                </div>          
                    <span class="tree-item-inner">${anchor.textContent}</span>
                </div>
            `;
            }
            else
                html = `<span class="tree-item-inner">${anchor.textContent}</span>`;

            anchor.classList.add("tree-item-self", "is-clickable");
            anchor.innerHTML = html;
        });

        return tocEl;
    }

    public static formatFileTOC(contentEl: HTMLElement,) {
        //add css clases
        let tocEl = contentEl.cloneNode(true) as HTMLElement;
        tocEl.querySelectorAll("ul").forEach((ul, idx) => {
            if (idx !== 0)
                ul.classList.add("tree-item-children")
        });

        tocEl.querySelectorAll("li").forEach(li => li.classList.add("tree-item"));

        tocEl.querySelectorAll("a").forEach(anchor => {
            let html = "";

            if (anchor.nextElementSibling) {
                html = `
                <div class="tree-item-icon collapse-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="svg-icon right-triangle"><path d="M3 8L12 17L21 8"></path></svg>
                </div>          
                    <span class="tree-item-inner">${anchor.textContent}</span>
                </div>
            `;
            }
            else
                html = `<span class="tree-item-inner">${anchor.textContent}</span>`;

            anchor.classList.add("tree-item-self", "is-clickable");

            anchor.innerHTML = html;

            anchor.href = new URL(anchor.href).hash.replace("#", "");

            if (Array.from(anchor.classList).includes("folder")) {
                let div = document.createElement("div");
                div.className = Array.from(anchor.classList).join(" ");
                div.innerHTML = anchor.innerHTML;
                anchor.replaceWith(div);
            }
            // console.log(anchor)
            // console.log(new URL(anchor.href))
        });

        return tocEl;
    }
}