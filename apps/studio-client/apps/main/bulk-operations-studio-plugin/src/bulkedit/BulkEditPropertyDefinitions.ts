import ContentType from "@coremedia/studio-client.cap-rest-client/content/ContentType";
import Content from "@coremedia/studio-client.cap-rest-client/content/Content";
import BulkOperations_properties from "../BulkOperations_properties";

/**
 * The kind of editor used for a bulk-editable property.
 */
export type BulkEditEditorType = "string" | "text" | "date" | "boolean" | "taxonomy";

/**
 * The update mode for a property: set a value, clear it, or (for link lists) add to / replace the existing links.
 */
export type BulkEditMode = "set" | "clear" | "add" | "replace";

export interface BulkEditPropertyDefinition {
  name: string;
  editor: BulkEditEditorType;
  label: string;
  /** Only for taxonomy editors: the taxonomy id, e.g. "Subject" or "Location". */
  taxonomyId?: string;
}

/**
 * Curated list of properties that can be edited with the "Bulk Edit Properties" dialog.
 * Keep in sync with BulkOperationsResource#BULK_EDIT_PROPERTIES on the server.
 */
class BulkEditPropertyDefinitions {
  static getAll(): Array<BulkEditPropertyDefinition> {
    const p = BulkOperations_properties;
    return [
      { name: "title", editor: "string", label: p.bulk_edit_properties_title_label },
      { name: "teaserTitle", editor: "string", label: p.bulk_edit_properties_teaserTitle_label },
      { name: "keywords", editor: "string", label: p.bulk_edit_properties_keywords_label },
      { name: "htmlTitle", editor: "string", label: p.bulk_edit_properties_htmlTitle_label },
      { name: "htmlDescription", editor: "text", label: p.bulk_edit_properties_htmlDescription_label },
      { name: "alt", editor: "string", label: p.bulk_edit_properties_alt_label },
      { name: "copyright", editor: "string", label: p.bulk_edit_properties_copyright_label },
      { name: "validFrom", editor: "date", label: p.bulk_edit_dialog_updateValidity_validFrom_label },
      { name: "validTo", editor: "date", label: p.bulk_edit_dialog_updateValidity_validTo_label },
      {
        name: "subjectTaxonomy",
        editor: "taxonomy",
        label: p.bulk_edit_properties_subjectTaxonomy_label,
        taxonomyId: "Subject",
      },
      {
        name: "locationTaxonomy",
        editor: "taxonomy",
        label: p.bulk_edit_properties_locationTaxonomy_label,
        taxonomyId: "Location",
      },
      { name: "notSearchable", editor: "boolean", label: p.bulk_edit_properties_notSearchable_label },
    ];
  }

  /**
   * Returns the definitions whose property exists in the content types of all given contents.
   */
  static getCompatible(contents: Array<Content>): Array<BulkEditPropertyDefinition> {
    const types: Array<ContentType> = [];
    (contents || []).forEach((content: Content): void => {
      const type = content.getType();
      if (type && types.indexOf(type) < 0) {
        types.push(type);
      }
    });
    if (types.length === 0) {
      return [];
    }
    return BulkEditPropertyDefinitions.getAll().filter((def: BulkEditPropertyDefinition): boolean =>
      types.every((type: ContentType): boolean => !!type.getDescriptor(def.name)),
    );
  }

  static getModes(def: BulkEditPropertyDefinition): Array<Array<string>> {
    const p = BulkOperations_properties;
    if (def.editor === "taxonomy") {
      return [
        ["add", p.bulk_edit_properties_mode_add],
        ["replace", p.bulk_edit_properties_mode_replace],
        ["clear", p.bulk_edit_properties_mode_clear],
      ];
    }
    return [
      ["set", p.bulk_edit_properties_mode_set],
      ["clear", p.bulk_edit_properties_mode_clear],
    ];
  }

  static getInitialValue(def: BulkEditPropertyDefinition): any {
    switch (def.editor) {
      case "taxonomy":
        return [];
      case "boolean":
        return false;
      case "date":
        return null;
      default:
        return "";
    }
  }
}

export default BulkEditPropertyDefinitions;
