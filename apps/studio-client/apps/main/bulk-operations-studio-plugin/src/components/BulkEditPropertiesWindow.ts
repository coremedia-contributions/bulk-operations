import TaxonomyLinkListPropertyField from "@coremedia-blueprint/studio-client.main.taxonomy-studio/taxonomy/selection/TaxonomyLinkListPropertyField";
import session from "@coremedia/studio-client.cap-rest-client/common/session";
import Content from "@coremedia/studio-client.cap-rest-client/content/Content";
import Bean from "@coremedia/studio-client.client-core/data/Bean";
import ValueExpression from "@coremedia/studio-client.client-core/data/ValueExpression";
import ValueExpressionFactory from "@coremedia/studio-client.client-core/data/ValueExpressionFactory";
import beanFactory from "@coremedia/studio-client.client-core/data/beanFactory";
import SvgIconUtil from "@coremedia/studio-client.base-models/util/SvgIconUtil";
import StatefulDateTimeField from "@coremedia/studio-client.ext.base-components/fields/StatefulDateTimeField";
import IconButton from "@coremedia/studio-client.ext.ui-components/components/IconButton";
import BoundRadioGroup from "@coremedia/studio-client.ext.ui-components/components/BoundRadioGroup";
import StudioConfigurationUtil from "@coremedia/studio-client.ext.cap-base-components/util/config/StudioConfigurationUtil";
import editorContext from "@coremedia/studio-client.main.editor-components/sdk/editorContext";
import BindPropertyPlugin from "@coremedia/studio-client.ext.ui-components/plugins/BindPropertyPlugin";
import VerticalSpacingPlugin from "@coremedia/studio-client.ext.ui-components/plugins/VerticalSpacingPlugin";
import SpacingBEMEntities from "@coremedia/studio-client.ext.ui-components/bem/SpacingBEMEntities";
import ButtonSkin from "@coremedia/studio-client.ext.ui-components/skins/ButtonSkin";
import Editor_properties from "@coremedia/studio-client.main.editor-components/Editor_properties";
import LinkListPropertyField from "@coremedia/studio-client.main.editor-components/sdk/premular/fields/LinkListPropertyField";
import Component from "@jangaroo/ext-ts/Component";
import Button from "@jangaroo/ext-ts/button/Button";
import Container from "@jangaroo/ext-ts/container/Container";
import Store from "@jangaroo/ext-ts/data/Store";
import Checkbox from "@jangaroo/ext-ts/form/field/Checkbox";
import Radio from "@jangaroo/ext-ts/form/field/Radio";
import CheckboxGroup from "@jangaroo/ext-ts/form/CheckboxGroup";
import ComboBox from "@jangaroo/ext-ts/form/field/ComboBox";
import DisplayField from "@jangaroo/ext-ts/form/field/Display";
import TextArea from "@jangaroo/ext-ts/form/field/TextArea";
import TextField from "@jangaroo/ext-ts/form/field/Text";
import AnchorLayout from "@jangaroo/ext-ts/layout/container/Anchor";
import HBoxLayout from "@jangaroo/ext-ts/layout/container/HBox";
import { as, bind } from "@jangaroo/runtime";
import Config from "@jangaroo/runtime/Config";
import ConfigUtils from "@jangaroo/runtime/ConfigUtils";
import BulkOperations_properties from "../BulkOperations_properties";
import BulkEditPropertiesAction from "../actions/BulkEditPropertiesAction";
import BulkEditPropertyDefinitions from "../bulkedit/BulkEditPropertyDefinitions";
import BulkOperationsWindow from "./BulkOperationsWindow";
import BulkUpdateValidityWindow from "./BulkUpdateValidityWindow";
import deleteIcon from "../icons/delete_outline.svg";
import ItemsList from "./ItemsList";

// derived locally: a named import of an interface fails in the Jangaroo bundling step
type BulkEditPropertyDefinition = ReturnType<typeof BulkEditPropertyDefinitions.getAll>[number];

interface BulkEditPropertiesWindowConfig extends Config<BulkOperationsWindow> {}

