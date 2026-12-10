/**
 * Interface values for ResourceBundle "ViewTypeConfiguration".
 * @see BulkOperations_properties#INSTANCE
 */
interface BulkOperations_properties {
  bulk_edit_menu_tooltip: string;
  bulk_edit_menu_updateLocale_text: string;
  bulk_edit_dialog_okButton_title: string;
  bulk_edit_dialog_cancelButton_title: string;
  bulk_edit_dialog_updateLocale_title: string;
  bulk_edit_dialog_updateLocale_info: string;
  bulk_edit_dialog_updateValidity_title: string;
  bulk_edit_dialog_updateValidity_info: string;
  bulk_edit_dialog_updateLocale_okButton_title: string;
  bulk_edit_dialog_updateLocale_locale_fieldLabel: string;
  bulk_edit_dialog_items_title: string;
  bulk_tag_dialog_applyButton_text: string;
  bulk_tag_dialog_subjectTaxonomy_title: string;
  bulk_tag_dialog_searchAndReplace_title: string;
  bulk_tag_dialog_locationTaxonomy_title: string;
  bulk_tag_dialog_assetTaxonomy_title: string;
  bulk_tag_dialog_ecommerceReference_title: string;
  bulk_tag_dialog_failure_title: string;
  bulk_tag_dialog_failure_text: string;
  bulk_tag_dialog_subjectTaxonomy_override: string;
  bulk_tag_dialog_ecommerceReference_override: string;
  bulk_tag_dialog_locationTaxonomy_override: string;
  bulk_tag_dialog_assetTaxonomy_override: string;
  bulk_tag_dialog_taxonomy_emptyText: string;
  bulk_tag_dialog_searchAndReplace_searchFor: string;
  bulk_tag_dialog_searchAndReplace_searchForEmptyText: string;
  bulk_tag_dialog_searchAndReplace_replaceWith: string;
  bulk_tag_dialog_searchAndReplace_replaceWithEmptyText: string;
  bulk_tag_dialog_searchAndReplace_property_text: string;
  bulk_tag_dialog_searchAndReplace_grid_title: string;
  bulk_edit_dialog_updateValidity_validFrom_label: string;
  bulk_edit_dialog_updateValidity_validTo_label: string;
  bulk_edit_properties_title: string;
  bulk_edit_properties_info: string;
  bulk_edit_properties_add_label: string;
  bulk_edit_properties_add_emptyText: string;
  bulk_edit_properties_none_compatible: string;
  bulk_edit_properties_remove_tooltip: string;
  bulk_edit_properties_mode_set: string;
  bulk_edit_properties_mode_clear: string;
  bulk_edit_properties_mode_add: string;
  bulk_edit_properties_mode_replace: string;
  bulk_edit_properties_boolean_boxLabel: string;
  bulk_edit_properties_skipped_title: string;
  bulk_edit_properties_skipped_text: string;
  bulk_edit_properties_title_label: string;
  bulk_edit_properties_teaserTitle_label: string;
  bulk_edit_properties_keywords_label: string;
  bulk_edit_properties_htmlTitle_label: string;
  bulk_edit_properties_htmlDescription_label: string;
  bulk_edit_properties_alt_label: string;
  bulk_edit_properties_copyright_label: string;
  bulk_edit_properties_subjectTaxonomy_label: string;
  bulk_edit_properties_locationTaxonomy_label: string;
  bulk_edit_properties_notSearchable_label: string;
  bulk_edit_properties_reviewDate_label: string;
  bulk_edit_properties_responsible_label: string;
  bulk_edit_properties_deliveryChannelVisibility_label: string;
  bulk_edit_properties_deliveryChannelVisibility_all: string;
  bulk_edit_properties_deliveryChannelVisibility_web_only: string;
  bulk_edit_properties_deliveryChannelVisibility_app_only: string;
  bulk_edit_properties_rightsChannels_label: string;
  bulk_edit_properties_rightsRegions_label: string;
  bulk_edit_properties_no_options: string;
}

/**
 * Singleton for the current user Locale's instance of ResourceBundle "BulkOperations".
 * @see BulkOperations_properties
 */
