(() => {

    const LOCAL_URL = location.href;

    if (!localStorage.getItem(LOCAL_URL))
        localStorage.setItem(LOCAL_URL, JSON.stringify([]));
    else {
        let tasks = JSON.parse(localStorage.getItem(LOCAL_URL));
        tasks.forEach(task => {
            let taskEL = document.getElementById(task.id);
            if (taskEL !== null) {
                if (task.state)
                    taskEL.classList.add("tasklist-done");
                else
                    taskEL.classList.remove("tasklist-done");
                taskEL.querySelector("input").checked = task.state;
            };
        });
    }



    // MARK: Sidebars
    function setupSidebars() {
        const leftSidebarBtn = document.querySelector(".sidebar-container.left .sidebar-toggle-button.left")
        const leftSidebar = document.querySelector(".sidebar-container.left")
        const rightSidebarBtn = document.querySelector(".sidebar-container.right .sidebar-toggle-button.right")
        const rightSidebar = document.querySelector(".sidebar-container.right")

        //observe to change to mobile
        const resizeObserver = new ResizeObserver(entries => {
            for (const entry of entries) {
                console.log("is full screen?, ", document.fullscreenElement)
                console.log(entry)
                console.log(entry.contentRect.width)
                if (entry.contentRect.width < 1200) {
                    console.log("change", leftSidebarBtn)
                    leftSidebar.classList.add("is-collapsed")
                    rightSidebar.classList.add("is-collapsed")

                    // leftSidebar.style.width = "0px"
                    // rightSidebar.style.width = "0px"
                    // leftSidebar.style.marginLeft = "-300px"
                    // rightSidebar.style.marginRight = "-300px"

                    leftSidebarBtn.querySelector("svg rect:last-of-type").style.width = "5px";
                    rightSidebarBtn.querySelector("svg rect:last-of-type").style.width = "5px";

                    leftSidebarBtn.parentElement.classList.add("is-collapsed")
                    rightSidebarBtn.parentElement.classList.add("is-collapsed")
                }
                else if (!document.fullscreenElement) {
                    leftSidebar.classList.remove("is-collapsed")
                    rightSidebar.classList.remove("is-collapsed")
                    leftSidebar.style.maxWidth = "";
                    rightSidebar.style.maxWidth = "";
                    leftSidebarBtn.querySelector("svg rect:last-of-type").style.width = "12px";
                    rightSidebarBtn.querySelector("svg rect:last-of-type").style.width = "12px";
                }
            }
        });
        resizeObserver.observe(document.body);

        // events to collapse side menus
        leftSidebarBtn.addEventListener("click", e => {
            if (document.body.clientWidth < 1200 && !rightSidebar.classList.contains("is-collapsed"))
                rightSidebarBtn.click()

            let isCollapsed = leftSidebar.classList.toggle("is-collapsed")

            // leftSidebar.style.width = isCollapsed ? "0px" : "";
            // leftSidebar.style.marginLeft = isCollapsed ? "-280px" : "";
            leftSidebarBtn.querySelector("svg rect:last-of-type").style.width = isCollapsed ? "5px" : "12px";
            // leftSidebar.classList.add("translate-sidebar")



        });

        rightSidebarBtn.addEventListener("click", e => {
            if (document.body.clientWidth < 1200 && !leftSidebar.classList.contains("is-collapsed"))
                leftSidebarBtn.click();
            let isCollapsed = rightSidebar.classList.toggle("is-collapsed")

            // rightSidebar.style.width = isCollapsed ? "0px" : "";
            // rightSidebar.style.marginRight = isCollapsed ? "-280px" : "";
            rightSidebarBtn.querySelector("svg rect:last-of-type").style.width = isCollapsed ? "5px" : "12px";

        });

        document.querySelector(".markdown-content").addEventListener("click", e => {
            console.log("sidebar mobile collaspe")
            if (document.body.clientWidth < 1200 && (!leftSidebar.className.includes("is-collapsed") || !rightSidebar.className.includes("is-collapsed"))) {
                console.log("collapse sidebar if")
                if (!leftSidebar.className.includes("is-collapsed"))
                    leftSidebarBtn.click();
                if (!rightSidebar.className.includes("is-collapsed"))
                    rightSidebarBtn.click();
            }
        });

    }

    // MARK: Table of Content
    function setupTocs() {
        let filesChevronBtn = document.querySelector(".chevron-container .files-chevron");
        let contentChevronBtn = document.querySelector(".chevron-container .content-chevron");


        function collapseContent(side, chevronButton) {
            let collapseButtons = document.querySelectorAll(`.sidebar-container.${side} .tree-item-icon.collapse-icon`);

            let isCollapsed = chevronButton.classList.toggle("is-collapsed");

            for (let i = 1; i < collapseButtons.length; i++) {
                let parent = collapseButtons[i].closest(".tree-item");
                let collapseContainer = parent.querySelector(".tree-item-children");

                if (parent !== null && isCollapsed) {
                    collapseButtons[i].classList.add("rotate");
                    parent.classList.add("is-collapsed");
                    collapseContainer.style.maxHeight = "0px";
                    collapseContainer.style.overflow = "hidden";
                    collapseContainer.classList.add("is-collapsed")
                }
                else {
                    collapseButtons[i].classList.remove("rotate");
                    parent.classList.remove("is-collapsed");
                    collapseContainer.style.maxHeight = `100%`;
                    // collapseContainer.style.overflow = "visible";
                    collapseContainer.classList.remove("is-collapsed")
                }
            }
        }

        //collapse button
        contentChevronBtn.addEventListener("change", e => collapseContent("right", contentChevronBtn));

        filesChevronBtn.addEventListener("change", e => collapseContent("left", filesChevronBtn));

        document.addEventListener("click", e => {
            if (e.target.matches(".tree-item-icon.collapse-icon")) {
                e.preventDefault();
                let isRotated = e.target.className.includes("rotate");
                let parent = e.target.closest(".tree-item");

                if (parent !== null) {
                    let collapseContainer = parent.querySelector(".tree-item-children");

                    if (!isRotated) {
                        e.target.classList.add("rotate");
                        collapseContainer.style.maxHeight = "0px";
                        collapseContainer.style.overflow = "hidden";

                    }
                    else {
                        e.target.classList.remove("rotate");
                        parent.classList.remove("is-collapsed");
                        collapseContainer.style.maxHeight = `100%`;

                    }

                }


            }

        });

        //remove href for those anchor with folder class
        document.querySelectorAll("a.folder").forEach(anchor => anchor.removeAttribute("href"));
    }

    // MARK: Callouts
    function setupCallouts() {
        document.addEventListener("click", e => {
            if (e.target.matches(".callout.is-collapsible *")) {
                let parent = e.target.closest(".callout");
                let content = parent.querySelector(".callout-content");
                let isCollapsed = parent.classList.contains("is-collapsed");
                content.style.maxHeight = isCollapsed ? `${content.scrollHeight}px` : "0px";
                content.style.overflow = "";
                parent.classList.toggle("is-collapsed");
            }
        })
    }

    function persistsTasks(taskId, state) {
        /*
            url:[
                {id:1, state:true},
                {id:2, state:false},
                {id:3, state:true},
            ]
        */
        let saved = JSON.parse(localStorage.getItem(LOCAL_URL));
        let exists = saved.findIndex(task => task.id === taskId);

        if (exists >= 0) {
            saved[exists] = { id: taskId, state };
        }
        else
            saved.push({ id: taskId, state });

        localStorage.setItem(LOCAL_URL, JSON.stringify(saved));
    }


    function setupTaskCheckBox() {
        document.addEventListener("change", e => {
            if (e.target.matches(".task-list-item-checkbox")) {
                let parent = e.target.parentElement;
                let isChecked = e.target.checked;

                if (isChecked)
                    parent.classList.add("tasklist-done");
                else
                    parent.classList.remove("tasklist-done");

                console.log(parent.id, isChecked)
                persistsTasks(parent.id, isChecked);
            }
        })
    }

    function setupCodeBlocksBtns() {
        document.addEventListener("click", async e => {
            if (!e.target.matches(".copy-code-button")) return;
            try {
                let content = e.target.previousElementSibling.textContent;
                await navigator.clipboard.writeText(content);
                e.target.firstChild.style.display = "none";
                e.target.lastChild.style.display = "";
                setTimeout(() => {
                    e.target.firstChild.style.display = "";
                    e.target.lastChild.style.display = "none";
                }, 1000);
            } catch (err) {
                console.err(err)
            }
        })
    }


    function setupTitlesIntersectionObserver() {
        const options = {
            // root: document.querySelector(".markdown-preview-view"),
            rootMargin: `0px 0px -${window.innerHeight - 24}px 0px`,
        };
        const intersectionCallback = (entries) => {
            entries.forEach(entry => {
                let id = entry.target.dataset.id;
                if (entry.isIntersecting) {
                    console.log("IN " + id)
                    document.querySelector(`a[href='#${id}']`).classList.add("is-active")
                }
                else {
                    document.querySelector(`a[href='#${id}']`).classList.remove("is-active")

                }
            })
        };
        const observer = new IntersectionObserver(intersectionCallback, options);
        document.querySelectorAll(".content-section").forEach(section => observer.observe(section));
    }


    function setupSettingsTab() {
        let settingsEl = document.querySelector(".vertical-tab-content-container.settings");
        let settingsBtn = document.querySelector("input[type='checkbox'].settings-btn");
        settingsBtn.addEventListener("change", e => {
            let isCollapsed = settingsEl.classList.toggle("is-collapsed");
            isCollapsed ? settingsEl.style.transform = "translateX(0%)" : settingsEl.style.transform = "translateX(-100%)";
        })
    }

    function setupZenMode() {
        let zenBtn = document.querySelector("input[type='checkbox'].zen-btn");
        const leftSidebarBtn = document.querySelector(".sidebar-container.left .sidebar-toggle-button.left")
        const leftSidebar = document.querySelector(".sidebar-container.left")
        const rightSidebarBtn = document.querySelector(".sidebar-container.right .sidebar-toggle-button.right")
        const rightSidebar = document.querySelector(".sidebar-container.right")


        zenBtn.addEventListener("change", e => {
            let isZenMode = document.body.classList.toggle("zen-mode");

            if (isZenMode)
                document.body.requestFullscreen();
            else if (document.fullscreenElement)
                document.exitFullscreen()
            if (!leftSidebar.classList.contains("is-collapsed"))
                leftSidebarBtn.click()
            if (!rightSidebar.classList.contains("is-collapsed"))
                rightSidebarBtn.click()
        });
    }


    function getSettings() {
        return JSON.parse(localStorage.getItem("obsidian-settings"));
    }

    function setSettings(settings) {
        localStorage.setItem("obsidian-settings", JSON.stringify(settings))
    }

    // MARK: Theme setutp
    function setupTheme() {
        let themeSelectEl = document.querySelector(".setting-item-control .theme-control");
        let storedSettings = getSettings();

        themeSelectEl.value = storedSettings.theme;

        themeSelectEl.addEventListener("change", e => {
            console.log("theme change")
            let actualTheme = [...document.body.classList].find(clase => clase.includes("theme"))
            let selectedTheme = themeSelectEl.value;

            document.body.classList.add("no-transition");
            document.body.classList.remove(actualTheme);
            document.body.classList.add(selectedTheme);
            setSettings({ ...storedSettings, theme: selectedTheme });
            setTimeout(() => document.body.classList.remove("no-transition"), 200);
        })
    }

    function setupFontSize() {
        const settings = getSettings();
        const control = document.querySelector(".font-size-control");
        const reset = document.querySelector(".reset-font-size");
        const sizeEl = document.querySelector(".font-size-value span");

        control.addEventListener("input", e => {
            document.body.style.setProperty("--font-text-size", `${control.value}px`);
            sizeEl.textContent = control.value;
        })
        reset.addEventListener("click", e => {
            document.body.style.setProperty("--font-text-size", `${settings.defaultFontSize}`)
            control.value = settings.defaultFontSize.replace("px", "");
            sizeEl.textContent = control.value;
        })
    }
    function setupReadArea() {
        const settings = getSettings();
        const control = document.querySelector(".read-area-control");
        const reset = document.querySelector(".reset-read-area");
        const sizeEl = document.querySelector(".read-area-value span");

        control.addEventListener("input", e => {
            document.body.style.setProperty("--file-line-width", `${control.value}px`);
            sizeEl.textContent = `${control.value}px`;
        })
        reset.addEventListener("click", e => {
            document.body.style.setProperty("--file-line-width", `${settings.readingArea || "700px"}`)
            control.value = settings.readingArea.replace("px", "");
            sizeEl.textContent = `${control.value}px`;
        })
    }

    function setuptTextAlign() {
        const textAlignSelector = document.querySelector(".setting-item-control .text-align-control");

        textAlignSelector.addEventListener("change", e => {
            document.body.style.removeProperty("--general-text-align");
            document.body.style.setProperty("--general-text-align", textAlignSelector.value);
        })
    }


    /*
        const defaultSettings = {
            theme: "theme-light",
            textFontSize: "17px",
            textAlignment: "left",
            uiFontSize: "",
            readingArea: "720px"
        }
    */

    setupSidebars()
    setupTocs()
    setupCallouts()
    setupTaskCheckBox()
    setupCodeBlocksBtns()
    setupTitlesIntersectionObserver()
    setupSettingsTab()
    setupTheme()
    setupFontSize()
    setuptTextAlign()
    setupZenMode()
    setupReadArea()
})();