interface PropertyRow {
  def: BulkEditPropertyDefinition;
  row: Container;
  editor: Component;
  modeCombo: ComboBox;
}

/**
 * Dialog to update multiple properties of the selected items at once.
 * The user adds properties from a curated list; for each added property an editor is created dynamically.
 */
class BulkEditPropertiesWindow extends BulkOperationsWindow {
  declare Config: BulkEditPropertiesWindowConfig;

  static readonly PROPERTIES: string = "properties";

  static readonly ROW_COUNT: string = "rowCount";

  #rows: Array<PropertyRow> = [];

  constructor(config: Config<BulkEditPropertiesWindow> = null) {
    super(
      (() => {
        // created locally: private fields are not initialized before super() returns
        const availableStore = new Store(Config(Store, { fields: ["name", "label"], data: [] }));
        return ConfigUtils.apply(
          Config(BulkEditPropertiesWindow, {
            title: BulkOperations_properties.bulk_edit_properties_title,
            width: 880,
            // resizable in all directions (base window: height only); the content scrolls if the window gets smaller
            resizable: true,
            resizeHandles: "all",
            minWidth: 645,
            minHeight: 300,
            scrollable: "y",
            constrain: true,
            items: [
              Config(DisplayField, {
                itemId: "infoBox",
                value: BulkOperations_properties.bulk_edit_properties_info,
              }),
              Config(ComboBox, {
                itemId: "propertyCombo",
                anchor: "100%",
                fieldLabel: BulkOperations_properties.bulk_edit_properties_add_label,
                emptyText: BulkOperations_properties.bulk_edit_properties_add_emptyText,
                store: availableStore,
                valueField: "name",
                displayField: "label",
                queryMode: "local",
                editable: false,
                forceSelection: true,
              }),
              Config(Container, {
                itemId: "propertyRows",
                anchor: "100%",
                layout: Config(AnchorLayout),
                // same spacing between the property editors as in a PropertyFieldGroup of a document form
                plugins: [Config(VerticalSpacingPlugin, { modifier: SpacingBEMEntities.VERTICAL_SPACING_MODIFIER_400 })],
              }),
              Config(ItemsList, {
                bindTo: ValueExpressionFactory.create(BulkOperationsWindow.ITEMS, this.getModel()),
                selectedVE: ValueExpressionFactory.create(BulkOperationsWindow.SELECTION, this.getModel()),
              }),
            ],
            buttons: [
              Config(Button, {
                itemId: "okBtn",
                ui: ButtonSkin.FOOTER_PRIMARY.getSkin(),
                scale: "small",
                text: BulkOperations_properties.bulk_edit_dialog_okButton_title,
                handler: bind(this, this.handleOk),
                plugins: [
                  Config(BindPropertyPlugin, {
                    bindTo: ValueExpressionFactory.create(BulkEditPropertiesWindow.ROW_COUNT, this.getModel()),
                    transformer: (count: number): boolean => !count || !this.#hasItems(),
                    componentProperty: "disabled",
                  }),
                ],
              }),
              Config(Button, {
                itemId: "cancelBtn",
                ui: ButtonSkin.FOOTER_SECONDARY.getSkin(),
                scale: "small",
                text: BulkOperations_properties.bulk_edit_dialog_cancelButton_title,
                handler: bind(this, this.close),
              }),
            ],
          }),
          config,
        );
      })(),
    );
  }

