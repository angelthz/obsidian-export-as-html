/* eslint-disable no-new */
import { Notice, Plugin } from 'obsidian';


export default class ExportToHtmlPlugin extends Plugin {
  async onload() {

    this.addRibbonIcon('bug', 'Save as HTML', async () => {
      console.clear();
      console.log("Hello Obsidian")
    });

  }
}