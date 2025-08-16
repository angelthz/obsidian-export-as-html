const defaultSettings = {
    theme: "theme-light",
    textFontSize: "17px",
    defaultFontSize: "17px",
    textAlignment: "left",
    uiFontSize: "",
    readingArea: "700px"
}
const storedSettings = JSON.parse(localStorage.getItem("obsidian-settings"));

console.log(document.body)
if (storedSettings) {
    document.body.classList.add(storedSettings.theme);
    localStorage.setItem("obsidian-settings", JSON.stringify({ ...defaultSettings, theme: storedSettings.theme }))
}
else {
    document.body.classList.add(defaultSettings.theme);
    localStorage.setItem("obsidian-settings", JSON.stringify(defaultSettings))
}