  protected override afterRender(): void {
    super.afterRender();
    this.#refreshAvailableProperties();
    const combo = as(this.down("#propertyCombo"), ComboBox);
    combo.on("select", bind(this, this.#onPropertySelected));
  }

  /**
   * The model doubles as a lightweight "content" bean, so that standard Studio property fields
   * (taxonomy chooser, date field) can be bound to it - same approach as in BulkTaggingWindow.
   */
  override getModel(): Bean {
    if (!this.model) {
      const bean = beanFactory._.createLocalBean({
        properties: beanFactory._.createLocalBean({}),
        type: session._.getConnection().getContentRepository().getContentType("CMTeasable"),
      });
      bean["getPath"] = (): string => undefined;
      bean["getUriPath"] = (): string => undefined;
      bean["isRoot"] = (): boolean => true;
      bean["getParent"] = (): Content => undefined;
      bean.set(BulkOperationsWindow.ITEMS, []);
      bean.set(BulkOperationsWindow.SELECTION, []);
      bean.set(BulkEditPropertiesWindow.ROW_COUNT, 0);
      this.model = bean;
    }
    return this.model;
  }

  override handleOk(): void {
    if (this.#rows.length === 0) {
      return;
    }
    const properties: Bean = this.getModel().get(BulkEditPropertiesWindow.PROPERTIES);
    const updates = this.#rows.map((row: PropertyRow): any => {
      const mode = row.modeCombo.getValue();
      return {
        property: row.def.name,
        mode: mode,
        value: mode === "clear" ? null : properties.get(BulkEditPropertyDefinitions.getValueKey(row.def)),
      };
    });
    const action = new BulkEditPropertiesAction(
      Config(BulkEditPropertiesAction, {
        selection: this.getModel().get(BulkOperationsWindow.ITEMS),
        updates: updates,
        callback: bind(this, this.updateCallback),
      }),
    );
    action.execute();
  }

