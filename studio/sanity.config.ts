import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { media } from "sanity-plugin-media";
import { CogIcon } from "@sanity/icons/Cog";
import { schemaTypes } from "./schemaTypes";

// Documents that exist exactly once, with a fixed ID.
const singletonTypes = new Set(["siteSettings"]);

export default defineConfig({
  name: "default",
  title: "Wolfpack Racing Club",

  projectId: "ff4r8nrl",
  dataset: "production",

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            S.listItem()
              .title("Site settings")
              .icon(CogIcon)
              .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
            S.divider(),
            ...S.documentTypeListItems().filter((item) => !singletonTypes.has(item.getId() ?? "")),
          ]),
    }),
    // Media tab: upload, tag and add alt text to photos once, then pick them in any photo field.
    media(),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
    // Hide "create new" for singletons.
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },

  document: {
    // Singletons can't be duplicated or deleted.
    actions: (actions, { schemaType }) =>
      singletonTypes.has(schemaType)
        ? actions.filter(
            ({ action }) => action && ["publish", "discardChanges", "restore"].includes(action),
          )
        : actions,
  },
});
