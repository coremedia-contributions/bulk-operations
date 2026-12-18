import ContentType from "@coremedia/studio-client.cap-rest-client/content/ContentType";
import Content from "@coremedia/studio-client.cap-rest-client/content/Content";
import BulkOperations_properties from "../BulkOperations_properties";

/**
 * The kind of editor used for a bulk-editable property.
 */
export type BulkEditEditorType = "string" | "text" | "date" | "boolean" | "taxonomy" | "link" | "choice" | "checkboxList";

/**
 * The update mode for a property: set a value, clear it, (for link lists) add to / replace the existing links, or
 * (for comma separated lists like keywords) append entries while keeping the existing ones.
 */
export type BulkEditMode = "set" | "clear" | "add" | "replace" | "append";

export interface BulkEditOption {
  value: string;
  label: string;
}

export interface BulkEditPropertyDefinition {
  /** Unique name, sent to the server. For struct entries "<structProperty>.<key>", e.g. "localSettings.channels". */
  name: string;
  editor: BulkEditEditorType;
  label: string;
  /** Only for taxonomy editors: the taxonomy id, e.g. "Subject" or "Location". */
  taxonomyId?: string;
  /** Only for link editors: the allowed content type of the links, e.g. "CMPerson". */
  linkType?: string;
  /** Only for link editors: the maximum number of links (1 = single link). */
  maxCardinality?: number;
  /** Only for choice editors: the selectable values. */
  options?: Array<BulkEditOption>;
  /** Only for checkboxList editors: key of the asset management settings that holds the available values. */
  optionsSettingsKey?: string;
  /**
   * Only for string editors holding a comma separated list (e.g. free keywords): offers the "append" mode, which
   * adds the entered entries and keeps the existing ones. Must also be listed in
   * BulkOperationsResource#APPENDABLE_PROPERTIES on the server.
   */
  appendable?: boolean;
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
      { name: "keywords", editor: "string", label: p.bulk_edit_properties_keywords_label, appendable: true },
      { name: "htmlTitle", editor: "string", label: p.bulk_edit_properties_htmlTitle_label },
      { name: "htmlDescription", editor: "text", label: p.bulk_edit_properties_htmlDescription_label },
      { name: "alt", editor: "string", label: p.bulk_edit_properties_alt_label },
      { name: "copyright", editor: "string", label: p.bulk_edit_properties_copyright_label },
      { name: "validFrom", editor: "date", label: p.bulk_edit_dialog_updateValidity_validFrom_label },
      { name: "validTo", editor: "date", label: p.bulk_edit_dialog_updateValidity_validTo_label },
      { name: "reviewDate", editor: "date", label: p.bulk_edit_properties_reviewDate_label },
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
      // dynamic properties stored in the localSettings struct
      {
        name: "localSettings.deliveryChannelVisibility",
        editor: "choice",
        label: p.bulk_edit_properties_deliveryChannelVisibility_label,
        options: [
          { value: "all", label: p.bulk_edit_properties_deliveryChannelVisibility_all },
          { value: "web_only", label: p.bulk_edit_properties_deliveryChannelVisibility_web_only },
          { value: "app_only", label: p.bulk_edit_properties_deliveryChannelVisibility_app_only },
        ],
      },
      {
        name: "localSettings.channels",
        editor: "checkboxList",
        label: p.bulk_edit_properties_rightsChannels_label,
        optionsSettingsKey: "channels",
      },
      {
        name: "localSettings.regions",
        editor: "checkboxList",
        label: p.bulk_edit_properties_rightsRegions_label,
        optionsSettingsKey: "regions",
      },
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
      types.every((type: ContentType): boolean => !!type.getDescriptor(BulkEditPropertyDefinitions.getContentProperty(def))),
    );
  }

  /**
   * The content property that holds the value, e.g. "localSettings" for "localSettings.channels".
   */
  static getContentProperty(def: BulkEditPropertyDefinition): string {
    return def.name.split(".")[0];
  }

  /**
   * Key for storing the value in a bean - must not contain dots, as they are interpreted as paths.
   */
  static getValueKey(def: BulkEditPropertyDefinition): string {
    return def.name.replace(/\./g, "_");
  }

  static getModes(def: BulkEditPropertyDefinition): Array<Array<string>> {
    const p = BulkOperations_properties;
    if (def.editor === "taxonomy" || def.editor === "checkboxList") {
      return [
        ["add", p.bulk_edit_properties_mode_add],
        ["replace", p.bulk_edit_properties_mode_replace],
        ["clear", p.bulk_edit_properties_mode_clear],
      ];
    }
    if (def.appendable) {
      return [
        ["set", p.bulk_edit_properties_mode_set],
        ["append", p.bulk_edit_properties_mode_append],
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
      case "link":
      case "checkboxList":
        return [];
      case "choice":
        return def.options && def.options.length > 0 ? def.options[0].value : "";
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