  #hasItems(): boolean {
    const items = this.getModel().get(BulkOperationsWindow.ITEMS);
    return !!items && items.length > 0;
  }

  #refreshAvailableProperties(): void {
    const added = this.#rows.map((row: PropertyRow): string => row.def.name);
    const available = BulkEditPropertyDefinitions.getCompatible(this.getModel().get(BulkOperationsWindow.ITEMS))
      .filter((def: BulkEditPropertyDefinition): boolean => added.indexOf(def.name) < 0)
      .map((def: BulkEditPropertyDefinition): any => ({ name: def.name, label: def.label }));
    const combo = as(this.down("#propertyCombo"), ComboBox);
    if (combo) {
      as(combo.getStore(), Store).loadData(available);
      combo.clearValue();
      combo.setDisabled(available.length === 0);
      combo.setEmptyText(
        available.length === 0 && added.length === 0
          ? BulkOperations_properties.bulk_edit_properties_none_compatible
          : BulkOperations_properties.bulk_edit_properties_add_emptyText,
      );
    }
  }

  #onPropertySelected(combo: ComboBox): void {
    const name = combo.getValue();
    const def = BulkEditPropertyDefinitions.getAll().find((d: BulkEditPropertyDefinition): boolean => d.name === name);
    if (def) {
      this.#addRow(def);
    }
    this.#refreshAvailableProperties();
  }

  #propertiesExpression(): ValueExpression {
    return ValueExpressionFactory.create(BulkEditPropertiesWindow.PROPERTIES, this.getModel());
  }

  #addRow(def: BulkEditPropertyDefinition): void {
    const properties: Bean = this.getModel().get(BulkEditPropertiesWindow.PROPERTIES);
    properties.set(BulkEditPropertyDefinitions.getValueKey(def), BulkEditPropertyDefinitions.getInitialValue(def));

    const rowsContainer = as(this.down("#propertyRows"), Container);
    const modes = BulkEditPropertyDefinitions.getModes(def);
    const row = as(
      rowsContainer.add(
        Config(Container, {
          itemId: "row-" + BulkEditPropertyDefinitions.getValueKey(def),
          anchor: "100%",
          // align to the top; the mode and remove button are moved down by the height of the editor's label (see
          // #alignActions), so they line up with the first input line, also for multi-line editors (date, radios)
          layout: Config(HBoxLayout, { align: "begin" }),
          listeners: { afterlayout: (rowContainer: Container): void => this.#alignActions(rowContainer) },
          items: [
            // labels like in document forms (PropertyFieldGroup): on top, without separator
            ConfigUtils.apply(this.#createEditorConfig(def), {
              itemId: "editor",
              flex: 1,
              labelAlign: "top",
              labelSeparator: "",
            }),
            Config(Container, {
              itemId: "actions",
              margin: "0 0 0 8",
              layout: Config(HBoxLayout, { align: "middle" }),
              items: [
                Config(ComboBox, {
                  itemId: "mode",
                  width: 120,
                  store: new Store(
                    Config(Store, {
                      fields: ["value", "label"],
                      data: modes.map((m: Array<string>): any => ({ value: m[0], label: m[1] })),
                    }),
                  ),
                  valueField: "value",
                  displayField: "label",
                  queryMode: "local",
                  editable: false,
                  forceSelection: true,
                  value: modes[0][0],
                }),
                Config(IconButton, {
                  itemId: "remove",
                  margin: "0 0 0 4",
                  scale: "small",
                  iconCls: SvgIconUtil.getIconStyleClassForSvgIcon(deleteIcon),
                  tooltip: BulkOperations_properties.bulk_edit_properties_remove_tooltip,
                  ariaLabel: BulkOperations_properties.bulk_edit_properties_remove_tooltip,
                  handler: (): void => this.#removeRow(def.name),
                }),
              ],
            }),
          ],
        }),
      ),
      Container,
    );

    const editor = row.down("#editor") as Component;
    const modeCombo = as(row.down("#mode"), ComboBox);
    modeCombo.on("change", (_combo: ComboBox, value: string): void => {
      editor.setDisabled(value === "clear");
    });

    if (def.editor === "checkboxList") {
      this.#populateCheckboxes(as(editor, CheckboxGroup), def);
    }

    this.#rows.push({ def, row, editor, modeCombo });
    this.getModel().set(BulkEditPropertiesWindow.ROW_COUNT, this.#rows.length);
    this.updateLayout();
  }

  /**
   * Moves the mode combo and the remove button down to the first input line of the editor: the offset is the
   * distance between the top of the row and the top of the editor's field body (below its label).
   */
  #alignActions(rowContainer: Container): void {
    const editor = rowContainer.down("#editor");
    const actions = rowContainer.down("#actions");
    const rowEl = rowContainer.getEl() && rowContainer.getEl().dom;
    const body = editor && editor.getEl() && editor.getEl().dom.querySelector(".x-form-item-body");
    if (!actions || !rowEl || !body) {
      return;
    }
    const offset = Math.max(0, Math.round(body.getBoundingClientRect().top - rowEl.getBoundingClientRect().top));
    const margin = offset + " 0 0 8";
    // only on change: setMargin triggers another layout
    if ((actions as any).bulkEditActionsMargin !== margin) {
      (actions as any).bulkEditActionsMargin = margin;
      actions.setMargin(margin);
    }
  }

  #removeRow(name: string): void {
    const index = this.#rows.findIndex((r: PropertyRow): boolean => r.def.name === name);
    if (index < 0) {
      return;
    }
    const rowsContainer = as(this.down("#propertyRows"), Container);
    const removed = this.#rows[index];
    rowsContainer.remove(removed.row, true);
    this.#rows.splice(index, 1);
    const properties: Bean = this.getModel().get(BulkEditPropertiesWindow.PROPERTIES);
    properties.set(BulkEditPropertyDefinitions.getValueKey(removed.def), undefined);
    this.getModel().set(BulkEditPropertiesWindow.ROW_COUNT, this.#rows.length);
    this.#refreshAvailableProperties();
    this.updateLayout();
  }

  /**
   * Loads the available values (configured in the asset management settings, like the "Rights" fields)
   * and creates one checkbox per value. Checked values are stored as string list in the properties bean.
   */
  #populateCheckboxes(group: CheckboxGroup, def: BulkEditPropertyDefinition): void {
    const valueKey = BulkEditPropertyDefinitions.getValueKey(def);
    const assetManagementConfig = editorContext._.getConfiguration()["assetManagement"];
    const settingsDocument = assetManagementConfig ? assetManagementConfig["settingsDocument"] : null;
    if (!settingsDocument || !def.optionsSettingsKey) {
      group.add(Config(DisplayField, { value: BulkOperations_properties.bulk_edit_properties_no_options }));
      return;
    }
    ValueExpressionFactory.createFromFunction(
      StudioConfigurationUtil.getConfiguration,
      settingsDocument,
      def.optionsSettingsKey,
    ).loadValue((values: Array<any>): void => {
      if (group.destroyed) {
        return;
      }
      if (!values || values.length === 0) {
        group.add(Config(DisplayField, { value: BulkOperations_properties.bulk_edit_properties_no_options }));
        return;
      }
      values.forEach((value: any): void => {
        const checkbox = as(group.add(Config(Checkbox, { boxLabel: String(value), inputValue: String(value) })), Checkbox);
        checkbox.on("change", (): void => {
          const checked = group.items
            .getRange()
            .filter((item: any): boolean => item instanceof Checkbox && item.getValue())
            .map((item: any): string => String(item.inputValue));
          const properties: Bean = this.getModel().get(BulkEditPropertiesWindow.PROPERTIES);
          properties.set(valueKey, checked);
        });
      });
      this.updateLayout();
    });
  }

  #createEditorConfig(def: BulkEditPropertyDefinition): any {
    const valueExpression = this.#propertiesExpression().extendBy(BulkEditPropertyDefinitions.getValueKey(def));
    switch (def.editor) {
      case "choice":
        return Config(BoundRadioGroup, {
          fieldLabel: def.label,
          labelAlign: "top",
          bindTo: valueExpression,
          defaultType: Radio["xtype"],
          defaults: Config<Radio>({ width: 110 }),
          layout: Config(HBoxLayout, { align: "stretch", pack: "start" }),
          items: (def.options || []).map((option) =>
            Config(Radio, { inputValue: option.value, boxLabel: option.label }),
          ),
        });
      case "checkboxList":
        // the checkboxes are added when the configured values are loaded, see #populateCheckboxes()
        return Config(CheckboxGroup, {
          fieldLabel: def.label,
          labelAlign: "top",
          columns: 2,
          vertical: true,
          items: [],
        });
      case "text":
        return Config(TextArea, {
          fieldLabel: def.label,
          labelAlign: "top",
          height: 80,
          plugins: [Config(BindPropertyPlugin, { bidirectional: true, bindTo: valueExpression })],
        });
      case "boolean":
        return Config(Checkbox, {
          fieldLabel: def.label,
          labelAlign: "top",
          boxLabel: BulkOperations_properties.bulk_edit_properties_boolean_boxLabel,
          plugins: [Config(BindPropertyPlugin, { bidirectional: true, bindTo: valueExpression })],
        });
      case "date":
        return Config(StatefulDateTimeField, {
          ariaLabel: Editor_properties.Date_property_field,
          fieldLabel: def.label,
          timeZoneIds: BulkUpdateValidityWindow.DEFAULT_TIME_ZONE_IDS,
          defaultTimeZone: BulkUpdateValidityWindow.DEFAULT_TIME_ZONE_ID,
          propertyName: def.name,
          bindTo: this.#propertiesExpression(),
          timeZoneHidden: false,
          layout: Config(HBoxLayout, { align: "middle" }),
        });
      case "taxonomy":
        return Config(TaxonomyLinkListPropertyField, {
          propertyName: def.name,
          taxonomyIdExpression: ValueExpressionFactory.createFromValue(def.taxonomyId),
          bindTo: ValueExpressionFactory.create("", this.getModel()),
          ...{ emptyTextOverride: BulkOperations_properties.bulk_tag_dialog_taxonomy_emptyText },
          ...{ linksValueExpression: valueExpression },
        });
      case "link":
        // standard link list field (drag and drop from the library), restricted to the configured type and cardinality
        return Config(LinkListPropertyField, {
          fieldLabel: def.label,
          propertyName: BulkEditPropertyDefinitions.getValueKey(def),
          bindTo: ValueExpressionFactory.create("", this.getModel()),
          linkType: def.linkType,
          maxCardinality: def.maxCardinality || 0,
          showThumbnails: true,
          preferredSiteOnly: true,
        });
      default:
        return Config(TextField, {
          fieldLabel: def.label,
          labelAlign: "top",
          plugins: [Config(BindPropertyPlugin, { bidirectional: true, bindTo: valueExpression })],
        });
    }
  }
}

export default BulkEditPropertiesWindow;
