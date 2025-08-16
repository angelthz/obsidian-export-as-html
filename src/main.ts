/* eslint-disable no-new */
import { Notice, Plugin } from 'obsidian';
import { downloadBlob } from './utils/Downloader';
import { FormatText } from './utils/FormatText';
import { WebBuilder } from './html/WebBuilder';
import { MarkdownToHTML } from './html/MarkdownToHTML';
import { minify } from "html-minifier-terser"

export default class ExportToHtmlPlugin extends Plugin {
  async onload() {

    this.addRibbonIcon('bug', 'Save as HTML', async () => {
      console.clear()
      let start = Date.now();
      new Notice("Initalizing build");

      const pageBuilder = new WebBuilder(this.app, this);

      const page = await pageBuilder.build(this.app.workspace.getActiveFile()!);

      const title = page.getTitle();

      // const rawHTML = await minify(page.getStaticOutput(), { minifyCSS: true, minifyJS: true, preventAttributesEscaping: true });
      const rawHTML = page.getStaticOutput();

      const blob = new Blob(
        [rawHTML],
        { type: 'text/html' }
      );

      let end = Date.now();
      new Notice(`Finished in: ${((end - start) / 1000)}s`);

      downloadBlob(blob, `${FormatText.title(title!)}.html`);

    });

  }
}