const BulkOperations_properties: BulkOperations_properties = {
  bulk_edit_menu_tooltip: "Bulk edit",
  bulk_tag_dialog_applyButton_text: "Apply",
  bulk_tag_dialog_subjectTaxonomy_title: "Bulk Tag Subjects",
  bulk_tag_dialog_searchAndReplace_title: "Search & Replace",
  bulk_tag_dialog_locationTaxonomy_title: "Bulk Tag Locations",
  bulk_tag_dialog_assetTaxonomy_title: "Bulk Tag Asset Categories",
  bulk_tag_dialog_ecommerceReference_title: "Add Products or Categories",
  bulk_tag_dialog_failure_title: "Bulk Tag Error",
  bulk_tag_dialog_failure_text: "Error while bulk tagging the selected items",
  bulk_tag_dialog_subjectTaxonomy_override: "Replace existing subjects.",
  bulk_tag_dialog_ecommerceReference_override: "Replace existing References.",
  bulk_tag_dialog_locationTaxonomy_override: "Replace existing locations.",
  bulk_tag_dialog_assetTaxonomy_override: "Replace existing asset categories.",
  bulk_tag_dialog_taxonomy_emptyText: "Add taxonomies here.",
  bulk_tag_dialog_searchAndReplace_searchFor: "Find",
  bulk_tag_dialog_searchAndReplace_searchForEmptyText: "Find this text",
  bulk_tag_dialog_searchAndReplace_replaceWith: "and replace it with",
  bulk_tag_dialog_searchAndReplace_replaceWithEmptyText: "Replacement Text",
  bulk_tag_dialog_searchAndReplace_property_text: "Within the following properties",
  bulk_tag_dialog_searchAndReplace_grid_title: "Content",
  bulk_edit_menu_updateLocale_text: "Update Locale",
  bulk_edit_dialog_okButton_title: "Apply",
  bulk_edit_dialog_cancelButton_title: "Cancel",
  bulk_edit_dialog_updateLocale_title: "Update Locale",
  bulk_edit_dialog_updateLocale_info: "Choose a new locale for the selected items.",
  bulk_edit_dialog_updateLocale_okButton_title: "Update",
  bulk_edit_dialog_updateLocale_locale_fieldLabel: "Locale",
  bulk_edit_dialog_items_title: "Content",
  bulk_edit_dialog_updateValidity_title: "Update Validity",
  bulk_edit_dialog_updateValidity_info: "Set new validity dates for the selected items.",
  bulk_edit_dialog_updateValidity_validFrom_label: "Valid From",
  bulk_edit_dialog_updateValidity_validTo_label: "Valid To",
  bulk_edit_properties_title: "Bulk Edit Properties",
  bulk_edit_properties_info: "Add the properties you want to change. All of them are applied to the selected items at once.",
  bulk_edit_properties_add_label: "Add property",
  bulk_edit_properties_add_emptyText: "Select a property to add",
  bulk_edit_properties_none_compatible: "No editable properties are shared by all selected items",
  bulk_edit_properties_remove_tooltip: "Remove property",
  bulk_edit_properties_mode_set: "Set",
  bulk_edit_properties_mode_clear: "Clear",
  bulk_edit_properties_mode_add: "Add",
  bulk_edit_properties_mode_replace: "Replace",
  bulk_edit_properties_boolean_boxLabel: "Yes",
  bulk_edit_properties_skipped_title: "Some items were skipped",
  bulk_edit_properties_skipped_text: "{0} item(s) were not updated because they are checked out by another user.",
  bulk_edit_properties_title_label: "Title",
  bulk_edit_properties_teaserTitle_label: "Teaser Title",
  bulk_edit_properties_keywords_label: "Free Keywords (comma separated)",
  bulk_edit_properties_htmlTitle_label: "HTML Title",
  bulk_edit_properties_htmlDescription_label: "HTML Description",
  bulk_edit_properties_alt_label: "Alternative Text",
  bulk_edit_properties_copyright_label: "Copyright",
  bulk_edit_properties_subjectTaxonomy_label: "Subject Tags",
  bulk_edit_properties_locationTaxonomy_label: "Location Tags",
  bulk_edit_properties_notSearchable_label: "Not Searchable",
  bulk_edit_properties_reviewDate_label: "Review Date",
  bulk_edit_properties_responsible_label: "Responsible Person",
  bulk_edit_properties_deliveryChannelVisibility_label: "Delivery Channels",
  bulk_edit_properties_deliveryChannelVisibility_all: "All",
  bulk_edit_properties_deliveryChannelVisibility_web_only: "Web only",
  bulk_edit_properties_deliveryChannelVisibility_app_only: "App only",
  bulk_edit_properties_rightsChannels_label: "Rights: Channels",
  bulk_edit_properties_rightsRegions_label: "Rights: Regions",
  bulk_edit_properties_no_options: "No values configured",
};

export default BulkOperations_properties;
